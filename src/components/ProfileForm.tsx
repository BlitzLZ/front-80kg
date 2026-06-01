import type { Profile } from "@prisma/client";
import { saveProfile } from "@/app/actions";

type ProfileFormProps = {
  profile: Profile | null;
};

export function ProfileForm({ profile }: ProfileFormProps) {
  return (
    <form action={saveProfile} className="form-grid">
      <label>
        Altura cm
        <input name="heightCm" type="text" inputMode="decimal" pattern="[0-9]+([,.][0-9]+)?" defaultValue={profile?.heightCm ?? 180} />
      </label>
      <label>
        Peso kg
        <input name="weightKg" type="text" inputMode="decimal" pattern="[0-9]+([,.][0-9]+)?" defaultValue={profile?.weightKg ?? 80} />
      </label>
      <label>
        Edad
        <input name="age" type="number" min="13" max="100" defaultValue={profile?.age ?? 30} />
      </label>
      <label>
        Sexo
        <select name="sex" defaultValue={profile?.sex ?? "male"}>
          <option value="male">Hombre</option>
          <option value="female">Mujer</option>
        </select>
      </label>
      <label className="wide">
        Actividad
        <select name="activityLevel" defaultValue={profile?.activityLevel ?? "moderate"}>
          <option value="sedentary">Sedentario</option>
          <option value="light">Ligero</option>
          <option value="moderate">Moderado</option>
          <option value="active">Activo</option>
          <option value="very_active">Muy activo</option>
        </select>
      </label>
      <label className="wide">
        Modo dieta
        <select name="dietMode" defaultValue={profile?.dietMode ?? "normal"}>
          <option value="normal">Normal</option>
          <option value="keto">Sin carbos / cetosis</option>
        </select>
      </label>
      <label className="wide">
        Grasa corporal %
        <input name="bodyFatPercent" type="text" inputMode="decimal" pattern="[0-9]+([,.][0-9]+)?" defaultValue={profile?.bodyFatPercent ?? 30} />
      </label>
      <button className="button wide" type="submit">Guardar metricas</button>
    </form>
  );
}
