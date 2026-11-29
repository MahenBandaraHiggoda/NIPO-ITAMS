"use client";

import { useState } from "react";

const requests = [
  { id: 1, year: 2025, item: "Desktop PC", requested: 15, approved: 15 },
  { id: 2, year: 2025, item: "Laptop", requested: 6, approved: 4 },
  { id: 3, year: 2026, item: "Desktop PC", requested: 20, approved: 12 },
  { id: 4, year: 2026, item: "Laptop", requested: 10, approved: 10 },
  { id: 5, year: 2026, item: "Printer", requested: 5, approved: 0 },
];

export default function RolloverView() {
  const years = [...new Set(requests.map((r) => r.year))].sort();
  const [year, setYear] = useState(String(years[years.length - 1]));

  const rows = requests.filter((r) => r.year === Number(year));
  const nextYear = Number(year) + 1;
  const totalCarried = rows.reduce(
    (sum, r) => sum + (r.requested - r.approved),
    0
  );

  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-semibold">Rollover to next year</h2>
          <p className="text-sm text-gray-500">
            Items requested but not approved carry forward to {nextYear}.
          </p>
        </div>
        <select
          value={year}
          onChange={(e) => setYear(e.target.value)}
          className="rounded-md border p-2 text-sm"
        >
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>

      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-gray-500">No requests for this year.</p>
      ) : (
        <div className="mt-4 space-y-3">
          {rows.map((r) => {
            const carried = r.requested - r.approved;
            return (
              <div key={r.id} className="rounded-lg border p-4">
                <p className="font-medium">{r.item}</p>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                  <div className="rounded-md bg-gray-100 px-3 py-2 text-center">
                    <p className="text-xs text-gray-500">Requested</p>
                    <p className="text-lg font-semibold">{r.requested}</p>
                  </div>
                  <span className="text-lg text-gray-500">-</span>
                  <div className="rounded-md bg-gray-100 px-3 py-2 text-center">
                    <p className="text-xs text-gray-500">Approved</p>
                    <p className="text-lg font-semibold">{r.approved}</p>
                  </div>
                  <span className="text-lg text-gray-500">=</span>
                  <div
                    className={`rounded-md px-3 py-2 text-center ${
                      carried > 0
                        ? "bg-amber-100 text-amber-800"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    <p className="text-xs">Carried to {nextYear}</p>
                    <p className="text-lg font-semibold">{carried}</p>
                  </div>
                </div>

                <p className="mt-3 text-sm text-gray-600">
                  {carried > 0
                    ? `${r.requested} requested - ${r.approved} approved = ${carried} carried to ${nextYear}`
                    : "Fully approved, so nothing is carried forward."}
                </p>
              </div>
            );
          })}
        </div>
      )}

      <p className="mt-4 text-sm font-medium">
        Total carried to {nextYear}: {totalCarried}
      </p>
    </section>
  );
}