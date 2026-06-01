import type { Meal, Profile } from "@prisma/client";
import { Activity, Flame, Scale, Target, Zap } from "lucide-react";
import { logout } from "@/app/actions";
import { Gauge } from "@/components/Gauge";
import { MacroChart } from "@/components/MacroChart";
import { MealForm } from "@/components/MealForm";
import { MealHistory } from "@/components/MealHistory";
import { ProfileForm } from "@/components/ProfileForm";
import { calculateDeficit, calculatePeriodTarget, type DietMacroTargets, type MacroTotals } from "@/lib/nutrition";

type DashboardProps = {
  profile: Profile | null;
  meals: Meal[];
  targetCalories: number;
  macroTargets: DietMacroTargets;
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
  const macroRows = [
    { label: "Carbos", value: totals.day.carbs, target: macroTargets.carbs, unit: "g" },
    { label: "Proteina", value: totals.day.protein, target: macroTargets.protein, unit: "g" },
    { label: "Grasas", value: totals.day.fat, target: macroTargets.fat, unit: "g" },
  ];
  const fatEnergyEstimate = Math.max(0, deficits.day);
  const bodyFatBurnedGrams = Math.round(fatEnergyEstimate / 7.7);
  const isKeto = macroTargets.mode === "keto";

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
          <div>
            <Zap size={20} />
            <span>{isKeto ? "Modo cetosis" : "Modo normal"}</span>
          </div>
          <form action={logout}>
            <button className="logout-button" type="submit">Salir</button>
          </form>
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
        {macroRows.map((row) => {
          const delta = Math.round(row.value - row.target);
          const deltaLabel = delta > 0 ? `+${delta}` : `${delta}`;

          return (
            <div key={row.label}>
              <span>{row.label}</span>
              <strong>{Math.round(row.value)}{row.unit} / {row.target}{row.unit}</strong>
              <small className={delta > 0 ? "over-target" : "under-target"}>{deltaLabel}{row.unit}</small>
            </div>
          );
        })}
      </section>

      <section className="content-grid">
        <div className="panel chart-panel">
          <div className="panel-title">
            <Activity size={20} />
            <h2>{isKeto ? "Cetosis y deficit" : "Macros de hoy"}</h2>
          </div>
          {isKeto ? (
            <div className="keto-insight">
              <span>Carbos maximos: {macroTargets.carbLimit}g</span>
              <span>Proteina por masa magra: {macroTargets.protein}g</span>
              <span>Energia estimada desde deficit: {fatEnergyEstimate} kcal</span>
              <strong>Equivale aprox. a {bodyFatBurnedGrams}g de grasa corporal</strong>
            </div>
          ) : null}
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
