'use client';

import { useState, useEffect } from 'react';

type Producto = {
  id: number;
  name: string;
  slug: string;
  price: number;
};

export default function AdminPage() {
const [productos, setProductos] = useState<Producto[]>([]);

  useEffect(() => {
    async function load() {
    try{
      const res = await fetch("/api/productos");

      if (!res.ok){
        throw new Error("Error al cargar los productos");
      }
      const data = await res.json();

      if(Array.isArray(data)){
        setProductos(data);
      }else{
        console.error("La API no devolvió una lista:", data);
        setProductos([]);
      }

    } catch (error){
      console.error("Error al cargar los productos:", error);
      setProductos([]);
      }
    }

    load();
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAF9] px-6 py-10">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-semibold text-[#1C1B14] mb-6">
          Panel Admin
        </h1>

        <a
          href="/admin/nuevo"
          className="inline-block mb-6 bg-[#F26522] text-white px-4 py-2 rounded-lg hover:bg-[#D9571D]"
        >
          Crear producto
        </a>

        <div className="space-y-4">
          {productos.map((p: any) => (
            <div
              key={p.id}
              className="bg-white border border-[#E6E5E1] rounded-xl p-4 flex justify-between items-center"
            >
              <div>
                <h2 className="text-lg font-medium text-[#1C1B14]">{p.name}</h2>
<p className="text-sm text-[#525049]">
  {(p.price / 100).toLocaleString('es-ES', {
    style: 'currency',
    currency: 'EUR',
  })}
</p>
              </div>

              <div className="flex gap-3">
                <a
                  href={`/admin/editar/${p.id}`}
                  className="text-[#F26522] hover:underline"
                >
                  Editar
                </a>

                <a
                  href={`/admin/eliminar/${p.id}`}
                  className="text-red-600 hover:underline"
                >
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
