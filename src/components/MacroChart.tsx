"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DietMacroTargets, MacroTotals } from "@/lib/nutrition";

type MacroChartProps = {
  consumed: MacroTotals;
  targets: DietMacroTargets;
};

export function MacroChart({ consumed, targets }: MacroChartProps) {
  const data = [
    { name: "Carbos", Consumido: Math.round(consumed.carbs), Limite: targets.carbs },
    { name: "Proteina", Consumido: Math.round(consumed.protein), Limite: targets.protein },
    { name: "Grasas", Consumido: Math.round(consumed.fat), Limite: targets.fat },
  ];
  const title = targets.mode === "keto" ? "Control keto: carbos bajos + deficit" : "Macros objetivo vs consumido";

  return (
    <div className="chart-wrap">
      <p className="chart-note">{title}</p>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(29, 41, 57, 0.12)" />
          <XAxis dataKey="name" tickLine={false} axisLine={false} />
          <YAxis tickLine={false} axisLine={false} />
          <Tooltip cursor={{ fill: "rgba(16, 185, 129, 0.08)" }} />
          <Bar dataKey="Limite" fill="#94a3b8" radius={[6, 6, 0, 0]} />
          <Bar dataKey="Consumido" fill="#10b981" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
