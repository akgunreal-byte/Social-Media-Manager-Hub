"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { menuGroups } from "@/config/menu";

export default function SidebarMenu() {
  const pathname = usePathname();

  return (
    <nav style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {menuGroups.map((group) => (
        <div key={group.label} style={{ display: "grid", gap: 6 }}>
          <div style={{ fontSize: 12, fontWeight: 800, opacity: 0.6 }}>
            {group.label}
          </div>

          {group.items.map((item) => {
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "10px 12px",
                  borderRadius: 12,
                  textDecoration: "none",
                  fontWeight: 700,
                  background: active ? "#0f2a5a" : "transparent",
                  color: active ? "#fff" : "inherit"
                }}
              >
                <span>{item.icon}</span>
                {item.title}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
