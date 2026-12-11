"use client";

import { useState } from "react";
import Link from "next/link";
import { storeConfig } from "@/store.tsconfig";

export default function RecuperarPasswordPage() {
  const [email, setEmail] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [cargando, setCargando] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMensaje("");
    setCargando(true);

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      setMensaje(data.message);
    } catch {
      setMensaje("Ha ocurrido un error. Inténtalo de nuevo.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F4F0E8] flex flex-col items-center justify-center px-6">
      <Link
        href="/login"
        className="absolute top-8 left-8 text-sm text-[#171717] hover:underline"
      >
        ← Volver
      </Link>

      <div className="w-full max-w-md">
        <h1 className="text-center text-4xl tracking-[0.25em] text-[#171717] font-serif mb-4">
          {storeConfig.name}
        </h1>

        <div className="text-center mb-10">
          <h2 className="text-xl text-[#171717] font-serif mb-3">
            ¿Has olvidado tu contraseña?
          </h2>

          <p className="text-sm text-[#777] leading-6">
            Introduce tu correo electrónico y te enviaremos
            instrucciones para recuperar el acceso a tu cuenta.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="email"
              className="block text-sm text-[#171717] mb-2"
            >
              Correo electrónico
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              required
              className="w-full bg-transparent border border-[#D5C7B5] px-4 py-3 text-sm outline-none focus:border-[#171717]"
            />
          </div>

          <button
            type="submit"
            disabled={cargando}
            className="w-full bg-[#171717] text-white py-3 text-sm tracking-widest hover:bg-[#333] transition disabled:opacity-50"
          >
            {cargando ? "ENVIANDO..." : "ENVIAR INSTRUCCIONES"}
          </button>

          {mensaje && (
            <p className="text-sm text-center text-[#777]">
              {mensaje}
            </p>
          )}
        </form>

        <div className="text-center mt-8">
          <Link
            href="/login"
            className="text-sm text-[#A99A88] hover:underline"
          >
            Volver a iniciar sesión
          </Link>
        </div>
      </div>
    </main>
  );
}