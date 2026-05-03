"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function HrChart({ data }: { data: { name: string; hr: number }[] }) {
  return (
    <div className="card p-5">
      <h3 className="font-semibold mb-4">Frecuencia cardíaca promedio (últimos 30 días)</h3>
      <div className="h-64">
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
            <CartesianGrid stroke="#252A33" vertical={false} />
            <XAxis dataKey="name" stroke="#8A93A6" fontSize={11} />
            <YAxis stroke="#8A93A6" fontSize={11} domain={[100, 200]} />
            <Tooltip
              contentStyle={{ background: "#161A21", border: "1px solid #252A33", borderRadius: 8, fontSize: 12 }}
              formatter={(v: number) => [`${v} bpm`, "HR promedio"]}
            />
            <Bar dataKey="hr" fill="#FC4C02" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
