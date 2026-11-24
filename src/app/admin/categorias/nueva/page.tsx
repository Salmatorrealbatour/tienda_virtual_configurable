'use client';

import { useState } from 'react';

export default function NuevaCategoriaPage() {
  const [form, setForm] = useState({ name: '', slug: '' });

  const handleChange = (e: any) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    await fetch('/api/categorias/nueva', {
      method: 'POST',
      body: JSON.stringify(form),
    });

    window.location.href = '/admin/categorias';
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9] px-6 py-10">
      <div className="max-w-xl mx-auto bg-white p-6 rounded-xl border">
        <h1 className="text-2xl font-semibold mb-6">Nueva categoría</h1>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <input
            name="name"
            placeholder="Nombre"
            className="w-full border p-2 rounded-lg"
            onChange={handleChange}
          />

          <input
            name="slug"
            placeholder="slug-ejemplo"
            className="w-full border p-2 rounded-lg"
            onChange={handleChange}
          />

          <button className="w-full bg-[#F26522] text-white py-2 rounded-lg">
            Crear
          </button>
        </form>
      </div>
    </div>
  );
}
