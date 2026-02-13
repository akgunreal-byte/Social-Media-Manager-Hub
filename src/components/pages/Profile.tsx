"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { updateProfile } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { getDownloadURL, ref as storageRef, uploadBytes } from "firebase/storage";

import { useAuthContext } from '@/contexts/AuthContext';
import { auth, db, storage } from '@/lib/firebase/firebase-config';

// ✅ UI layout components (your standard UI)
import AppPageTemplate from '@/components/ui/AppPageTemplate';
import SectionCard from '@/components/ui/SectionCard';

const ROUTES = {
  users: "/admin/settings/users",
  pricing: "/admin/settings/pricing",
  notifications: "/admin/preferences/notifications",
  addons: "/admin/settings/addons",
  marketplace: "/addons",
};

// ✅ removed: Snapchat, Reddit, WhatsApp
const TOP_PLATFORMS = [
  "Instagram",
  "LinkedIn",
  "Facebook",
  "X (Twitter)",
  "TikTok",
  "YouTube",
  "Pinterest",
] as const;

// Only trigger OAuth for routes you have implemented.
const CONNECT_ROUTES: Record<string, string> = {
  LinkedIn: "/api/connect/linkedin/start",
  Facebook: "/api/connect/facebook/start",
};

type ProfileDoc = {
  displayName?: string;
  photoURL?: string;
  company?: string;
  website?: string;
  bio?: string;

  // ✅ Photo ID (image or link)
  photoIdUrl?: string;
  photoIdSource?: "upload" | "link";
  photoIdUpdatedAt?: any;

  language?: string;
  timezone?: string;
  contentTone?: "neutral" | "friendly" | "professional" | "bold";

  socialChannels?: string[];
  updatedAt?: any;
};

/** ✅ Limits */
const MAX_PHOTO_ID_BYTES = 5 * 1024 * 1024; // 5MB
const UPLOAD_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes

function cleanUrl(v: string) {
  const s = (v || "").trim();
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  return `https://${s}`;
}

function normPlatform(s: string) {
  return (s || "").trim().replace(/\s+/g, " ");
}

function upperLang(code?: string) {
  const c = (code || "en").toLowerCase();
  const map: Record<string, string> = {
    en: "ENGLISH",
    tr: "TÜRKÇE",
    de: "DEUTSCH",
    fr: "FRANÇAIS",
    es: "ESPAÑOL",
  };
  return map[c] || c.toUpperCase();
}

function prettyProvider(providerId: string) {
  if (providerId === "google") return "Google";
  if (providerId === "password") return "Password";
  if (providerId === "unknown") return "Unknown";
  return providerId;
}

function dedupeCaseInsensitive(arr: string[]) {
  const out: string[] = [];
  for (const raw of arr) {
    const v = normPlatform(raw);
    if (!v) continue;
    if (out.some((x) => x.toLowerCase() === v.toLowerCase())) continue;
    out.push(v);
  }
  return out;
}

function withTimeout<T>(p: Promise<T>, ms: number, label: string): Promise<T> {
  let t: any;
  const timeout = new Promise<T>((_, reject) => {
    t = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
  });
  return Promise.race([p, timeout]).finally(() => clearTimeout(t));
}

// ✅ Upload helper for Photo ID (5MB limit + 5min timeout applied by caller)
async function uploadPhotoId(uid: string, file: File) {
  if (file.size > MAX_PHOTO_ID_BYTES) {
    throw new Error("File too large. Please upload an image under 5MB.");
  }

  const safeName = (file.name || "photo").replace(/[^\w.\-]+/g, "_");
  const path = `users/${uid}/photoId/${Date.now()}_${safeName}`;
  const r = storageRef(storage, path);

  await uploadBytes(r, file, { contentType: file.type || "image/jpeg" });
  return await getDownloadURL(r);
}

