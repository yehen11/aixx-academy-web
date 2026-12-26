import type { Metadata } from "next";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./globals.css";
import { LearnerAuthProvider } from "@/features/auth/context";

export const metadata: Metadata = {
  title: "AIXX Academy",
  description: "Learn, practise and get certified with AIXX Academy.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <LearnerAuthProvider>{children}</LearnerAuthProvider>
        <ToastContainer theme="dark" position="top-center" />
      </body>
    </html>
  );
}