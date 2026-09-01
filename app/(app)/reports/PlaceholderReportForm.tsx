"use client";

export default function PlaceholderReportForm({ title }: { title: string }) {
  return (
    <div className="card flex flex-col items-center justify-center p-12 text-center min-h-[400px]">
      <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-500">
        This report module is currently under construction.
      </p>
    </div>
  );
}
