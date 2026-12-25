import Image from "next/image";
import { Card, PageHeader } from "@/shared/ui/";

// Temporary home page. Issue 3 replaces it with a redirect to the dashboard.
export default function Home() {
  return (
    <main className="mx-auto max-w-md px-5 py-16">
      <Image src="/aixx_logo.png" alt="AIXX Academy" width={140} height={46} className="mb-8 h-auto w-36" priority />
      <PageHeader title="AIXX Academy" subtitle="Project setup is complete." />
      <Card>Theme and shared UI are ready.</Card>
    </main>
  );
}