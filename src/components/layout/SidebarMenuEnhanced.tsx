"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/contexts/AuthContext";
import { getMenuWithLockedItems } from "@/config/menu.permissions";
import { FilteredMenuSection, FilteredMenuItem } from "@/config/menu.types";

/**
 * Enhanced Sidebar Menu Component
 * Shows visible items, displays locked items with badge
 * Locks items route to pricing page
 */
export default function SidebarMenuEnhanced() {
  const router = useRouter();
  const { user } = useAuthContext();

  const menuSections = useMemo(() => {
    if (!user) return [];

    const userTier = (user as any)?.tier || (user as any)?.plan || "free";
    const menuData = getMenuWithLockedItems({
      role: (user as any)?.role || "user",
      tier: userTier as "free" | "pro",
    });

    return menuData;
  }, [user]);

  const handleLockedItemClick = (
    e: React.MouseEvent<HTMLElement>,
    item: FilteredMenuItem
  ) => {
    if (item.isLocked) {
      e.preventDefault();
      // Route to pricing page with feature context
      router.push(`/pricing?feature=${item.id}&tier=pro`);
    }
  };

  if (!user) return null;

  return (
    <nav style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {menuSections.map((section) => (
        <div key={section.section} style={{ display: "grid", gap: 6 }}>
          {/* Section Header */}
          <div
            style={{
              fontSize: 11,
              fontWeight: 800,
              opacity: 0.6,
              textTransform: "uppercase",
              letterSpacing: "0.5px",
            }}
          >
            {section.label}
          </div>

          {/* Menu Items */}
          {section.items.map((item) => {
            const isLocked = item.isLocked;
            const isVisible = item.isVisible;

            // Don't render hidden items
            if (!isVisible && !isLocked) return null;

            return (
              <MenuItemComponent
                key={item.id}
                item={item}
                isLocked={isLocked}
                onLockedClick={handleLockedItemClick}
              />
            );
          })}
        </div>
      ))}
    </nav>
  );
}

/**
 * Individual Menu Item with Locked State Support
 */
function MenuItemComponent({
  item,
  isLocked,
  onLockedClick,
}: {
  item: FilteredMenuItem;
  isLocked: boolean;
  onLockedClick: (
    e: React.MouseEvent<HTMLElement>,
    item: FilteredMenuItem
  ) => void;
}) {
  const LinkComponent = isLocked ? "a" : Link;

  return (
    <div
      style={{
        position: "relative",
        opacity: isLocked ? 0.5 : 1,
        cursor: isLocked ? "pointer" : "auto",
      }}
      onClick={(e) => isLocked && onLockedClick(e, item)}
      role={isLocked ? "button" : undefined}
      tabIndex={isLocked ? 0 : undefined}
      onKeyDown={(e) => {
        if (isLocked && (e.key === "Enter" || e.key === " ")) {
          onLockedClick(e as any, item);
        }
      }}
    >
      <LinkComponent
        href={item.route}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          padding: "10px 12px",
          borderRadius: 12,
          textDecoration: "none",
          fontWeight: 700,
          background: "transparent",
          color: "inherit",
          transition: "all 0.2s ease",
          cursor: isLocked ? "default" : "pointer",
          pointerEvents: isLocked ? "none" : "auto",
          ...(isLocked && {
            filter: "grayscale(60%)",
          }),
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span>{item.icon}</span>
          <span>{item.label}</span>
        </div>

        {/* Lock Badge for Pro Features */}
        {isLocked && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              padding: "2px 6px",
              backgroundColor: "rgba(255, 193, 7, 0.2)",
              borderRadius: 4,
              fontSize: 10,
              fontWeight: 800,
              color: "#ffc107",
              textTransform: "uppercase",
            }}
          >
            🔒 Pro
          </div>
        )}
      </LinkComponent>

      {/* Tooltip on Hover (Optional) */}
      {isLocked && item.description && (
        <div
          style={{
            position: "absolute",
            bottom: "-40px",
            left: 0,
            right: 0,
            background: "rgba(0, 0, 0, 0.8)",
            color: "#fff",
            padding: "6px 8px",
            borderRadius: 4,
            fontSize: 11,
            whiteSpace: "nowrap",
            zIndex: 1000,
            opacity: 0,
            pointerEvents: "none",
            transition: "opacity 0.2s",
          }}
          className="menu-item-tooltip"
        >
          {item.description}
        </div>
      )}
    </div>
  );
}

/**
 * Styles for tooltip on hover
 * Add this to your global CSS:
 *
 * .menu-item-tooltip {
 *   opacity: 0;
 *   transition: opacity 0.2s ease;
 * }
 *
 * [role="button"]:hover .menu-item-tooltip,
 * a:hover + .menu-item-tooltip {
 *   opacity: 1;
 * }
 */
