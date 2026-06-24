"use client";

import { useState, useRef, useEffect, useCallback } from "react";

export interface SelectOption {
  value: string | number;
  label: string;
}

interface Props {
  value: string | number | null;
  onChange: (value: string | number | null) => void;
  /** Pre-loaded options — client-side filtering */
  options?: SelectOption[];
  /** Async search — called with the current query, must return matching options */
  loadOptions?: (query: string) => Promise<SelectOption[]>;
  placeholder?: string;
  loading?: boolean;
  disabled?: boolean;
}

export default function SearchableSelect({
  value,
  onChange,
  options = [],
  loadOptions,
  placeholder = "Search…",
  loading: externalLoading,
  disabled,
}: Props) {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [asyncOptions, setAsyncOptions] = useState<SelectOption[]>([]);
  const [asyncLoading, setAsyncLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isAsync = !!loadOptions;
  const loading = externalLoading || asyncLoading;

  const allOptions = isAsync ? asyncOptions : options;
  const selectedLabel = value != null
    ? (allOptions.find((o) => String(o.value) === String(value))?.label ?? String(value))
    : "";

  const filtered = isAsync
    ? asyncOptions
    : (search ? options.filter((o) => o.label.toLowerCase().includes(search.toLowerCase())) : options).slice(0, 100);

  const runAsync = useCallback(async (q: string) => {
    if (!loadOptions) return;
    setAsyncLoading(true);
    try {
      const results = await loadOptions(q);
      setAsyncOptions(results);
    } finally {
      setAsyncLoading(false);
    }
  }, [loadOptions]);

  function handleSearchChange(val: string) {
    setSearch(val);
    setOpen(true);
    if (isAsync) {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => runAsync(val), 300);
    }
  }

  function handleFocus() {
    setOpen(true);
    if (isAsync && asyncOptions.length === 0) {
      runAsync(search);
    }
  }

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleSelect(opt: SelectOption) {
    onChange(opt.value);
    setSearch("");
    setOpen(false);
  }

  function handleClear(e: React.MouseEvent) {
    e.stopPropagation();
    onChange(null);
    setSearch("");
    if (isAsync) setAsyncOptions([]);
  }

  const displayValue = open ? search : (selectedLabel || search);

  return (
    <div ref={containerRef} style={{ position: "relative" }}>
      <div style={{ position: "relative" }}>
        <input
          type="text"
          value={displayValue}
          onChange={(e) => handleSearchChange(e.target.value)}
          onFocus={handleFocus}
          placeholder={externalLoading ? "Loading…" : placeholder}
          disabled={(disabled || externalLoading) ? true : undefined}
          suppressHydrationWarning={true}
          style={{ width: "100%", paddingRight: value != null ? "2rem" : undefined }}
        />
        {value != null && !disabled && (
          <button
            type="button"
            onClick={handleClear}
            style={{
              position: "absolute",
              right: "0.375rem",
              top: "50%",
              transform: "translateY(-50%)",
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "var(--muted)",
              fontSize: "1.1rem",
              lineHeight: 1,
              padding: "0.125rem 0.25rem",
            }}
          >
            ×
          </button>
        )}
      </div>

      {open && (
        <div style={{
          position: "absolute",
          top: "100%",
          left: 0,
          right: 0,
          zIndex: 50,
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderTop: "none",
          maxHeight: "220px",
          overflowY: "auto",
          boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        }}>
          {loading ? (
            <div style={{ padding: "0.5rem 0.75rem", fontSize: "0.8125rem", color: "var(--muted)" }}>
              Searching…
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: "0.5rem 0.75rem", fontSize: "0.8125rem", color: "var(--muted)" }}>
              {isAsync && !search ? "Type to search…" : "No results"}
            </div>
          ) : (
            filtered.map((opt) => {
              const isSelected = String(opt.value) === String(value ?? "");
              return (
                <div
                  key={opt.value}
                  onMouseDown={() => handleSelect(opt)}
                  style={{
                    padding: "0.4375rem 0.75rem",
                    fontSize: "0.8125rem",
                    cursor: "pointer",
                    background: isSelected ? "var(--accent)" : "transparent",
                    color: isSelected ? "white" : "var(--foreground)",
                  }}
                  onMouseEnter={(e) => { if (!isSelected) (e.currentTarget as HTMLDivElement).style.background = "var(--background)"; }}
                  onMouseLeave={(e) => { if (!isSelected) (e.currentTarget as HTMLDivElement).style.background = "transparent"; }}
                >
                  {opt.label}
                </div>
              );
            })
          )}
          {!isAsync && options.length > 100 && filtered.length === 100 && (
            <div style={{ padding: "0.375rem 0.75rem", fontSize: "0.75rem", color: "var(--muted)", borderTop: "1px solid var(--border)" }}>
              Type to narrow results ({options.length} total)
            </div>
          )}
        </div>
      )}
    </div>
  );
}
