// src/lib/linkedin/linkedinApi.ts
// Central LinkedIn REST helpers (Posts API).
// Uses the versioned REST API with required headers.

export type LinkedInPostVisibility = "PUBLIC" | "CONNECTIONS";

export function getLinkedInVersion() {
  // LinkedIn requires a YYYYMM version header for many REST APIs.
  // Default to the latest known safe version used in docs; override via env.
  return process.env.LINKEDIN_VERSION || "202511";
}

export async function liFetch(
  url: string,
  accessToken: string,
  init: RequestInit & { linkedinVersion?: string }
) {
  const headers = new Headers(init.headers);

  headers.set("Authorization", `Bearer ${accessToken}`);
  headers.set("X-Restli-Protocol-Version", "2.0.0");
  headers.set("Content-Type", "application/json");

  // Version header is required for many REST endpoints (notably /rest/posts).
  const v = init.linkedinVersion || getLinkedInVersion();
  if (v) headers.set("LinkedIn-Version", v);

  const res = await fetch(url, { ...init, headers });
  const body = await res.text();

  return {
    ok: res.ok,
    status: res.status,
    body,
    // For create calls, LinkedIn commonly returns the new URN/id in X-RestLi-Id.
    xRestLiId: res.headers.get("x-restli-id"),
    headers: res.headers,
  };
}

export async function createTextPost(args: {
  accessToken: string;
  authorUrn: string; // urn:li:person:{id} or urn:li:organization:{id}
  commentary: string;
  visibility?: LinkedInPostVisibility;
}) {
  const { accessToken, authorUrn, commentary } = args;
  const visibility = (args.visibility || "PUBLIC").toUpperCase() as LinkedInPostVisibility;

  const payload = {
    author: authorUrn,
    commentary,
    visibility,
    distribution: {
      feedDistribution: "MAIN_FEED",
      targetEntities: [],
      thirdPartyDistributionChannels: [],
    },
    lifecycleState: "PUBLISHED",
    isReshareDisabledByAuthor: false,
  };

  return liFetch("https://api.linkedin.com/rest/posts", accessToken, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
