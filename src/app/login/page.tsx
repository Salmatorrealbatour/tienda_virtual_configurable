"use client";

import { useState } from "react";
import Header from "../components/Header";
import { storeConfig } from "@/store.tsconfig";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.ok) {
        if (data.user?.role === "ADMIN") {
          window.location.href = "/admin";
        } else {
          window.location.href = "/productos";
        }
      } else {
        setError(data.message || "No se pudo iniciar sesión");
      }
    } catch (error) {
      console.error("Error al iniciar sesión:", error);
      setError("No se pudo conectar con el servidor.");
    }
  };

  return (
    <main className="min-h-screen bg-[#F4F0E8] text-[#171717]">
      <Header />

      <section className="flex justify-center px-5 py-20">
        <div className="w-full max-w-[480px]">
          <div className="text-center mb-12">
            <p className="text-[#A99A88] text-[10px] tracking-[4px] mb-5">
              {storeConfig.name} · CUENTA PERSONAL
            </p>

            <h1 className="font-serif text-5xl md:text-6xl font-normal mb-5">
              Bienvenido
            </h1>

            <p className="text-[#777064] text-xs tracking-[1px]">
              Accede a tu cuenta
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="border border-[#D5C7B5] p-8 md:p-10"
          >
            <h2 className="font-serif text-2xl mb-8">Iniciar sesión</h2>

            {error && <p className="text-red-700 text-sm mb-5">{error}</p>}

            <div className="mb-6">
              <label
                htmlFor="email"
                className="block text-[10px] tracking-[1.5px] mb-3 text-[#625D55]"
              >
                CORREO ELECTRÓNICO
              </label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="Tu correo electrónico"
                required
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                className="w-full bg-[#F9F7F2] border border-[#D5C7B5] p-4 text-sm outline-none focus:border-[#A99A88] transition"
              />
            </div>

            <div className="mb-8">
              <label
                htmlFor="password"
                className="block text-[10px] tracking-[1.5px] mb-3 text-[#625D55]"
              >
                CONTRASEÑA
              </label>

              <input
                id="password"
                name="password"
                type="password"
                placeholder="Tu contraseña"
                required
                autoComplete="current-password"
                value={form.password}
                onChange={handleChange}
                className="w-full bg-[#F9F7F2] border border-[#D5C7B5] p-4 text-sm outline-none focus:border-[#A99A88] transition"
              />

              <div className="text-right">
                <a
                  href="/recuperar-password"
                  className="text-sm text-[#A99A88] hover:underline"
                >
                  ¿Has olvidado tu contraseña?
                </a>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#171717] text-white py-4 text-[10px] tracking-[2px] hover:bg-[#A99A88] transition"
            >
              INICIAR SESIÓN
            </button>

            <div className="mt-8 text-center">
              <p className="text-xs text-[#777064] mb-4">
                ¿Todavía no tienes una cuenta?
              </p>

              <a
                href="/registro"
                className="text-[10px] tracking-[1.5px] underline underline-offset-4 hover:text-[#A99A88] transition"
              >
                CREAR UNA CUENTA
              </a>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}