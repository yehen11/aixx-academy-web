"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { Button, Input, PageHeader } from "@/shared/ui";
import { parseApiError } from "@/shared/api/client";
import { resetPassword } from "@/features/auth/api";

interface Form {
  email: string;
  otp: string;
  password: string;
  confirm: string;
}

export default function ResetPasswordScreen() {
  const router = useRouter();
  const email = useSearchParams().get("email") ?? "";
  const { register, handleSubmit, getValues, formState: { errors, isSubmitting } } = useForm<Form>({ defaultValues: { email } });

  const submit = handleSubmit(async (form) => {
    const { confirm, ...values } = form;
    void confirm;
    try {
      await resetPassword(values);
      toast.success("Password reset successfully.");
      router.replace("/login");
    } catch (error) {
      toast.error(parseApiError(error).message);
    }
  });

  return (
    <>
      <PageHeader title="Reset password" />
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Input label="Email" type="email" error={errors.email?.message} {...register("email", { required: "Please enter your email" })} />
        <Input label="Reset code" inputMode="numeric" error={errors.otp?.message} {...register("otp", { required: "Please enter the code" })} />
        <Input label="New password" type="password" autoComplete="new-password" error={errors.password?.message}
          {...register("password", { required: "Please enter a password", minLength: { value: 8, message: "Password must be at least 8 characters" } })} />
        <Input label="Confirm password" type="password" autoComplete="new-password" error={errors.confirm?.message}
          {...register("confirm", { validate: (v) => v === getValues("password") || "Passwords do not match" })} />
        <Button type="submit" className="w-full" loading={isSubmitting}>Reset password</Button>
      </form>
      <p className="mt-6 text-center text-sm"><Link href="/login" className="text-action">Back to sign in</Link></p>
    </>
  );
}