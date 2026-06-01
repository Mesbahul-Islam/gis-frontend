"use client";

import { Search } from "lucide-react";
import { useRef } from "react";

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function SearchBar({ value, onChange, placeholder = "Search..." }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="search-bar">
      <Search
        size={15}
        style={{
          position: "absolute",
          left: "0.5rem",
          color: "var(--muted)",
          pointerEvents: "none",
        }}
      />
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="search-input"
        style={{
          paddingLeft: "1.875rem",
          paddingRight: "0.625rem",
          paddingTop: "0.375rem",
          paddingBottom: "0.375rem",
          fontSize: "0.875rem",
        }}
      />
    </div>
  );
}
