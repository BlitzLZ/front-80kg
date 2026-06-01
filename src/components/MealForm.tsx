import { Plus } from "lucide-react";
import { createMeal } from "@/app/actions";

type MealFormProps = {
  today: string;
};

export function MealForm({ today }: MealFormProps) {
  const date = new Date(today);
  const dateValue = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
  const timeValue = date.toTimeString().slice(0, 5);

  return (
    <form action={createMeal} className="form-grid">
      <label className="wide">
        Nombre
        <input name="name" type="text" placeholder="Arroz con pollo" minLength={2} required />
      </label>
      <label>
        Kcal
        <input name="calories" type="text" inputMode="decimal" pattern="[0-9]+([,.][0-9]+)?" required />
      </label>
      <label>
        Carbos g
        <input name="carbs" type="text" inputMode="decimal" pattern="[0-9]+([,.][0-9]+)?" required />
      </label>
      <label>
        Proteina g
        <input name="protein" type="text" inputMode="decimal" pattern="[0-9]+([,.][0-9]+)?" required />
      </label>
      <label>
        Grasas g
        <input name="fat" type="text" inputMode="decimal" pattern="[0-9]+([,.][0-9]+)?" required />
      </label>
      <label>
        Fecha
        <input name="date" type="date" defaultValue={dateValue} required />
      </label>
      <label>
        Hora
        <input name="time" type="time" defaultValue={timeValue} required />
      </label>
      <button className="button wide" type="submit">
        <Plus size={18} />
        Guardar comida
      </button>
    </form>
  );
}
