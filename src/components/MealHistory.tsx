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
        const date = [
          meal.eatenAt.getFullYear(),
          String(meal.eatenAt.getMonth() + 1).padStart(2, "0"),
          String(meal.eatenAt.getDate()).padStart(2, "0"),
        ].join("-");
        const time = meal.eatenAt.toTimeString().slice(0, 5);
        const deleteFormId = `delete-meal-${meal.id}`;

        return (
          <article className="meal-item" key={meal.id}>
            <form action={updateMeal} className="meal-edit">
              <input type="hidden" name="id" value={meal.id} />
              <input name="name" defaultValue={meal.name} aria-label="Nombre comida" required />
              <input name="calories" type="text" inputMode="decimal" pattern="[0-9]+([,.][0-9]+)?" defaultValue={meal.calories} aria-label="Kcal" required />
              <input name="carbs" type="text" inputMode="decimal" pattern="[0-9]+([,.][0-9]+)?" defaultValue={meal.carbs} aria-label="Carbos" required />
              <input name="protein" type="text" inputMode="decimal" pattern="[0-9]+([,.][0-9]+)?" defaultValue={meal.protein} aria-label="Proteina" required />
              <input name="fat" type="text" inputMode="decimal" pattern="[0-9]+([,.][0-9]+)?" defaultValue={meal.fat} aria-label="Grasas" required />
              <input className="date-field" name="date" type="date" defaultValue={date} aria-label="Fecha" required />
              <input className="time-field" name="time" type="time" defaultValue={time} aria-label="Hora" required />
              <button className="small-button" type="submit">Actualizar</button>
              <button className="icon-button" type="submit" form={deleteFormId} aria-label={`Eliminar ${meal.name}`}>
                <Trash2 size={18} />
              </button>
            </form>
            <form action={deleteMeal} id={deleteFormId} className="delete-form">
              <input type="hidden" name="id" value={meal.id} />
            </form>
          </article>
        );
      })}
    </div>
  );
}
