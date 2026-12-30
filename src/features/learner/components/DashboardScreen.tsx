"use client";

import Link from "next/link";
import { Bell, BookOpen } from "lucide-react";
import { useLearnerAuth } from "@/features/auth/context";
import type { Course } from "@/features/courses/types";
import { useApi } from "@/shared/api/useApi";
import { Badge, Card, EmptyState, ErrorState, Loading } from "@/shared/ui";

// Hardcoded, same as the mobile app, until there is a news API.
const NEWS = [
  { tag: "Breaking", title: "OpenAI Announces New Enterprise Integration Models", summary: "The latest release promises a 40% reduction in latency for enterprise-scale API calls." },
  { tag: "Trending", title: "Optimizing LLMs for Edge Devices: A New Approach", summary: "Researchers have discovered a breakthrough method for running large models on mobile hardware." },
  { tag: "Update", title: "AIXX Platform v2.4 Release Notes Available", summary: "Explore the new features including advanced skill assessments and improved dashboard metrics." },
];

export default function DashboardScreen() {
  const { learner } = useLearnerAuth();
  const { data, error, loading, reload } = useApi<{ data: Course[] }>("/courses");

  return (
    <>
      <header className="mb-6 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Welcome back, {learner?.full_name.split(" ")[0]}.</h1>
          <p className="text-muted text-sm">Your AI learning cockpit is ready.</p>
        </div>
        <Link href="/notifications" aria-label="Notifications" className="border-outline text-muted hover:text-ink rounded-full border p-2">
          <Bell size={18} />
        </Link>
      </header>

      <h2 className="mb-3 font-bold">AI Hot News</h2>
      <div className="mb-8 flex snap-x gap-3 overflow-x-auto pb-2">
        {NEWS.map((n) => (
          <Card key={n.title} className="w-64 shrink-0 snap-start">
            <Badge>{n.tag}</Badge>
            <p className="mt-2 text-sm font-semibold">{n.title}</p>
            <p className="text-muted mt-1 text-xs">{n.summary}</p>
          </Card>
        ))}
      </div>

      <h2 className="mb-3 font-bold">Course Modules</h2>
      {loading ? <Loading /> : error ? <ErrorState message={error} onRetry={reload} /> : !data?.data.length ? (
        <EmptyState message="No courses available yet." />
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {/* The cards become links when the course page is built (next issue). */}
                    {data.data.map((c) => (
            <Link key={c.id} href={`/courses/${c.slug}`}>
              <Card className="hover:border-action h-full transition">
                <BookOpen className="text-success mb-3" />
                <p className="text-sm font-semibold">{c.title}</p>
                <p className="text-muted mt-2 text-xs">{c.modules_count} modules</p>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}