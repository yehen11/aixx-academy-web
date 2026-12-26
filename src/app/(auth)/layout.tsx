import Image from "next/image";
import { Suspense } from "react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5 py-10">
      <Image src="/aixx_logo.png" alt="AIXX Academy" width={140} height={46} className="mx-auto mb-8 h-auto w-36" priority />
      <Suspense>{children}</Suspense>
    </main>
  );
}