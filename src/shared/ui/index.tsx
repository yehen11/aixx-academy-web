"use client";

import Link from "next/link";
import { useId } from "react";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, Loader2 } from "lucide-react";
import { twMerge } from "tailwind-merge";

export function PageHeader({ title, subtitle, back }: { title: string; subtitle?: string; back?: string }) {
  return (
    <header className="mb-6 flex items-start gap-3">
      {back && (
        <Link href={back} aria-label="Back" className="border-outline text-muted hover:text-ink rounded-full border p-2">
          <ArrowLeft size={18} />
        </Link>
      )}
      <div className="min-w-0">
        <h1 className="text-2xl font-bold">{title}</h1>
        {subtitle && <p className="text-muted mt-1 text-sm">{subtitle}</p>}
      </div>
    </header>
  );
}

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={twMerge("bg-surface border-outline rounded-card border p-5", className)} {...props} />;
}

const BUTTON = {
  primary: "bg-action text-white hover:brightness-110",
  secondary: "border border-outline text-ink hover:bg-white/5",
  danger: "border border-danger/40 text-danger hover:bg-danger/10",
};

export function buttonClass(variant: keyof typeof BUTTON = "primary", className?: string) {
  return twMerge(
    "rounded-card inline-flex min-h-11 items-center justify-center gap-2 px-5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
    BUTTON[variant],
    className,
  );
}

export function Button({
  variant = "primary",
  loading,
  className,
  children,
  disabled,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof BUTTON; loading?: boolean }) {
  return (
    <button type="button" className={buttonClass(variant, className)} disabled={disabled || loading} {...props}>
      {loading && <Loader2 size={16} className="animate-spin" />}
      {children}
    </button>
  );
}

const FIELD = "bg-surface border-outline rounded-card focus:border-action w-full border px-4 py-3 text-sm outline-none";

export function Input({ label, error, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      <input id={id} className={FIELD} aria-invalid={!!error} {...props} />
      {error && <p className="text-danger mt-1 text-xs">{error}</p>}
    </div>
  );
}

export function Select({ label, children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      <select id={id} className={FIELD} {...props}>{children}</select>
    </div>
  );
}

export function Badge({ tone = "action", children }: { tone?: "action" | "success" | "danger" | "muted"; children: React.ReactNode }) {
  const tones = {
    action: "bg-action/15 text-action",
    success: "bg-success/15 text-success",
    danger: "bg-danger/15 text-danger",
    muted: "bg-white/5 text-muted",
  };
  return <span className={`inline-block rounded-md px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

export function ProgressBar({ value }: { value: number }) {
  const v = Math.min(100, Math.max(0, value || 0));
  return (
    <div className="h-2 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}>
      <div className="bg-action h-full" style={{ width: `${v}%` }} />
    </div>
  );
}

export function Loading() {
  return (
    <div className="text-muted flex min-h-[30vh] items-center justify-center gap-2 text-sm" role="status">
      <Loader2 size={18} className="animate-spin" /> Loading…
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Card className="text-center">
      <p className="text-danger text-sm">{message}</p>
      {onRetry && <Button variant="secondary" className="mt-4" onClick={onRetry}>Try again</Button>}
    </Card>
  );
}

export function EmptyState({ message }: { message: string }) {
  return <Card className="text-muted text-center text-sm">{message}</Card>;
}

export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-aixx text-sm">
      <ReactMarkdown>{children}</ReactMarkdown>
    </div>
  );
}