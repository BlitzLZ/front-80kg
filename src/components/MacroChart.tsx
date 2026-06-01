"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MacroTotals } from "@/lib/nutrition";

type MacroChartProps = {
  consumed: MacroTotals;
  targets: Omit<MacroTotals, "calories">;
};

export function MacroChart({ consumed, targets }: MacroChartProps) {
  const data = [
    { name: "Proteina", Consumido: Math.round(consumed.protein), Objetivo: targets.protein },
    { name: "Carbos", Consumido: Math.round(consumed.carbs), Objetivo: targets.carbs },
    { name: "Grasas", Consumido: Math.round(consumed.fat), Objetivo: targets.fat },
  ];

  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(29, 41, 57, 0.12)" />
          <XAxis dataKey="name" tickLine={false} axisLine={false} />
          <YAxis tickLine={false} axisLine={false} />
          <Tooltip cursor={{ fill: "rgba(16, 185, 129, 0.08)" }} />
          <Bar dataKey="Objetivo" fill="#94a3b8" radius={[6, 6, 0, 0]} />
          <Bar dataKey="Consumido" fill="#10b981" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
