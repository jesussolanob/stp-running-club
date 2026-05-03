"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function WeeklyVolume({ data }: { data: { week: string; minutes: number; km: number }[] }) {
  return (
    <div className="card p-5">
      <h3 className="font-semibold mb-4">Volumen semanal (minutos)</h3>
      <div className="h-64">
        <ResponsiveContainer>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="vol" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FC4C02" stopOpacity={0.6} />
                <stop offset="100%" stopColor="#FC4C02" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#252A33" vertical={false} />
            <XAxis dataKey="week" stroke="#8A93A6" fontSize={11} />
            <YAxis stroke="#8A93A6" fontSize={11} />
            <Tooltip
              contentStyle={{ background: "#161A21", border: "1px solid #252A33", borderRadius: 8, fontSize: 12 }}
              formatter={(v: number, name: string) =>
                name === "minutes" ? [`${v} min`, "Minutos"] : [`${v} km`, "Distancia"]
              }
            />
            <Area type="monotone" dataKey="minutes" stroke="#FC4C02" fill="url(#vol)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
