"use client";

interface Props {
  page: number;
  pages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ page, pages, onPageChange }: Props) {
  if (pages <= 1) return null;

  const pageNumbers: number[] = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(pages, page + 2);

  for (let i = start; i <= end; i++) {
    pageNumbers.push(i);
  }

  const btnStyle = (active: boolean): React.CSSProperties => ({
    padding: "0.375rem 0.625rem",
    fontSize: "0.875rem",
    border: "1px solid var(--border)",
    background: active ? "var(--accent)" : "var(--surface)",
    color: active ? "white" : "var(--foreground)",
    cursor: active ? "default" : "pointer",
    minWidth: "2rem",
    textAlign: "center",
  });

  return (
    <div className="pagination">
      <button
        style={btnStyle(false)}
        disabled={page === 1}
        onClick={() => onPageChange(page - 1)}
      >
        ‹
      </button>
      {start > 1 && (
        <>
          <button style={btnStyle(false)} onClick={() => onPageChange(1)}>1</button>
          {start > 2 && <span style={{ padding: "0 0.25rem", color: "var(--muted)" }}>…</span>}
        </>
      )}
      {pageNumbers.map((n) => (
        <button key={n} style={btnStyle(n === page)} onClick={() => onPageChange(n)} disabled={n === page}>
          {n}
        </button>
      ))}
      {end < pages && (
        <>
          {end < pages - 1 && <span style={{ padding: "0 0.25rem", color: "var(--muted)" }}>…</span>}
          <button style={btnStyle(false)} onClick={() => onPageChange(pages)}>{pages}</button>
        </>
      )}
      <button
        style={btnStyle(false)}
        disabled={page === pages}
        onClick={() => onPageChange(page + 1)}
      >
        ›
      </button>
    </div>
  );
}
