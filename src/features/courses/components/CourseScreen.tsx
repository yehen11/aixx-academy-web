"use client";

import { useParams } from "next/navigation";
import { CheckCircle2, ChevronRight } from "lucide-react";
import type { CourseContents, Curriculum } from "@/features/courses/types";
import { useApi } from "@/shared/api/useApi";
import { Badge, Card, buttonClass, EmptyState, ErrorState, Loading, PageHeader, ProgressBar } from "@/shared/ui";
import Link from "next/link";

/** Structured courses have a curriculum; all others fall back to module contents, as on mobile. */
export default function CourseScreen() {
  const { slug } = useParams<{ slug: string }>();
  const { data, loading } = useApi<{ data: Curriculum }>(`/courses/${slug}/curriculum`);

  if (loading) return <Loading />;
  if (data?.data) return <Structured slug={slug} curriculum={data.data} />;
  return <Contents slug={slug} />;
}

// Not clickable yet: lessons and quizzes are later tasks.
// Only structured courses pass an href; quizzes for the other courses are a later task.
function ModuleRow({ index, title, note, done, href }: { index: number; title: string; note?: string; done: boolean; href?: string }) {
  const row = (
    <Card className={`flex items-center gap-3 p-4 ${href ? "hover:border-action transition" : ""}`}>
      <span className="bg-action/10 text-action flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold">
        {done ? <CheckCircle2 size={18} className="text-success" aria-label="Completed" /> : index}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{title}</p>
        {note && <p className="text-muted text-xs">{note}</p>}
      </div>
      {href && <ChevronRight size={18} className="text-muted" />}
    </Card>
  );
  return href ? <Link href={href} className="block">{row}</Link> : row;
}

function Structured({ slug, curriculum: c }: { slug: string; curriculum: Curriculum }) {
  const passed = c.modules.filter((m) => m.passed).length;

  return (
    <div className="space-y-5">
      <PageHeader title={c.course.name} back="/dashboard" subtitle={[c.pathway?.level_name, c.course.duration].filter(Boolean).join(" · ")} />

      <div>
        <ProgressBar value={c.modules.length ? (passed / c.modules.length) * 100 : 0} />
        <p className="text-muted mt-2 text-xs">{passed} of {c.modules.length} modules passed</p>
      </div>

      {c.boundary_statement && (
        <Card>
          <h2 className="mb-1 text-sm font-bold">Training boundary</h2>
          <p className="text-muted text-sm">{c.boundary_statement}</p>
        </Card>
      )}


            {c.acknowledgement.required &&
        (c.acknowledgement.acknowledged ? (
          <Badge tone="success">Training boundary acknowledged</Badge>
        ) : (
          <Card className="border-action/40">
            <p className="text-sm">Please read and acknowledge the training boundary.</p>
            <Link href={`/courses/${slug}/acknowledge`} className={buttonClass("primary", "mt-3")}>Review and acknowledge</Link>
          </Card>
        ))}


      {!!c.outcomes?.length && (
        <section>
          <h2 className="mb-2 font-bold">What you will learn</h2>
          <ul className="text-muted list-disc space-y-1 pl-5 text-sm">
            {c.outcomes.map((o) => <li key={o}>{o}</li>)}
          </ul>
        </section>
      )}

      {!!c.competency_areas?.length && (
        <section>
          <h2 className="mb-2 font-bold">Competency areas</h2>
          <div className="flex flex-wrap gap-2">
            {c.competency_areas.map((a) => <Badge key={a.area} tone="muted">{a.area}</Badge>)}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="font-bold">Modules</h2>
        {!c.modules.length && <EmptyState message="No modules available." />}
        {c.modules.map((m) => (
          <ModuleRow
            key={m.module_index}
            href={`/courses/${slug}/modules/${m.module_index}/lesson`}
            index={m.module_index}
            title={m.title}
            done={!!m.passed}
            note={[m.competency_area, m.study_time, m.best_score != null ? `Best ${Math.round(m.best_score)}%` : null].filter(Boolean).join(" · ")}
          />
        ))}
      </section>
    </div>
  );
}

function Contents({ slug }: { slug: string }) {
  const { data, error, loading, reload } = useApi<CourseContents>(`/courses/${slug}/contents`);

  if (loading) return <Loading />;
  if (error || !data) return <ErrorState message={error ?? "Could not load the course."} onRetry={reload} />;
  const { course, modules } = data;

  return (
    <div className="space-y-3">
      <PageHeader title={course.name} back="/dashboard" subtitle={course.progress_counter} />
      <ProgressBar value={course.progress_percentage} />
      {!modules.length && <EmptyState message="No modules available." />}
      {modules.map((m) => (
        <ModuleRow key={m.id} index={m.module_index} title={m.title} done={m.is_completed} note={`${m.questions_count} questions`} />
      ))}
    </div>
  );
}