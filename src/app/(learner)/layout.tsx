import LearnerShell from "@/features/auth/components/LearnerShell";

export default function LearnerLayout({ children }: { children: React.ReactNode }) {
  return <LearnerShell>{children}</LearnerShell>;
}