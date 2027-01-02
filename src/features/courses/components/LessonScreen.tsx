"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { AlertTriangle, CheckCircle2, Circle } from "lucide-react";
import { toast } from "react-toastify";
import { completeStep } from "@/features/courses/api";
import type { Lesson, ModuleSteps, StepName } from "@/features/courses/types";
import { parseApiError } from "@/shared/api/client";
import { useApi } from "@/shared/api/useApi";
import { Badge, Button, buttonClass, Card, ErrorState, Loading, PageHeader } from "@/shared/ui";

const STEP_LABELS: Record<StepName, string> = {
  learn: "Learn",
  check: "Knowledge check",
  scenario: "Scenario",
  review: "Review",
  assess: "Module quiz",
};

export default function LessonScreen() {
  const { slug, moduleIndex } = useParams<{ slug: string; moduleIndex: string }>();
  // The key resets the screen's state when moving to another module.
  return <LessonView key={`${slug}-${moduleIndex}`} slug={slug} moduleIndex={moduleIndex} />;
}

function LessonView({ slug, moduleIndex }: { slug: string; moduleIndex: string }) {
  const { data, error, loading, reload } = useApi<{ data: Lesson }>(`/courses/${slug}/modules/${moduleIndex}/lesson`);
  const [updated, setUpdated] = useState<ModuleSteps | null>(null);
  const [saving, setSaving] = useState(false);

  if (loading) return <Loading />;
  if (error || !data) return <ErrorState message={error ?? "Could not load the lesson."} onRetry={reload} />;

  const lesson = data.data;
  const steps = updated ?? lesson.steps;
  const learned = steps?.items.some((i) => i.step === "learn" && i.completed);
  const moduleUrl = (i: number) => `/courses/${slug}/modules/${i}/lesson`;

  async function markLearned() {
    setSaving(true);
    try {
      setUpdated(await completeStep(slug, moduleIndex, "learn"));
    } catch (e) {
      toast.error(parseApiError(e).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={lesson.title}
        subtitle={[`Module ${moduleIndex}`, lesson.competency_area, lesson.study_time].filter(Boolean).join(" · ")}
        back={`/courses/${slug}`}
      />

      {steps && (
        <Card>
          <h2 className="mb-3 text-sm font-bold">{steps.module_completed ? "Module completed" : "Your study journey"}</h2>
          <ol className="space-y-2">
            {steps.items.map((i) => (
              <li key={i.step} className={`flex items-center gap-2 text-sm ${steps.next_step === i.step ? "text-action font-semibold" : ""}`}>
                {i.completed ? <CheckCircle2 size={16} className="text-success" aria-label="Completed" /> : <Circle size={16} className="text-muted" />}
                {STEP_LABELS[i.step]}
              </li>
            ))}
          </ol>
        </Card>
      )}

      {!!lesson.objectives.length && (
        <section>
          <h2 className="mb-2 font-bold">Learning objectives</h2>
          <ul className="text-muted list-disc space-y-1 pl-5 text-sm">
            {lesson.objectives.map((o) => <li key={o}>{o}</li>)}
          </ul>
        </section>
      )}

      {lesson.cards.map((card) => (
        <Card key={card.index} className={card.type === "warning" ? "border-danger/40 bg-danger/5" : ""}>
          <h3 className="mb-2 flex items-center gap-2 font-semibold">
            {card.type === "warning" && <AlertTriangle size={18} className="text-danger" aria-label="Warning" />}
            {card.heading}
          </h3>
          <p className="text-muted whitespace-pre-line text-sm leading-relaxed">{card.body}</p>
        </Card>
      ))}

      {!!lesson.terminology.length && (
        <section>
          <h2 className="mb-2 font-bold">Key terms</h2>
          <div className="flex flex-wrap gap-2">
            {lesson.terminology.map((t) => <Badge key={t} tone="muted">{t}</Badge>)}
          </div>
        </section>
      )}

      {steps && !learned && (
        <Button className="w-full" loading={saving} onClick={markLearned}>Mark lesson as learned</Button>
      )}

      {lesson.operational_boundary && (
        <p className="border-outline text-muted rounded-card border p-4 text-xs">{lesson.operational_boundary}</p>
      )}

      <nav className="flex justify-between gap-3">
        {lesson.previous_module ? (
          <Link href={moduleUrl(lesson.previous_module)} className={buttonClass("secondary")}>Module {lesson.previous_module}</Link>
        ) : <span />}
        {lesson.next_module && (
          <Link href={moduleUrl(lesson.next_module)} className={buttonClass("secondary")}>Module {lesson.next_module}</Link>
        )}
      </nav>
    </div>
  );
}