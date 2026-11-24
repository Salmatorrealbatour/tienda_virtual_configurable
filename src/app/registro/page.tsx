"use client";

import { useState } from "react";

export default function RegisterPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const [registroExitoso, setRegistroExitoso] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setMensaje("");
    setError("");
    setRegistroExitoso(false);

    if (form.password !== form.confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    if (form.password.length < 8 || form.password.length > 72) {
      setError("La contraseña debe tener entre 8 y 72 caracteres.");
      return;
    }

    setCargando(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "No se pudo crear la cuenta.");
        return;
      }

      setMensaje(data.message || "Cuenta creada correctamente.");
      setRegistroExitoso(true);

      setForm({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
      });

    } catch (error) {
      console.error("Error al registrar:", error);
      setError("No se pudo conectar con el servidor.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F4F0E8] text-[#171717]">

      {/* ENCABEZADO */}
      <header className="grid grid-cols-3 items-center px-[5%] py-6 border-b border-[#D5C7B5]">

        {/* NAVEGACIÓN IZQUIERDA */}
        <nav className="flex items-center gap-6">
          <a
            href="/"
            className="text-[10px] tracking-[1px] text-[#625D55] hover:text-[#A99A88] transition"
          >
            INICIO
          </a>

          <a
            href="/productos"
            className="text-[10px] tracking-[1px] text-[#625D55] hover:text-[#A99A88] transition"
          >
            COLECCIÓN
          </a>
        </nav>

        {/* LOGO */}
        <a
          href="/"
          className="text-center font-serif text-2xl tracking-[5px]"
        >
          ATELIER
        </a>

        {/* INICIAR SESIÓN */}
        <div className="flex justify-end">
          <a
            href="/login"
            className="border border-[#171717] px-5 py-3 text-[10px] tracking-[1.5px] hover:bg-[#171717] hover:text-white transition"
          >
            INICIAR SESIÓN
          </a>
        </div>

      </header>

      {/* CONTENIDO */}
      <section className="flex justify-center px-5 py-16">

        <div className="w-full max-w-[480px]">

          {/* PRESENTACIÓN */}
          <div className="text-center mb-12">

            <p className="text-[#A99A88] text-[10px] tracking-[4px] mb-5">
              ATELIER · NUEVO CLIENTE
            </p>

            <h1 className="font-serif text-5xl md:text-6xl font-normal mb-5">
              Crear cuenta
            </h1>

            <p className="text-[#777064] text-xs tracking-[1px]">
              Forma parte de ATELIER
            </p>

          </div>

          {/* FORMULARIO */}
          <form
            onSubmit={handleSubmit}
            className="border border-[#D5C7B5] p-8 md:p-10"
          >

            <h2 className="font-serif text-2xl mb-8">
              Registro
            </h2>

            {/* ERROR */}
            {error && (
              <p className="text-red-700 text-sm mb-5">
                {error}
              </p>
            )}

            {/* ÉXITO */}
            {mensaje && registroExitoso && (
              <div className="border border-[#A99A88] p-4 mb-6 text-sm text-[#625D55]">
                <p>{mensaje}</p>

                <a
                  href="/login"
                  className="inline-block mt-3 underline underline-offset-4 text-[10px] tracking-[1.5px]"
                >
                  INICIAR SESIÓN
                </a>
              </div>
            )}

            {/* NOMBRE */}
            <div className="mb-6">

              <label
                htmlFor="name"
                className="block text-[10px] tracking-[1.5px] mb-3 text-[#625D55]"
              >
                NOMBRE
              </label>

              <input
                id="name"
                name="name"
                type="text"
                placeholder="Tu nombre"
                value={form.name}
                onChange={handleChange}
                autoComplete="name"
                maxLength={100}
                required
                className="w-full bg-[#F9F7F2] border border-[#D5C7B5] p-4 text-sm outline-none focus:border-[#A99A88] transition"
              />

            </div>

            {/* CORREO */}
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
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                maxLength={254}
                required
                className="w-full bg-[#F9F7F2] border border-[#D5C7B5] p-4 text-sm outline-none focus:border-[#A99A88] transition"
              />

            </div>

            {/* CONTRASEÑA */}
            <div className="mb-6">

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
                placeholder="Mínimo 8 caracteres"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                required
                className="w-full bg-[#F9F7F2] border border-[#D5C7B5] p-4 text-sm outline-none focus:border-[#A99A88] transition"
              />

            </div>

            {/* CONFIRMAR CONTRASEÑA */}
            <div className="mb-8">

              <label
                htmlFor="confirmPassword"
                className="block text-[10px] tracking-[1.5px] mb-3 text-[#625D55]"
              >
                CONFIRMAR CONTRASEÑA
              </label>

              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                placeholder="Repite tu contraseña"
                value={form.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={8}
                maxLength={72}
                required
                className="w-full bg-[#F9F7F2] border border-[#D5C7B5] p-4 text-sm outline-none focus:border-[#A99A88] transition"
              />

            </div>

            {/* BOTÓN */}
            <button
              type="submit"
              disabled={cargando}
              className="w-full bg-[#171717] text-white py-4 text-[10px] tracking-[2px] hover:bg-[#A99A88] transition disabled:opacity-50"
            >
              {cargando ? "CREANDO CUENTA..." : "CREAR CUENTA"}
            </button>

            {/* ACCESO */}
            <div className="mt-8 text-center">

              <p className="text-xs text-[#777064] mb-4">
                ¿Ya tienes una cuenta?
              </p>

              <a
                href="/login"
                className="text-[10px] tracking-[1.5px] underline underline-offset-4 hover:text-[#A99A88] transition"
              >
                INICIAR SESIÓN
              </a>

            </div>

          </form>

        </div>

      </section>

    </main>
  );
}