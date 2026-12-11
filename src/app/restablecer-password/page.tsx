"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { storeConfig } from "@/store.tsconfig";

function RestablecerPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");

    if (!token) {
      setMessage("El enlace de recuperación no es válido.");
      return;
    }

    if (password.length < 8) {
      setMessage("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          token,
          password,
        }),
      });

      const data = await response.json();

      setMessage(data.message);

    } catch {
      setMessage("Ha ocurrido un error. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#f5f1e9] px-6">
      <section className="w-full max-w-md bg-white p-8 md:p-12 shadow-sm">
        <div className="text-center mb-10">
          <h1 className="text-3xl tracking-[0.4em] font-serif text-black">
            {storeConfig.name}
          </h1>

          <p className="mt-4 text-sm tracking-wide text-gray-500">
            RESTABLECER CONTRASEÑA
          </p>
        </div>

        <h2 className="text-xl font-medium text-black mb-3">
          Crea una nueva contraseña
        </h2>

        <p className="text-sm text-gray-500 mb-8">
          Introduce tu nueva contraseña para recuperar el acceso a tu cuenta.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="password"
              className="block text-sm mb-2 text-gray-700"
            >
              Nueva contraseña
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={8}
              className="w-full border border-gray-300 px-4 py-3 outline-none focus:border-black"
              placeholder="Mínimo 8 caracteres"
            />
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-sm mb-2 text-gray-700"
            >
              Confirmar contraseña
            </label>

            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              minLength={8}
              className="w-full border border-gray-300 px-4 py-3 outline-none focus:border-black"
              placeholder="Repite tu contraseña"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black text-white py-4 text-sm tracking-widest hover:bg-gray-800 transition disabled:opacity-50"
          >
            {loading
              ? "PROCESANDO..."
              : "CAMBIAR CONTRASEÑA"}
          </button>
        </form>
{message && (
  <div className="mt-6 text-center">
    <p className="text-sm text-gray-600">
      {message}
    </p>

    {message.includes("correctamente") && (
      <a
        href="/login"
        className="inline-block mt-5 text-sm underline text-black hover:text-gray-600"
      >
        Volver a iniciar sesión
      </a>
    )}
  </div>
)}
      </section>
    </main>
  );
}

export default function RestablecerPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Cargando...</div>}>
      <RestablecerPasswordForm />
    </Suspense>
  );
}