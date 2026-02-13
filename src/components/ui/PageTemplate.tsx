import React from "react";

type Props = {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
};
export default function PageTemplate({
  title,
  subtitle,
  actions,
  children,
  className,
}: Props) {
  return (
    <div className={["mx-auto w-full max-w-6xl px-4 py-6", className].filter(Boolean).join(" ")}>
      {(title || subtitle || actions) && (
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {title && <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">{title}</h1>}
            {subtitle && <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{subtitle}</p>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        {children}
      </div>
    </div>
  );
}
