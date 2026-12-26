"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { Button, Input, PageHeader } from "@/shared/ui";
import { useLearnerAuth } from "@/features/auth/context";
import { parseApiError } from "@/shared/api/client";
import { resendOtp, verificationRequired } from "@/features/auth/api";
import type { LoginPayload } from "@/features/auth/types";

export default function LoginScreen() {
  const router = useRouter();
  const redirect = useSearchParams().get("redirect");
  const { login } = useLearnerAuth();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginPayload>();

  const submit = handleSubmit(async (values) => {
    try {
      await login(values);
      // Only same-site paths, so a crafted link cannot send the learner elsewhere.
      router.replace(redirect && /^\/(?![/\\])/.test(redirect) ? redirect : "/dashboard");
    } catch (error) {
      const unverified = verificationRequired(error);
      if (unverified) {
        await resendOtp(unverified.email).catch(() => {});
        router.push(`/verify-otp?email=${encodeURIComponent(unverified.email)}`);
        return;
      }
      toast.error(parseApiError(error).message);
    }
  });

  return (
    <>
      <PageHeader title="Welcome back" subtitle="Sign in to AIXX Academy" />
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Input label="Email" type="email" autoComplete="email" error={errors.email?.message}
          {...register("email", { required: "Please enter your email" })} />
        <Input label="Password" type="password" autoComplete="current-password" error={errors.password?.message}
          {...register("password", { required: "Please enter a password" })} />
        <div className="text-right">
          <Link href="/forgot-password" className="text-action text-sm">Forgot password?</Link>
        </div>
        <Button type="submit" className="w-full" loading={isSubmitting}>Sign in</Button>
      </form>
      <p className="text-muted mt-6 text-center text-sm">
        New here? <Link href="/register" className="text-action">Create an account</Link>
      </p>
    </>
  );
}