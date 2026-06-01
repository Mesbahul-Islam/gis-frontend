"use client";

import { AlertCircle } from "lucide-react";

interface Props {
  message: string;
}

export default function ErrorMessage({ message }: Props) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.5rem",
        padding: "0.75rem 1rem",
        backgroundColor: "#fef2f2",
        border: "1px solid #fecaca",
        color: "var(--destructive)",
        fontSize: "0.875rem",
      }}
    >
      <AlertCircle size={16} />
      <span>{message}</span>
    </div>
  );
}
