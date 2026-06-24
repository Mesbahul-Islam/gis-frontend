"use client";

export default function PlaceholderReportForm({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-500">
        This report module is currently under construction.
      </p>
    </div>
  );
}
