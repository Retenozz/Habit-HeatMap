"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import { useEffect, useState } from "react";

import { supabase } from "@/lib/supabase";

import {
  format,
  subDays,
} from "date-fns";

type ChartData = {
  day: string;
  completed: number;
};

export default function AnalyticsPage() {
  const [data, setData] =
    useState<ChartData[]>([]);

  useEffect(() => {
    const loadAnalytics =
      async () => {
        const days = Array.from(
          { length: 7 },
          (_, i) => {
            const date = subDays(
              new Date(),
              6 - i
            );

            return {
              full: format(
                date,
                "yyyy-MM-dd"
              ),

              label: format(
                date,
                "EEE"
              ),
            };
          }
        );

        const { data: entries } =
          await supabase
            .from("habit_entries")
            .select(
              "completed_date"
            );

        const grouped =
          days.map((day) => {
            const count =
              entries?.filter(
                (entry) =>
                  entry.completed_date ===
                  day.full
              ).length || 0;

            return {
              day: day.label,
              completed: count,
            };
          });

        setData(grouped);
      };

    loadAnalytics();
  }, []);

  return (
    <main className="min-h-screen bg-black text-white p-6 md:p-10">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <div className="mb-10">
          <h1 className="text-5xl font-bold tracking-tight">
            Analytics
          </h1>

          <p className="mt-3 text-zinc-400">
            Track your consistency and productivity.
          </p>
        </div>

        {/* STATS */}
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
            <div className="text-sm text-zinc-500">
              Current Streak
            </div>

            <div className="mt-2 text-3xl font-bold">
              🔥 12
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
            <div className="text-sm text-zinc-500">
              Longest Streak
            </div>

            <div className="mt-2 text-3xl font-bold">
              28
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
            <div className="text-sm text-zinc-500">
              Active Days
            </div>

            <div className="mt-2 text-3xl font-bold">
              143
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
            <div className="text-sm text-zinc-500">
              Productivity Score
            </div>

            <div className="mt-2 text-3xl font-bold text-green-400">
              92%
            </div>
          </div>
        </div>

        {/* CHART */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <h2 className="mb-6 text-lg font-semibold">
            Weekly Activity
          </h2>

          <div className="overflow-x-auto">
            <BarChart
              width={900}
              height={320}
              data={data}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#27272a"
              />

              <XAxis
                dataKey="day"
                stroke="#71717a"
              />

              <YAxis
                stroke="#71717a"
              />

              <Tooltip
                contentStyle={{
                  background: "#18181b",
                  border:
                    "1px solid #27272a",
                  borderRadius: "12px",
                  color: "white",
                }}
              />

              <Bar
                dataKey="completed"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </div>
        </div>
      </div>
    </main>
  );
}