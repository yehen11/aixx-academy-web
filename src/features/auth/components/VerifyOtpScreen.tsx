"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";
import { Button, Input, PageHeader } from "@/shared/ui";
import { useLearnerAuth } from "@/features/auth/context";
import { parseApiError } from "@/shared/api/client";
import { resendOtp, verifyOtp } from "@/features/auth/api";

export default function VerifyOtpScreen() {
  const router = useRouter();
  const email = useSearchParams().get("email") ?? "";
  const { startSession } = useLearnerAuth();
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await verifyOtp({ email, otp });
      await startSession(res.token, res.student);
      router.replace("/dashboard");
    } catch (error) {
      toast.error(parseApiError(error).message);
      setBusy(false);
    }
  }

  async function resend() {
    try {
      await resendOtp(email);
      toast.success("A new OTP has been sent to your email.");
    } catch (error) {
      toast.error(parseApiError(error).message);
    }
  }

  return (
    <>
      <PageHeader title="Verify your email" subtitle={email ? `Enter the 6-digit code sent to ${email}` : undefined} />
      <form onSubmit={submit} className="space-y-4">
        <Input label="Code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} />
        <Button type="submit" className="w-full" loading={busy} disabled={otp.length !== 6 || !email}>Verify</Button>
        <Button variant="secondary" className="w-full" onClick={resend} disabled={!email}>Resend code</Button>
      </form>
      <p className="mt-6 text-center text-sm"><Link href="/register" className="text-action">Back to registration</Link></p>
    </>
  );
}