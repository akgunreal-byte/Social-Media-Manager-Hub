"use client";

import Link from "next/link";
import { isActivePath } from "@/utils/navigation";
import { ROUND_FONT } from "./adminStyles";
import {
  START_WORKING_HREF,
  NAVY_GREEN,
  NAVY_GREEN_SOFT,
  NAVY_GREEN_BORDER,
} from "@/config/adminConstants";

export default function NavLink({
  href,
  label,
  badge,
  pathname,
}: {
  href: string;
  label: string;
  badge?: string;
  pathname: string | null;
}) {
  const active = isActivePath(pathname, href);
  const isStart = href === START_WORKING_HREF;

  return (
    <Link
      href={href}
      prefetch
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: isStart ? "flex-start" : "space-between",
        gap: 10,
        padding: "8px 10px",
        borderRadius: 10,
        border: `1px solid ${
          isStart ? NAVY_GREEN_BORDER : "rgba(255,255,255,0.08)"
        }`,
        background: isStart
          ? active
            ? NAVY_GREEN
            : NAVY_GREEN_SOFT
          : active
          ? "rgba(14,97,203,0.22)"
          : "transparent",
        color: active || isStart ? "#fff" : "rgba(245,240,221,0.92)",
        fontWeight: 800,
        fontFamily: ROUND_FONT,
        marginBottom: 4,
        textDecoration: "none",
      }}
    >
      {isStart && <span>▶</span>}

      <span>{label}</span>

      {badge && (
        <span
          style={{
            fontSize: 11,
            padding: "2px 8px",
            borderRadius: 999,
            background: "rgba(16,185,129,0.16)",
            border: "1px solid rgba(16,185,129,0.25)",
            color: "#d1fae5",
            fontWeight: 800,
          }}
        >
          {badge}
        </span>
      )}
    </Link>
  );
}
