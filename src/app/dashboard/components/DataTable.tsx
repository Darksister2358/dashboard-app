"use client";

import { useEffect, useState } from "react";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import type { Database } from "@/lib/database.types"; // replace with your DB types


interface Item {
  id: string;
  name: string;
  value: number;
}

export default function DataTable() {
  const supabase = createClientComponentClient<Database>();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchItems = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase.from("items").select("*");
        if (error) throw error;

        if (isMounted) setItems(data || []);
      } catch (err) {
        console.error("Error fetching items:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchItems();

    return () => {
      isMounted = false;
    };
  }, [supabase]);

  if (loading) return <p>Loading items...</p>;
  if (items.length === 0) return <p>No items available.</p>;

  return (
    <div>
      <h2>Data Table</h2>
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Value</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>{item.id}</td>
              <td>{item.name}</td>
              <td>{item.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
