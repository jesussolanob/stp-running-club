"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function HrChart({ data }: { data: { name: string; hr: number }[] }) {
  return (
    <div className="surface-paper p-5 md:p-6">
      <span className="kicker">Heart rate · 30 días</span>
      <h3 className="display-h3 mt-2 mb-5">FC promedio</h3>
      <div className="h-56 md:h-64">
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: 0 }}>
            <CartesianGrid stroke="#11111120" vertical={false} />
            <XAxis
              dataKey="name"
              stroke="#6B6862"
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: "#11111118" }}
              fontFamily="JetBrains Mono"
            />
            <YAxis
              stroke="#6B6862"
              fontSize={10}
              domain={[100, 200]}
              tickLine={false}
              axisLine={false}
              fontFamily="JetBrains Mono"
            />
            <Tooltip
              cursor={{ fill: "#11111108" }}
              contentStyle={{
                background: "#F0EBE1",
                border: "1px solid #11111125",
                borderRadius: 0,
                fontSize: 11,
                fontFamily: "JetBrains Mono"
              }}
              formatter={(v: number) => [`${v} bpm`, "HR"]}
            />
            <Bar dataKey="hr" fill="#111111" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
