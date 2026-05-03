"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function WeeklyVolume({
  data
}: {
  data: { week: string; minutes: number; km: number }[];
}) {
  return (
    <div className="surface-paper p-5 md:p-6">
      <span className="kicker">Volume · 8 semanas</span>
      <h3 className="display-h3 mt-2 mb-5">Volumen semanal</h3>
      <div className="h-56 md:h-64">
        <ResponsiveContainer>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="vol" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#111111" stopOpacity={0.5} />
                <stop offset="100%" stopColor="#111111" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#11111120" vertical={false} />
            <XAxis
              dataKey="week"
              stroke="#6B6862"
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: "#11111118" }}
              fontFamily="JetBrains Mono"
            />
            <YAxis
              stroke="#6B6862"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              fontFamily="JetBrains Mono"
            />
            <Tooltip
              cursor={{ stroke: "#B8362A", strokeWidth: 1 }}
              contentStyle={{
                background: "#F0EBE1",
                border: "1px solid #11111125",
                borderRadius: 0,
                fontSize: 11,
                fontFamily: "JetBrains Mono"
              }}
              formatter={(v: number, name: string) =>
                name === "minutes" ? [`${v} min`, "Minutos"] : [`${v} km`, "Distancia"]
              }
            />
            <Area type="monotone" dataKey="minutes" stroke="#111111" strokeWidth={1.5} fill="url(#vol)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
