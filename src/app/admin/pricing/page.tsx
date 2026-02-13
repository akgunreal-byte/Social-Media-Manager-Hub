// app/admin/pricing/page.tsx
import Link from "next/link";
import PageTemplate from '@/components/ui/PageTemplate';
import SectionCard from '@/components/ui/SectionCard';
import { FEATURE_GROUPS, TIERS } from '@/config/billingCatalog';

function formatPrice(v?: number) {
  if (!v) return "Custom";
  return `$${v}/mo`;
}

export default function Page() {
  // A small “what you get” summary from config (first 2 groups)
  const includedGroups = FEATURE_GROUPS.slice(0, 2);

  return (
    <PageTemplate
      title="Pricing & Tiers"
      subtitle="Choose the plan that matches your workflow. Upgrade anytime."
      actions={
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/workspace"
            className="rounded-xl bg-indigo-500/80 px-4 py-2 text-sm hover:bg-indigo-500"
          >
            Start Working
          </Link>
        </div>
      }
    >
      {/* Pricing cards */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {TIERS.map((tier) => (
          <div
            key={tier.id}
            className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-sm"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="text-lg font-semibold text-white">{tier.label}</div>
              {tier.badge ? (
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-slate-200">
                  {tier.badge}
                </span>
              ) : null}
            </div>

            <div className="mt-1 text-sm text-slate-400">{tier.tagline}</div>

            <div className="mt-4 text-2xl font-semibold text-white">
              {tier.id === "free" ? "Free" : formatPrice(tier.priceMonthly)}
            </div>

            <ul className="mt-4 space-y-2 text-sm text-slate-300">
              {tier.highlights.map((h) => (
                <li key={h}>• {h}</li>
              ))}
            </ul>

            <div className="mt-5 flex gap-2">
              <Link
                href={tier.ctaHref}
                className="w-full rounded-xl bg-indigo-500/80 px-4 py-2 text-center text-sm hover:bg-indigo-500"
              >
                {tier.ctaLabel}
              </Link>
            </div>

            <div className="mt-3 text-xs text-slate-500">
              Want details? Check what you get below.
            </div>
          </div>
        ))}
      </div>

      {/* What you get summary */}
      <div className="mt-6">
        <SectionCard
          title="What you get"
          subtitle="A quick overview of what’s included in the core workflow."
        >
          <div className="grid gap-4 md:grid-cols-2">
            {includedGroups.map((g) => (
              <div
                key={g.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-4"
              >
                <div className="text-base font-semibold text-white">{g.title}</div>

                {g.subtitle ? (
                  <div className="mt-1 text-xs text-slate-400">{g.subtitle}</div>
                ) : null}

                <ul className="mt-3 space-y-2 text-sm text-slate-300">
                  {g.items.slice(0, 4).map((it) => (
                    <li key={it.id}>• {it.label}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/admin/workspace"
              className="rounded-xl bg-indigo-500/80 px-5 py-2.5 text-sm hover:bg-indigo-500"
            >
              Create / Open Workspace
            </Link>
          </div>
        </SectionCard>
      </div>
    </PageTemplate>
  );
}
