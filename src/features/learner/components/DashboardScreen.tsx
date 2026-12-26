"use client";

import { useLearnerAuth } from "@/features/auth/context";
import { Card, PageHeader } from "@/shared/ui";

// Temporary dashboard. Issue 5 adds news and the course list.
export default function DashboardScreen() {
  const { learner } = useLearnerAuth();

  return (
    <>
      <PageHeader title={`Welcome back, ${learner?.full_name.split(" ")[0]}.`} subtitle={learner?.email} />
      <Card>You are signed in.</Card>
    </>
  );
}