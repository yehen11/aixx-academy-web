"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";
import { acknowledgeBoundary } from "@/features/courses/api";
import type { Curriculum } from "@/features/courses/types";
import { parseApiError } from "@/shared/api/client";
import { useApi } from "@/shared/api/useApi";
import { Button, Card, ErrorState, Loading, PageHeader } from "@/shared/ui";

export default function AcknowledgeScreen() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { data, error, loading, reload } = useApi<{ data: Curriculum }>(`/courses/${slug}/curriculum`);
  const [accepted, setAccepted] = useState(false);
  const [saving, setSaving] = useState(false);

  if (loading) return <Loading />;
  if (error || !data) return <ErrorState message={error ?? "Could not load the course."} onRetry={reload} />;
  const c = data.data;

  async function submit() {
    setSaving(true);
    try {
      await acknowledgeBoundary(slug);
      toast.success("Training boundary acknowledged.");
      router.replace(`/courses/${slug}`);
    } catch (e) {
      toast.error(parseApiError(e).message);
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Before you continue" subtitle={c.course.name} back={`/courses/${slug}`} />

      {c.boundary_statement && (
        <Card>
          <h2 className="mb-1 text-sm font-bold">Training boundary</h2>
          <p className="text-muted whitespace-pre-line text-sm">{c.boundary_statement}</p>
        </Card>
      )}
      {c.safety_boundary && (
        <Card>
          <h2 className="mb-1 text-sm font-bold">Safety boundary</h2>
          <p className="text-muted whitespace-pre-line text-sm">{c.safety_boundary}</p>
        </Card>
      )}
      {c.version && <p className="text-muted text-xs">Version {c.version}</p>}

      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" className="mt-1" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
        I have read and understand the training boundary above.
      </label>
      <Button className="w-full" disabled={!accepted} loading={saving} onClick={submit}>I understand</Button>
    </div>
  );
}