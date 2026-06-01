import type { Meal, Profile } from "@prisma/client";
import { Activity, Flame, Scale, Target } from "lucide-react";
import { Gauge } from "@/components/Gauge";
import { MacroChart } from "@/components/MacroChart";
import { MealForm } from "@/components/MealForm";
import { MealHistory } from "@/components/MealHistory";
import { ProfileForm } from "@/components/ProfileForm";
import { calculateDeficit, calculatePeriodTarget, type MacroTotals } from "@/lib/nutrition";

type DashboardProps = {
  profile: Profile | null;
  meals: Meal[];
  targetCalories: number;
  macroTargets: Omit<MacroTotals, "calories">;
  totals: {
    day: MacroTotals;
    week: MacroTotals;
    month: MacroTotals;
  };
  allTimeTotal: MacroTotals;
  totalTarget: number;
  today: string;
};

export function Dashboard({
  profile,
  meals,
  targetCalories,
  macroTargets,
  totals,
  allTimeTotal,
  totalTarget,
  today,
}: DashboardProps) {
  const currentDate = new Date(today);
  const dayTarget = calculatePeriodTarget(targetCalories, "day", currentDate) || 1;
  const weekTarget = calculatePeriodTarget(targetCalories, "week", currentDate) || 1;
  const monthTarget = calculatePeriodTarget(targetCalories, "month", currentDate) || 1;
  const deficits = {
    day: calculateDeficit(dayTarget, totals.day.calories),
    week: calculateDeficit(weekTarget, totals.week.calories),
    month: calculateDeficit(monthTarget, totals.month.calories),
    total: calculateDeficit(totalTarget, allTimeTotal.calories),
  };

  return (
    <main className="app-shell">
      <section className="hero-band">
        <div>
          <p className="eyebrow">Control personal</p>
          <h1>Kcal Diario</h1>
          <p className="hero-copy">
            Registra comidas, controla macros y compara tu consumo con tu objetivo real.
          </p>
        </div>
        <div className="hero-stats" aria-label="Resumen">
          <div>
            <Flame size={20} />
            <span>{Math.round(totals.day.calories)} kcal hoy</span>
          </div>
          <div>
            <Target size={20} />
            <span>{targetCalories ? `${targetCalories} kcal objetivo` : "Configura tu perfil"}</span>
          </div>
          <div>
            <Scale size={20} />
            <span>{profile ? `${profile.weightKg} kg` : "Sin metricas"}</span>
          </div>
        </div>
      </section>

      <section className="gauge-grid" aria-label="Progreso de calorias">
        <Gauge title="Semana" value={totals.week.calories} target={weekTarget} compact />
        <Gauge title="Hoy" value={totals.day.calories} target={dayTarget} primary />
        <Gauge title="Mes" value={totals.month.calories} target={monthTarget} compact />
      </section>

      <section className="summary-strip">
        <div>
          <span>Deficit hoy</span>
          <strong>{deficits.day} kcal</strong>
        </div>
        <div>
          <span>Deficit semana</span>
          <strong>{deficits.week} kcal</strong>
        </div>
        <div>
          <span>Deficit mes</span>
          <strong>{deficits.month} kcal</strong>
        </div>
        <div>
          <span>Deficit total</span>
          <strong>{deficits.total} kcal</strong>
        </div>
      </section>

      <section className="macro-strip">
        <div>
          <span>Proteina</span>
          <strong>{Math.round(totals.day.protein)}g / {macroTargets.protein}g</strong>
        </div>
        <div>
          <span>Carbos</span>
          <strong>{Math.round(totals.day.carbs)}g / {macroTargets.carbs}g</strong>
        </div>
        <div>
          <span>Grasas</span>
          <strong>{Math.round(totals.day.fat)}g / {macroTargets.fat}g</strong>
        </div>
      </section>

      <section className="content-grid">
        <div className="panel chart-panel">
          <div className="panel-title">
            <Activity size={20} />
            <h2>Macros de hoy</h2>
          </div>
          <MacroChart consumed={totals.day} targets={macroTargets} />
        </div>

        <div className="panel">
          <h2>Mis metricas</h2>
          <ProfileForm profile={profile} />
        </div>

        <div className="panel">
          <h2>Anadir comida</h2>
          <MealForm today={today} />
        </div>

        <div className="panel history-panel">
          <h2>Historial</h2>
          <MealHistory meals={meals} />
        </div>
      </section>
    </main>
  );
}
