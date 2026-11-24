'use client';

import { useEffect, useState } from 'react';

export default function OrdenPage({ params }: any) {
  const [orden, setOrden] = useState<any>(null);

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/ordenes/${params.id}`);
      const data = await res.json();
      setOrden(data);
    }
    load();
  }, []);

  if (!orden) return <p>Cargando...</p>;

  return (
    <div className="min-h-screen bg-[#FAFAF9] px-6 py-10">
      <div className="max-w-4xl mx-auto bg-white p-6 rounded-xl border border-[#E6E5E1]">
        <h1 className="text-2xl font-semibold text-[#1C1B14] mb-4">
          Orden #{orden.id}
        </h1>

        <p className="text-[#525049] mb-4">
          Estado: {orden.status}
        </p>

        <div className="space-y-4">
          {orden.items.map((item: any) => (
            <div
              key={item.id}
              className="border border-[#E6E5E1] rounded-lg p-4"
            >
              <p className="text-[#1C1B14] font-medium">
                {item.product.name}
              </p>
              <p className="text-[#525049]">
                Cantidad: {item.quantity}
              </p>
              <p className="text-[#F26522] font-semibold">
                ${(item.price / 100).toFixed(2)}
              </p>
            </div>
          ))}
        </div>

        <p className="text-xl font-semibold text-[#1C1B14] mt-6">
          Total: ${(orden.total / 100).toFixed(2)}
        </p>
      </div>
    </div>
  );
}