export default function ProfilePlan() {
  const { user, loading } = useAuthContext();

  // ✅ split busy states (prevents whole page freezing)
  const [busyProfile, setBusyProfile] = useState(false);
  const [busyPrefs, setBusyPrefs] = useState(false);
  const [busyPlatforms, setBusyPlatforms] = useState(false);
  const [busyPhoto, setBusyPhoto] = useState(false);

  const anyBusy = busyProfile || busyPrefs || busyPlatforms || busyPhoto;

  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [docLoaded, setDocLoaded] = useState(false);

  // Editable fields
  const [displayName, setDisplayName] = useState("");
  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");
  const [bio, setBio] = useState("");

  const [language, setLanguage] = useState("en");
  const [timezone, setTimezone] = useState("Europe/London");
  const [contentTone, setContentTone] =
    useState<ProfileDoc["contentTone"]>("professional");

  // Platforms
  const [socialChannels, setSocialChannels] = useState<string[]>([
    "LinkedIn",
    "Instagram",
  ]);
  const [newPlatform, setNewPlatform] = useState("");

  // ✅ Photo ID (upload or link)
  const [photoIdMode, setPhotoIdMode] = useState<"upload" | "link">("upload");
  const [photoIdLink, setPhotoIdLink] = useState("");
  const [photoIdFile, setPhotoIdFile] = useState<File | null>(null);
  const [photoIdPreview, setPhotoIdPreview] = useState<string>("");

  // ✅ FIX: keep file input UNCONTROLLED and reset via ref + key
  const photoIdInputRef = useRef<HTMLInputElement | null>(null);
  const [photoIdInputKey, setPhotoIdInputKey] = useState(0);

  function resetPhotoIdFileInput() {
    try {
      if (photoIdInputRef.current) photoIdInputRef.current.value = "";
    } catch {}
    setPhotoIdInputKey((k) => k + 1);
  }

  // ✅ Avatar should show saved PhotoID (if exists) otherwise auth photo
  const avatarSrc = useMemo(() => {
    return photoIdPreview || photoIdLink || user?.photoURL || "";
  }, [photoIdPreview, photoIdLink, user?.photoURL]);

  // Provider label
  const providerId = useMemo(() => {
    const providers = user?.providerData?.map((p) => p.providerId) || [];
    if (providers.includes("password")) return "password";
    if (providers.includes("google.com")) return "google";
    return providers[0] || "unknown";
  }, [user]);

  const canManageUsers = useMemo(() => false, []);
  const [roleFromDoc, setRoleFromDoc] = useState<string | null>(null);

  // Disable inputs while auth loading or no user
  const disabled = loading || !user?.uid;

  // Show connect results (from callback redirects)
  useEffect(() => {
    const url = new URL(window.location.href);
    const linkedin = url.searchParams.get("linkedin");
    const facebook = url.searchParams.get("facebook");

    if (linkedin) {
      if (linkedin === "connected") setMsg("LinkedIn connected.");
      else setErr("LinkedIn connection failed or cancelled.");
      url.searchParams.delete("linkedin");
      window.history.replaceState({}, "", url.toString());
    }

    if (facebook) {
      if (facebook === "connected") setMsg("Facebook connected.");
      else setErr("Facebook connection failed or cancelled.");
      url.searchParams.delete("facebook");
      window.history.replaceState({}, "", url.toString());
    }
  }, []);

  useEffect(() => {
    let alive = true;

    async function load() {
      if (!user?.uid) return;
      setErr(null);
      setMsg(null);

      try {
        const ref = doc(db, "users", user.uid);
        const snap = await getDoc(ref);

        let d: ProfileDoc = {};
        if (snap.exists()) d = (snap.data() || {}) as ProfileDoc;

        if (!alive) return;

        setRoleFromDoc((snap.exists() ? (snap.data() as any)?.role : null) ?? null);

        setDisplayName(d.displayName ?? user.displayName ?? "");
        setCompany(d.company ?? "");
        setWebsite(d.website ?? "");
        setBio(d.bio ?? "");

        setLanguage(d.language ?? "en");
        setTimezone(d.timezone ?? "Europe/London");
        setContentTone(d.contentTone ?? "professional");

        const savedPlatforms = Array.isArray(d.socialChannels)
          ? d.socialChannels
          : ["LinkedIn", "Instagram"];

        setSocialChannels(dedupeCaseInsensitive(savedPlatforms));

        // ✅ Photo ID load
        setPhotoIdLink(d.photoIdUrl ?? "");
        setPhotoIdMode(d.photoIdSource ?? "upload");
        setPhotoIdFile(null);
        setPhotoIdPreview("");
        resetPhotoIdFileInput();

        setDocLoaded(true);
      } catch (e: any) {
        if (!alive) return;
        setErr(e?.message || "Failed to load profile.");
      }
    }

    load();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]);

  // Cleanup local preview URLs to avoid memory leaks
  useEffect(() => {
    return () => {
      if (photoIdPreview?.startsWith("blob:")) {
        try {
          URL.revokeObjectURL(photoIdPreview);
        } catch {}
      }
    };
  }, [photoIdPreview]);

  const showUsersLink = useMemo(() => {
    const role = (roleFromDoc || "").toLowerCase();
    return role === "admin" || role === "owner" || canManageUsers;
  }, [roleFromDoc, canManageUsers]);

  function addCustomPlatform() {
    const v = normPlatform(newPlatform);
    if (!v) return;
    if (v.length > 30) {
      setErr("Platform name is too long (max 30).");
      return;
    }
    setErr(null);
    setSocialChannels((prev) => dedupeCaseInsensitive([...prev, v]));
    setNewPlatform("");
  }

  async function persistPlatforms(nextPlatforms: string[]) {
    if (!user?.uid) return;

    await withTimeout(
      setDoc(
        doc(db, "users", user.uid),
        { socialChannels: nextPlatforms, updatedAt: serverTimestamp() } as Partial<ProfileDoc>,
        { merge: true }
      ),
      12000,
      "Saving platforms"
    );
  }

  // ✅ SECURE OAuth start (keeps Bearer token requirement)
  async function startConnect(label: string) {
    const route = CONNECT_ROUTES[label];
    if (!route) return;
    if (!user) return;

    const idToken = await user.getIdToken();
    const returnTo = encodeURIComponent("/admin/preferences/profile");

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 12000);

    try {
      const res = await fetch(`${route}?returnTo=${returnTo}`, {
        method: "GET",
        headers: { Authorization: `Bearer ${idToken}` },
        signal: ctrl.signal,
      });

      const data = await res.json().catch(() => ({} as any));
      if (!res.ok) throw new Error(data?.error || `Failed to start ${label} connect.`);
      if (!data?.url) throw new Error(`Missing authorization URL for ${label}.`);

      window.location.href = data.url;
    } finally {
      clearTimeout(timer);
    }
  }

  async function togglePlatformWithOptionalConnect(label: string) {
    if (!user?.uid) return;

    const v = normPlatform(label);
    if (!v) return;

    setMsg(null);
    setErr(null);

    const before = [...socialChannels];
    const currentlySelected = before.some((x) => x.toLowerCase() === v.toLowerCase());

    const next = dedupeCaseInsensitive(
      currentlySelected
        ? before.filter((x) => x.toLowerCase() !== v.toLowerCase())
        : [...before, v]
    );

    setSocialChannels(next);

    setBusyPlatforms(true);
    try {
      await persistPlatforms(next);

      const enabledNow = !currentlySelected;
      if (enabledNow && CONNECT_ROUTES[v]) {
        setBusyPlatforms(false);
        await startConnect(v);
        return;
      }

      setMsg("Saved.");
    } catch (e: any) {
      setSocialChannels(before);
      setErr(e?.message || "Could not update platforms.");
    } finally {
      setBusyPlatforms(false);
    }
  }

  async function saveAllProfile() {
    if (!user?.uid) return;

    setBusyProfile(true);
    setMsg(null);
    setErr(null);

    try {
      const name = displayName.trim();
      if (name.length > 60) throw new Error("Display name is too long (max 60).");
      if (bio.trim().length > 280) throw new Error("Bio is too long (max 280).");
      if (socialChannels.length === 0) throw new Error("Select at least one platform.");

      let resolvedPhotoIdUrl = "";
      let resolvedPhotoIdSource: "upload" | "link" = photoIdMode;

      if (photoIdMode === "link") {
        resolvedPhotoIdUrl = photoIdLink ? cleanUrl(photoIdLink) : "";
      } else {
        if (photoIdFile) {
          setMsg("Uploading image…");
          resolvedPhotoIdUrl = await withTimeout(
            uploadPhotoId(user.uid, photoIdFile),
            UPLOAD_TIMEOUT_MS,
            "Photo ID upload"
          );
        } else {
          resolvedPhotoIdUrl = photoIdLink ? cleanUrl(photoIdLink) : "";
        }
      }

      if (auth.currentUser) {
        await withTimeout(
          updateProfile(auth.currentUser, { displayName: name || null }),
          12000,
          "Updating Auth profile"
        );
      }

      const payload: ProfileDoc = {
        displayName: name || "",
        company: company.trim(),
        website: website.trim(),
        bio: bio.trim(),

        language,
        timezone,
        contentTone: contentTone || "professional",

        socialChannels: dedupeCaseInsensitive(socialChannels),

        photoIdUrl: resolvedPhotoIdUrl || "",
        photoIdSource: resolvedPhotoIdSource,
        photoIdUpdatedAt: serverTimestamp(),

        updatedAt: serverTimestamp(),
      };

      await withTimeout(
        setDoc(doc(db, "users", user.uid), payload, { merge: true }),
        12000,
        "Saving profile to Firestore"
      );

      setPhotoIdLink(resolvedPhotoIdUrl || "");
      setPhotoIdFile(null);
      setPhotoIdPreview("");
      resetPhotoIdFileInput();

      setMsg("Saved.");
    } catch (e: any) {
      console.error("saveAllProfile error:", e);
      setErr(e?.message || "Could not save.");
    } finally {
      setBusyProfile(false);
    }
  }

  async function savePreferencesOnly() {
    if (!user?.uid) return;

    setBusyPrefs(true);
    setMsg(null);
    setErr(null);

    try {
      const payload: Partial<ProfileDoc> = {
        language,
        timezone,
        contentTone: contentTone || "professional",
        updatedAt: serverTimestamp(),
      };

      await withTimeout(
        setDoc(doc(db, "users", user.uid), payload, { merge: true }),
        12000,
        "Saving preferences"
      );
      setMsg("Saved.");
    } catch (e: any) {
      setErr(e?.message || "Could not save preferences.");
    } finally {
      setBusyPrefs(false);
    }
  }

  async function savePhotoOnly() {
    if (!user?.uid) return;

    setBusyPhoto(true);
    setMsg(null);
    setErr(null);

    try {
      let resolvedPhotoIdUrl = "";
      let resolvedPhotoIdSource: "upload" | "link" = photoIdMode;

      if (photoIdMode === "link") {
        resolvedPhotoIdUrl = photoIdLink ? cleanUrl(photoIdLink) : "";
      } else {
        if (!photoIdFile) throw new Error("Choose an image file first.");
        setMsg("Uploading image…");
        resolvedPhotoIdUrl = await withTimeout(
          uploadPhotoId(user.uid, photoIdFile),
          UPLOAD_TIMEOUT_MS,
          "Photo ID upload"
        );
      }

      await withTimeout(
        setDoc(
          doc(db, "users", user.uid),
          {
            photoIdUrl: resolvedPhotoIdUrl || "",
            photoIdSource: resolvedPhotoIdSource,
            photoIdUpdatedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          } as Partial<ProfileDoc>,
          { merge: true }
        ),
        12000,
        "Saving Photo ID"
      );

      // ✅ Avatar updates immediately because it prefers photoIdLink / preview
      setPhotoIdLink(resolvedPhotoIdUrl || "");
      setPhotoIdFile(null);
      setPhotoIdPreview("");
      resetPhotoIdFileInput();

      setMsg("Saved.");
    } catch (e: any) {
      setErr(e?.message || "Could not save Photo ID.");
    } finally {
      setBusyPhoto(false);
    }
  }

  return (
    <AppPageTemplate
      title="Profile & Plan"
      icon="👤"
      subtitle="Preferences > Profile"
      badges={[
        { label: `Provider: ${prettyProvider(providerId)}`, icon: "🔐" },
        { label: `Timezone: ${timezone}`, icon: "🕒" },
        { label: `Language: ${upperLang(language)}`, icon: "🌍" },
      ]}
      headerActions={
        showUsersLink ? (
          <Link className="ui-btn" href={ROUTES.users}>
            Users
          </Link>
        ) : null
      }
    >
      {(msg || err) && (
        <SectionCard
          title={err ? "Something went wrong" : "Done"}
          subtitle={err || msg || undefined}
          right={
            <button type="button" className="ui-btn" onClick={() => { setMsg(null); setErr(null); }}>
              Dismiss
            </button>
          }
        >
          <div />
        </SectionCard>
      )}

      <SectionCard
        id="summary"
        title="Summary"
        subtitle="A quick view of your account and avatar."
      >
        <div className="ui-grid" style={{ alignItems: "start" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 999,
                border: "1px solid var(--border)",
                overflow: "hidden",
                background: "color-mix(in srgb, var(--surface2) 55%, transparent 45%)",
                display: "grid",
                placeItems: "center",
                fontWeight: 950,
              }}
              title="Avatar"
            >
              {avatarSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarSrc}
                  alt="Profile"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <span>{(displayName || user?.email || "U").slice(0, 1).toUpperCase()}</span>
              )}
            </div>

            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 950, lineHeight: 1.15 }}>
                {displayName || "Your name"}
              </div>
              <div className="ui-muted" style={{ fontSize: 13, marginTop: 6 }}>
                {user?.email || "No email"}
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gap: 6 }}>
            <div style={{ fontWeight: 900, fontSize: 13 }}>
              Provider: {prettyProvider(providerId)}
            </div>
            <div style={{ fontWeight: 900, fontSize: 13 }}>Timezone: {timezone}</div>
            <div style={{ fontWeight: 900, fontSize: 13 }}>
              Language: {upperLang(language)}
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 6 }}>
              <Link className="ui-btn" href={ROUTES.notifications}>
                Notifications
              </Link>
              <Link className="ui-btn" href={ROUTES.pricing}>
                Plan
              </Link>
          <Link className="ui-btn ui-btn-secondary" href={ROUTES.marketplace}>
            🧩 Add-ons Marketplace
          </Link>
          <Link className="ui-btn" href={ROUTES.addons}>
            Manage Add-ons
          </Link>

            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        id="profile"
        title="Personal info"
        subtitle="Update your display name and public details."
        right={
          <button
            className="ui-btn ui-btn-primary"
            onClick={saveAllProfile}
            disabled={disabled || busyProfile || anyBusy}
            title={anyBusy ? "Another save is running..." : "Save all profile fields"}
          >
            {busyProfile ? "Saving..." : "Save changes"}
          </button>
        }
      >
        <div className="ui-grid">
          <label className="ui-field" style={{ display: "grid", gap: 6 }}>
            <div style={{ fontWeight: 900, fontSize: 13 }}>Display name</div>
            <input
              className="ui-input"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g. Mutlu Akgün"
              disabled={disabled}
            />
          </label>

          <label className="ui-field" style={{ display: "grid", gap: 6 }}>
            <div style={{ fontWeight: 900, fontSize: 13 }}>Company (optional)</div>
            <input
              className="ui-input"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="ANM Labs"
              disabled={disabled}
            />
          </label>

          <label className="ui-field" style={{ display: "grid", gap: 6 }}>
            <div style={{ fontWeight: 900, fontSize: 13 }}>Website (optional)</div>
            <input
              className="ui-input"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              onBlur={() => website && setWebsite(cleanUrl(website))}
              placeholder="anm.example"
              disabled={disabled}
            />
          </label>

          <label className="ui-field" style={{ display: "grid", gap: 6 }}>
            <div style={{ fontWeight: 900, fontSize: 13 }}>Bio (optional)</div>
            <textarea
              className="ui-input"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Short line about you (max 280)."
              disabled={disabled}
              rows={3}
              style={{ resize: "vertical" }}
            />
          </label>
        </div>
      </SectionCard>

      <SectionCard
        id="photoid"
        title="Photo ID"
        subtitle="Upload an ID image (max 5MB) or save a secure link."
        right={
          <button
            type="button"
            className="ui-btn ui-btn-primary"
            onClick={savePhotoOnly}
            disabled={disabled || busyPhoto}
          >
            {busyPhoto ? "Saving..." : "Save Photo ID"}
          </button>
        }
      >
        <div style={{ display: "grid", gap: 12 }}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              className="ui-btn"
              onClick={() => {
                setPhotoIdMode("upload");
                setErr(null);
                setMsg(null);
              }}
              disabled={disabled || busyPhoto}
              aria-pressed={photoIdMode === "upload"}
              style={{ opacity: photoIdMode === "upload" ? 1 : 0.75 }}
            >
              🖼️ Upload image
            </button>

            <button
              type="button"
              className="ui-btn"
              onClick={() => {
                setPhotoIdMode("link");
                setPhotoIdFile(null);
                setPhotoIdPreview("");
                resetPhotoIdFileInput();
                setErr(null);
                setMsg(null);
              }}
              disabled={disabled || busyPhoto}
              aria-pressed={photoIdMode === "link"}
              style={{ opacity: photoIdMode === "link" ? 1 : 0.75 }}
            >
              🔗 Use link
            </button>

            {photoIdLink ? (
              <a
                className="ui-btn"
                href={photoIdLink}
                target="_blank"
                rel="noreferrer"
                style={{ textDecoration: "none" }}
              >
                Open saved
              </a>
            ) : null}
          </div>

          {photoIdMode === "upload" ? (
            <div className="ui-grid" style={{ alignItems: "end" }}>
              <label className="ui-field" style={{ display: "grid", gap: 6 }}>
                <div style={{ fontWeight: 900, fontSize: 13 }}>Upload file</div>

                <input
                  key={photoIdInputKey}
                  ref={photoIdInputRef}
                  className="ui-input"
                  type="file"
                  accept="image/*"
                  disabled={disabled || busyPhoto}
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;

                    setErr(null);
                    setMsg(null);
                    setPhotoIdFile(f);

                    if (photoIdPreview?.startsWith("blob:")) {
                      try {
                        URL.revokeObjectURL(photoIdPreview);
                      } catch {}
                    }

                    if (f) {
                      if (f.size > MAX_PHOTO_ID_BYTES) {
                        setPhotoIdFile(null);
                        setPhotoIdPreview("");
                        resetPhotoIdFileInput();
                        setErr("File too large. Please upload an image under 5MB.");
                        return;
                      }
                      setPhotoIdPreview(URL.createObjectURL(f));
                    } else {
                      setPhotoIdPreview("");
                    }
                  }}
                />

                <div className="ui-muted" style={{ fontSize: 12 }}>
                  Max 5MB. Upload can take up to 5 minutes on slow networks.
                </div>
              </label>
            </div>
          ) : (
            <div className="ui-grid" style={{ alignItems: "end" }}>
              <label className="ui-field" style={{ display: "grid", gap: 6 }}>
                <div style={{ fontWeight: 900, fontSize: 13 }}>Photo ID link</div>
                <input
                  className="ui-input"
                  value={photoIdLink}
                  onChange={(e) => setPhotoIdLink(e.target.value)}
                  onBlur={() => photoIdLink && setPhotoIdLink(cleanUrl(photoIdLink))}
                  placeholder="https://..."
                  disabled={disabled || busyPhoto}
                />
                <div className="ui-muted" style={{ fontSize: 12 }}>
                  Use a private/secure link (avoid public sharing).
                </div>
              </label>
            </div>
          )}

          {(photoIdPreview || photoIdLink) && (
            <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
              <div
                style={{
                  width: 140,
                  height: 92,
                  borderRadius: 12,
                  border: "1px solid var(--border)",
                  overflow: "hidden",
                  background: "color-mix(in srgb, var(--surface2) 55%, transparent 45%)",
                  display: "grid",
                  placeItems: "center",
                }}
                title="Photo ID preview"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoIdPreview || photoIdLink}
                  alt="Photo ID"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>

              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 900, fontSize: 13 }}>Saved URL</div>
                <div className="ui-muted" style={{ fontSize: 12, wordBreak: "break-word" }}>
                  {photoIdLink}
                </div>
              </div>
            </div>
          )}
        </div>
      </SectionCard>

      <SectionCard
        id="prefs"
        title="Preferences"
        subtitle="Set defaults used across your workflow."
        right={
          <button
            className="ui-btn ui-btn-primary"
            onClick={savePreferencesOnly}
            disabled={disabled || busyPrefs || anyBusy}
          >
            {busyPrefs ? "Saving..." : "Save preferences"}
          </button>
        }
      >
        <div className="ui-grid">
          <label className="ui-field" style={{ display: "grid", gap: 6 }}>
            <div style={{ fontWeight: 900, fontSize: 13 }}>Language</div>
            <select
              className="ui-input"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              disabled={disabled || busyPrefs}
            >
              <option value="en">English</option>
              <option value="tr">Türkçe</option>
              <option value="de">Deutsch</option>
              <option value="fr">Français</option>
              <option value="es">Español</option>
            </select>
          </label>

          <label className="ui-field" style={{ display: "grid", gap: 6 }}>
            <div style={{ fontWeight: 900, fontSize: 13 }}>Timezone</div>
            <select
              className="ui-input"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              disabled={disabled || busyPrefs}
            >
              <option value="Europe/London">Europe/London</option>
              <option value="Europe/Istanbul">Europe/Istanbul</option>
              <option value="Europe/Berlin">Europe/Berlin</option>
              <option value="Europe/Paris">Europe/Paris</option>
              <option value="America/New_York">America/New_York</option>
            </select>
          </label>

          <label className="ui-field" style={{ display: "grid", gap: 6 }}>
            <div style={{ fontWeight: 900, fontSize: 13 }}>Default content tone</div>
            <select
              className="ui-input"
              value={contentTone || "professional"}
              onChange={(e) => setContentTone(e.target.value as any)}
              disabled={disabled || busyPrefs}
            >
              <option value="professional">Professional</option>
              <option value="friendly">Friendly</option>
              <option value="neutral">Neutral</option>
              <option value="bold">Bold</option>
            </select>
          </label>
        </div>
      </SectionCard>

      <SectionCard
        id="platforms"
        title="Platforms"
        subtitle="Select your main social platforms. Enabling LinkedIn or Facebook will start the connect flow."
      >
        <div style={{ display: "grid", gap: 12 }}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {TOP_PLATFORMS.map((label) => {
              const active = socialChannels.some(
                (x) => x.toLowerCase() === label.toLowerCase()
              );
              const willConnect = !active && Boolean(CONNECT_ROUTES[label]);

              return (
                <button
                  key={label}
                  type="button"
                  className="ui-btn"
                  onClick={() => togglePlatformWithOptionalConnect(label)}
                  disabled={disabled || busyPlatforms}
                  aria-pressed={active}
                  style={{ opacity: active ? 1 : 0.75, borderStyle: "solid" }}
                  title={willConnect ? "This will open a connect window" : "Toggle"}
                >
                  {active ? "✅" : "➕"} {label}
                  {willConnect ? " 🔗" : ""}
                </button>
              );
            })}
          </div>

          <div className="ui-grid" style={{ alignItems: "end" }}>
            <label className="ui-field" style={{ display: "grid", gap: 6 }}>
              <div style={{ fontWeight: 900, fontSize: 13 }}>Add more platforms</div>
              <input
                className="ui-input"
                value={newPlatform}
                onChange={(e) => setNewPlatform(e.target.value)}
                placeholder="Type a platform name… (e.g. Facebook Pages)"
                disabled={disabled || busyPlatforms}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomPlatform();
                  }
                }}
              />
              <div className="ui-muted" style={{ fontSize: 12 }}>
                Leave blank if you don’t need more.
              </div>
            </label>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button
                type="button"
                className="ui-btn"
                onClick={addCustomPlatform}
                disabled={disabled || busyPlatforms || !newPlatform.trim()}
              >
                Add
              </button>

              <button
                type="button"
                className="ui-btn ui-btn-primary"
                onClick={() =>
                  persistPlatforms(dedupeCaseInsensitive(socialChannels))
                    .then(() => setMsg("Saved."))
                    .catch((e: any) => setErr(e?.message || "Could not save."))
                }
                disabled={disabled || busyPlatforms}
              >
                {busyPlatforms ? "Saving..." : "Save platforms"}
              </button>
            </div>
          </div>

          <div className="ui-muted" style={{ fontSize: 12 }}>
            Selected: <b>{socialChannels.length}</b>
          </div>
        </div>
      </SectionCard>

      {!docLoaded && (
        <div className="ui-muted" style={{ fontSize: 13 }}>
          Loading your profile…
        </div>
      )}
    </AppPageTemplate>
  );
}
