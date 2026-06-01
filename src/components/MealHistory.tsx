import type { Meal } from "@prisma/client";
import { Trash2 } from "lucide-react";
import { deleteMeal, updateMeal } from "@/app/actions";

type MealHistoryProps = {
  meals: Meal[];
};

export function MealHistory({ meals }: MealHistoryProps) {
  if (meals.length === 0) {
    return <p className="empty-state">Todavia no hay comidas registradas este mes.</p>;
  }

  return (
    <div className="meal-list">
      {meals.map((meal) => {
        const date = meal.eatenAt.toISOString().slice(0, 10);
        const time = meal.eatenAt.toTimeString().slice(0, 5);

        return (
          <article className="meal-item" key={meal.id}>
            <form action={updateMeal} className="meal-edit">
              <input type="hidden" name="id" value={meal.id} />
              <input name="name" defaultValue={meal.name} aria-label="Nombre comida" />
              <input name="calories" type="number" min="0" step="1" defaultValue={meal.calories} aria-label="Kcal" />
              <input name="carbs" type="number" min="0" step="0.1" defaultValue={meal.carbs} aria-label="Carbos" />
              <input name="protein" type="number" min="0" step="0.1" defaultValue={meal.protein} aria-label="Proteina" />
              <input name="fat" type="number" min="0" step="0.1" defaultValue={meal.fat} aria-label="Grasas" />
              <input name="date" type="date" defaultValue={date} aria-label="Fecha" />
              <input name="time" type="time" defaultValue={time} aria-label="Hora" />
              <button className="small-button" type="submit">Actualizar</button>
            </form>
            <form action={deleteMeal}>
              <input type="hidden" name="id" value={meal.id} />
              <button className="icon-button" type="submit" aria-label={`Eliminar ${meal.name}`}>
                <Trash2 size={18} />
              </button>
            </form>
          </article>
        );
      })}
    </div>
  );
}
