
"use client";

import { useEffect, useState } from "react";
import { storeConfig } from "@/store.tsconfig";
import Header from "@/app/components/Header";

type Producto = {
  id: number;
  name: string;
  imageUrl: string;
};

type PedidoItem = {
  id: number;
  quantity: number;
  price: number;
  product: Producto;
};

type Pedido = {
  id: number;
  total: number;
  status: string;
  createdAt: string;
  items: PedidoItem[];
};

export default function PedidosPage() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarPedidos() {
      try {
        const respuesta = await fetch("/api/orders");

        if (!respuesta.ok) {
          throw new Error("No se pudieron cargar los pedidos");
        }

        const datos = await respuesta.json();
        setPedidos(datos);
      } catch {
        setError("No hemos podido cargar tus pedidos.");
      } finally {
        setCargando(false);
      }
    }

    cargarPedidos();
  }, []);

  function formatoPrecio(precio: number) {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "EUR",
    }).format(precio / 100);
  }

  function formatoFecha(fecha: string) {
    return new Date(fecha).toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  function estadoPedido(estado: string) {
    const estados: Record<string, string> = {
      PENDING: "Pendiente",
      PROCESSING: "En preparación",
      SHIPPED: "Enviado",
      DELIVERED: "Entregado",
      CANCELLED: "Cancelado",
    };

    return estados[estado] || estado;
  }

  return (
    <main className="min-h-screen bg-[#f8f5f0] text-[#292521]">
      <Header />

      <div className="px-6 py-16">
        <div className="mx-auto max-w-5xl">
          <header className="mb-12">
            

            <h1 className="text-4xl font-light tracking-wide">
              Mis pedidos
            </h1>

            <p className="mt-4 text-sm text-[#766b60]">
              Consulta tus compras y su estado.
            </p>
          </header>

          {cargando && (
            <p className="py-12 text-center text-[#766b60]">
              Cargando tus pedidos...
            </p>
          )}

          {error && (
            <p className="py-12 text-center text-red-700">
              {error}
            </p>
          )}

          {!cargando && !error && pedidos.length === 0 && (
            <div className="border border-[#e5ded5] bg-white p-10 text-center">
              <h2 className="text-xl font-light">
                Todavía no tienes pedidos
              </h2>

              <p className="mt-3 text-sm text-[#766b60]">
                Cuando realices una compra, aparecerá aquí.
              </p>
            </div>
          )}

          {!cargando && !error && pedidos.length > 0 && (
            <div className="space-y-6">
              {pedidos.map((pedido) => (
                <article
                  key={pedido.id}
                  className="border border-[#e5ded5] bg-white p-6 md:p-8"
                >
                  <div className="flex flex-col justify-between gap-4 border-b border-[#eee8e1] pb-5 md:flex-row md:items-center">
                    <div>
                      <p className="text-xs uppercase tracking-widest text-[#8b7965]">
                        Pedido #{pedido.id}
                      </p>

                      <p className="mt-2 text-sm text-[#766b60]">
                        {formatoFecha(pedido.createdAt)}
                      </p>
                    </div>

                    <div className="md:text-right">
                      <p className="text-lg font-medium">
                        {formatoPrecio(pedido.total)}
                      </p>

                      <span className="mt-2 inline-block border border-[#d9cbb9] px-3 py-1 text-xs tracking-wide">
                        {estadoPedido(pedido.status)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 space-y-5">
                    {pedido.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-4"
                      >
                        <div>
                          <h3 className="text-sm font-medium">
                            {item.product.name}
                          </h3>

                          <p className="mt-1 text-sm text-[#766b60]">
                            Cantidad: {item.quantity}
                          </p>

                          <p className="mt-1 text-sm text-[#766b60]">
                            {formatoPrecio(item.price)} / unidad
                          </p>
                        </div>

                        <p className="text-sm font-medium">
                          {formatoPrecio(item.price * item.quantity)}
                        </p>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
