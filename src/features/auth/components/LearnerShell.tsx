"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { LayoutGrid, LogOut } from "lucide-react";
import { useLearnerAuth } from "@/features/auth/context";
import { getLearnerToken } from "@/shared/api/storage";
import { Button, ErrorState, Loading } from "@/shared/ui";

// Add a tab here when its page is built (Quiz, Certificates, Profile).
const TABS = [{ label: "Hub", href: "/dashboard", icon: LayoutGrid }];

/** Navigation for signed-in pages. Sends visitors without a session to /login. */
export default function LearnerShell({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading, refresh, logout } = useLearnerAuth();
  const router = useRouter();
  const pathname = usePathname();
  const hasToken = !loading && !!getLearnerToken();

  useEffect(() => {
    if (!loading && !isAuthenticated && !getLearnerToken()) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [loading, isAuthenticated, router, pathname]);

  if (!isAuthenticated) {
    // A token exists but the profile could not be loaded (server or network problem).
    if (hasToken) {
      return (
        <div className="mx-auto max-w-md space-y-3 p-6">
          <ErrorState message="Cannot load your account right now." onRetry={() => void refresh()} />
          <Button variant="secondary" className="w-full" onClick={() => void logout()}>Sign out</Button>
        </div>
      );
    }
    return <Loading />;
  }

  return (
    <div className="min-h-screen md:pl-56">
      <nav aria-label="Main" className="bg-surface border-outline fixed inset-x-0 bottom-0 z-20 flex border-t md:inset-y-0 md:right-auto md:w-56 md:flex-col md:border-t-0 md:border-r md:p-4">
        <Image src="/aixx_logo.png" alt="AIXX Academy" width={120} height={40} className="mb-6 hidden h-auto w-28 md:block" priority />
        {TABS.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link key={href} href={href} aria-current={active ? "page" : undefined}
              className={`rounded-card flex flex-1 flex-col items-center gap-1 py-3 text-xs font-medium md:flex-none md:flex-row md:gap-3 md:px-3 md:text-sm ${active ? "text-action md:bg-action/10" : "text-muted hover:text-ink"}`}>
              <Icon size={20} />
              {label}
            </Link>
          );
        })}
        <button type="button" onClick={() => void logout()}
          className="text-muted hover:text-ink flex flex-1 cursor-pointer flex-col items-center gap-1 py-3 text-xs font-medium md:mt-auto md:flex-none md:flex-row md:gap-3 md:px-3 md:text-sm">
          <LogOut size={20} />
          Sign out
        </button>
      </nav>
      <main className="mx-auto w-full max-w-4xl px-4 pt-6 pb-28 md:px-8 md:pb-10">{children}</main>
    </div>
  );
}