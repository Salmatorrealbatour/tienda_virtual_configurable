'use client';

import { useEffect, useState } from 'react';

export default function CategoriasPage() {
  const [categorias, setCategorias] = useState([]);

  useEffect(() => {
    fetch('/api/categorias')
      .then((res) => res.json())
      .then((data) => setCategorias(data));
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAF9] px-6 py-10">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-semibold mb-6">Categorías</h1>

        <a
          href="/admin/categorias/nueva"
          className="bg-[#F26522] text-white px-4 py-2 rounded-lg"
        >
          Nueva categoría
        </a>

        <div className="mt-6 space-y-4">
          {categorias.map((c: any) => (
            <div
              key={c.id}
              className="bg-white border p-4 rounded-xl flex justify-between"
            >
              <div>
                <p className="font-medium">{c.name}</p>
                <p className="text-sm text-gray-600">{c.slug}</p>
              </div>

              <div className="flex gap-4">
                <a href={`/admin/categorias/editar/${c.id}`} className="text-[#F26522]">
                  Editar
                </a>
                <a href={`/admin/categorias/eliminar/${c.id}`} className="text-red-600">
                  Eliminar
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
