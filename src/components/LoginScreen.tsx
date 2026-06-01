import { LockKeyhole } from "lucide-react";
import { login } from "@/app/actions";

type LoginScreenProps = {
  invalid?: boolean;
};

export function LoginScreen({ invalid = false }: LoginScreenProps) {
  return (
    <main className="login-shell">
      <section className="login-panel">
        <div className="login-mark">
          <LockKeyhole size={28} />
        </div>
        <p className="eyebrow">Acceso privado</p>
        <h1>Kcal Diario</h1>
        <p className="hero-copy">Entra una vez en este navegador y el dispositivo quedara recordado.</p>
        <form action={login} className="login-form">
          <label>
            Usuario
            <input name="username" type="text" defaultValue="admin" autoComplete="username" required />
          </label>
          <label>
            Password
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          {invalid ? <p className="login-error">Usuario o password incorrectos.</p> : null}
          <button className="button" type="submit">Entrar y recordar dispositivo</button>
        </form>
      </section>
    </main>
  );
}
