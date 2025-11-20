"use client";

import { useEffect, useState } from "react";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import type { Database } from "@/lib/database.types";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface ChartData {
  title: string;
  value: number;
}

export default function AnalyticsChart() {
  const supabase = createClientComponentClient<Database>();
  const [data, setData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true; // prevent state updates if unmounted

    const fetchChartData = async () => {
      setLoading(true);

      try {
        const { data: items, error } = await supabase
          .from("items")
          .select("title, data"); // fetch the "data" column

        if (error) throw error;

        if (isMounted && items) {
          // explicitly type the returned rows so TS knows the shape
          type ItemRow = { title: string; data: Record<string, unknown> | null };
          const rows = items as unknown as ItemRow[];

          // map items to numeric values safely
          const chartData = rows.map((item) => {
            const dataObj = item.data;
            const maybeValue =
              dataObj && typeof dataObj === "object" && "value" in dataObj
                ? (dataObj as { value?: unknown }).value
                : undefined;

            return {
              title: String(item.title ?? ""),
              value: typeof maybeValue === "number" ? maybeValue : 0,
            };
          });

          setData(chartData);
        }
      } catch (err) {
        console.error("Error fetching chart data:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchChartData();

    return () => {
      isMounted = false;
    };
  }, [supabase]);

  if (loading) return <p>Loading chart...</p>;
  if (data.length === 0) return <p>No data available.</p>;

   return (
    <div style={{ width: "100%", height: 300 }}>
      <h2>Analytics Chart</h2>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <Line type="monotone" dataKey="value" stroke="#8884d8" />
          <CartesianGrid stroke="#ccc" />
          <XAxis dataKey="title" />
          <YAxis />
          <Tooltip />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
