'use client';

import { useEffect, useState } from 'react';

export default function EditarCategoriaPage({ params }: any) {
  const [form, setForm] = useState<any>(null);

  useEffect(() => {
    fetch(`/api/categorias`)
      .then((res) => res.json())
      .then((data) => {
        const cat = data.find((c: any) => c.id == params.id);
        setForm(cat);
      });
  }, []);

  const handleChange = (e: any) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    await fetch(`/api/categorias/${params.id}`, {
      method: 'PUT',
      body: JSON.stringify(form),
    });

    window.location.href = '/admin/categorias';
  };

  if (!form) return <p>Cargando...</p>;

  return (
    <div className="min-h-screen bg-[#FAFAF9] px-6 py-10">
      <div className="max-w-xl mx-auto bg-white p-6 rounded-xl border">
        <h1 className="text-2xl font-semibold mb-6">Editar categoría</h1>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <input
            name="name"
            value={form.name}
            className="w-full border p-2 rounded-lg"
            onChange={handleChange}
          />

          <input
            name="slug"
            value={form.slug}
            className="w-full border p-2 rounded-lg"
            onChange={handleChange}
          />

          <button className="w-full bg-[#F26522] text-white py-2 rounded-lg">
            Guardar cambios
          </button>
        </form>
      </div>
    </div>
  );
}
