"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { Button, Input, PageHeader } from "@/shared/ui";
import { useLearnerAuth } from "@/features/auth/context";
import { parseApiError } from "@/shared/api/client";
import { register as registerLearner } from "@/features/auth/api";

interface Form {
  full_name: string;
  email: string;
  phone: string;
  country: string;
  password: string;
  confirm: string;
}

export default function RegisterScreen() {
  const router = useRouter();
  const { startSession } = useLearnerAuth();
  const { register, handleSubmit, getValues, formState: { errors, isSubmitting } } = useForm<Form>();

  const submit = handleSubmit(async (form) => {
    const { confirm, ...values } = form;
    void confirm;
    try {
      const res = await registerLearner(values);
      if (res.token) {
        await startSession(res.token, res.student);
        router.replace("/dashboard");
      } else {
        router.push(`/verify-otp?email=${encodeURIComponent(res.email)}`);
      }
    } catch (error) {
      toast.error(parseApiError(error).message);
    }
  });

  const required = (what: string) => ({ required: `Please enter your ${what}` });

  return (
    <>
      <PageHeader title="Create your account" />
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Input label="Full name" autoComplete="name" error={errors.full_name?.message} {...register("full_name", required("full name"))} />
        <Input label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email", required("email"))} />
        <Input label="Mobile number" type="tel" autoComplete="tel" error={errors.phone?.message}
          {...register("phone", { ...required("mobile number"), minLength: { value: 7, message: "Enter a valid mobile number" } })} />
        <Input label="Country" autoComplete="country-name" error={errors.country?.message} {...register("country", required("country"))} />
        <Input label="Password" type="password" autoComplete="new-password" error={errors.password?.message}
          {...register("password", { ...required("password"), minLength: { value: 8, message: "Password must be at least 8 characters" } })} />
        <Input label="Confirm password" type="password" autoComplete="new-password" error={errors.confirm?.message}
          {...register("confirm", { validate: (v) => v === getValues("password") || "Passwords do not match" })} />
        <Button type="submit" className="w-full" loading={isSubmitting}>Continue</Button>
      </form>
      <p className="text-muted mt-6 text-center text-sm">
        Already registered? <Link href="/login" className="text-action">Sign in</Link>
      </p>
    </>
  );
}