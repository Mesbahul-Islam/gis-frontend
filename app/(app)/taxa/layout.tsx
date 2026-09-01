"use client";
import { useAuthGuard } from "@/hooks/useAuthGuard";

export default function TaxaLayout({ children }: { children: React.ReactNode }) {
  useAuthGuard();
  return <>{children}</>;
}
