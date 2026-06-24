"use client";

import { Search, Loader2 } from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";

interface Props {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  fetchSuggestions: (query: string) => Promise<string[]>;
  debounceMs?: number;
}

export default function AutocompleteSearch({
  value,
  onChange,
  placeholder = "Search...",
  fetchSuggestions,
  debounceMs = 300,
}: Props) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchResults = useCallback(
    async (query: string) => {
      if (!query.trim()) {
        setSuggestions([]);
        setIsOpen(false);
        return;
      }
      setIsLoading(true);
      try {
        const results = await fetchSuggestions(query);
        setSuggestions(results);
        setIsOpen(results.length > 0);
        setHighlightIndex(-1);
      } catch {
        setSuggestions([]);
        setIsOpen(false);
      } finally {
        setIsLoading(false);
      }
    },
    [fetchSuggestions]
  );

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchResults(value);
    }, debounceMs);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [value, debounceMs, fetchResults]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (suggestion: string) => {
    onChange(suggestion);
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIndex((prev) => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter" && highlightIndex >= 0 && isOpen) {
      e.preventDefault();
      handleSelect(suggestions[highlightIndex]);
    }
  };

  const highlightMatch = (text: string, query: string) => {
    if (!query.trim()) return text;
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return text;
    return (
      <>
        {text.slice(0, idx)}
        <strong style={{ color: "var(--accent)" }}>{text.slice(idx, idx + query.length)}</strong>
        {text.slice(idx + query.length)}
      </>
    );
  };

  return (
    <div ref={containerRef} style={{ position: "relative" }}>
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
        {isLoading && (
          <Loader2
            size={14}
            style={{
              position: "absolute",
              right: "0.5rem",
              color: "var(--muted)",
              animation: "spin 1s linear infinite",
            }}
          />
        )}
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => suggestions.length > 0 && setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="search-input"
          style={{
            paddingLeft: "1.875rem",
            paddingRight: isLoading ? "1.875rem" : "0.625rem",
            paddingTop: "0.375rem",
            paddingBottom: "0.375rem",
            fontSize: "0.875rem",
          }}
        />
      </div>

      {isOpen && suggestions.length > 0 && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            zIndex: 50,
            marginTop: "2px",
            backgroundColor: "var(--surface, #fff)",
            border: "1px solid var(--border)",
            borderRadius: "0.375rem",
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            maxHeight: "200px",
            overflowY: "auto",
          }}
        >
          {suggestions.map((suggestion, i) => (
            <div
              key={suggestion + i}
              onMouseDown={(e) => {
                e.preventDefault();
                handleSelect(suggestion);
              }}
              onMouseEnter={() => setHighlightIndex(i)}
              style={{
                padding: "0.5rem 0.75rem",
                fontSize: "0.8125rem",
                cursor: "pointer",
                backgroundColor: i === highlightIndex ? "var(--accent)" : "transparent",
                color: i === highlightIndex ? "#fff" : "var(--foreground)",
                transition: "background-color 0.1s",
                borderBottom: i < suggestions.length - 1 ? "1px solid var(--border)" : "none",
              }}
            >
              {i === highlightIndex ? suggestion : highlightMatch(suggestion, value)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
