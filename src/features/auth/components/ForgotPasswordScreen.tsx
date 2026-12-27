"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";
import { Button, Input, PageHeader } from "@/shared/ui";
import { parseApiError } from "@/shared/api/client";
import { forgotPassword } from "@/features/auth/api";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await forgotPassword(email.trim());
      toast.info(res.message);
      router.push(`/reset-password?email=${encodeURIComponent(email.trim())}`);
    } catch (error) {
      toast.error(parseApiError(error).message);
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="Forgot password" subtitle="We will email you a reset code." />
      <form onSubmit={submit} className="space-y-4">
        <Input label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Button type="submit" className="w-full" loading={busy}>Send reset code</Button>
      </form>
      <p className="mt-6 text-center text-sm"><Link href="/login" className="text-action">Back to sign in</Link></p>
    </>
  );
}