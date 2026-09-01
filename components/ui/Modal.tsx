"use client";

import { X } from "lucide-react";

interface Props {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}

export default function Modal({ title, onClose, children, maxWidth = "600px" }: Props) {
  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: "fixed", inset: 0,
          backgroundColor: "rgba(0,0,0,0.4)",
          zIndex: 50,
        }}
      />
      <div
        style={{
          position: "fixed",
          top: "50%", left: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 51,
          backgroundColor: "var(--surface)",
          border: "1px solid var(--border)",
          width: `min(${maxWidth}, 90vw)`,
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          borderRadius: "0.5rem",
        }}
      >
        <div style={{ padding: "1.5rem", paddingBottom: "1.25rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexShrink: 0 }}>
          <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: 700 }}>{title}</h3>
          <button className="btn-icon" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: "0 1.5rem", overflowY: "auto", flex: 1 }}>
          {children}
        </div>

        <div style={{ padding: "1.5rem", paddingTop: "1.25rem", display: "flex", justifyContent: "flex-end", flexShrink: 0 }}>
          <button className="btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </>
  );
}
