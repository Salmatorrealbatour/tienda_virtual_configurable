"use client";

import { useState, useEffect } from "react";
import Header from "../components/Header";

type Producto = {
  id: number;
  name: string;
  slug: string;
  price: number;
  imageUrl: string | null;
  stock: number;
};

type Pedido = {
  id: number;
  total: number;
  status: "PENDING" | "PAID" | "CANCELED" | "SHIPPED" | "DELIVERED";
  createdAt: string;
  user: {
    name: string | null;
    email: string;
  };
  items: {
    id: number;
    quantity: number;
    price: number;
    size: string;
    product: {
      name: string;
      imageUrl: string | null;
    };
  }[];
};

const estadosPedido: Record<Pedido["status"], string> = {
  PENDING: "Pendiente",
  PAID: "Pagado",
  CANCELED: "Cancelado",
  SHIPPED: "Enviado",
  DELIVERED: "Entregado",
};

function formatoPrecio(centimos: number) {
  return (centimos / 100).toLocaleString("es-ES", {
    style: "currency",
    currency: "EUR",
  });
}

function formatoFecha(fecha: string) {
  return new Date(fecha).toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export default function AdminPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);

  const [cargandoProductos, setCargandoProductos] = useState(true);
  const [cargandoPedidos, setCargandoPedidos] = useState(true);

  const [busqueda, setBusqueda] = useState("");
  const [filtrarStockBajo, setFiltrarStockBajo] = useState(false);

  const productosFiltrados = productos.filter((p) => {
    const coincideNombre = p.name
      .toLowerCase()
      .includes(busqueda.toLowerCase());

    const coincideStock = filtrarStockBajo ? p.stock <= 5 : true;

    return coincideNombre && coincideStock;
  });

  const productosStockBajo = productos.filter(
    (p) => p.stock <= 5
  ).length;

  const pedidosPagados = pedidos.filter(
    (p) =>
      p.status === "PAID" ||
      p.status === "SHIPPED" ||
      p.status === "DELIVERED"
  );

  const ingresos = pedidosPagados.reduce(
    (total, pedido) => total + pedido.total,
    0
  );

  useEffect(() => {
    async function cargarProductos() {
      try {
        const res = await fetch("/api/admin/productos");

        if (!res.ok) {
          throw new Error("Error al cargar productos");
        }

        const data = await res.json();

        setProductos(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error al cargar productos:", error);
        setProductos([]);
      } finally {
        setCargandoProductos(false);
      }
    }

    async function cargarPedidos() {
      try {
        const res = await fetch("/api/admin/ordenes");

        if (!res.ok) {
          throw new Error("Error al cargar pedidos");
        }

        const data = await res.json();

        setPedidos(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error al cargar pedidos:", error);
        setPedidos([]);
      } finally {
        setCargandoPedidos(false);
      }
    }

    cargarProductos();
    cargarPedidos();
  }, []);

  return (
    <main className="min-h-screen bg-[#F4F0E8] px-6 py-12">
      <div className="max-w-6xl mx-auto">
        <Header />

        {/* Cabecera */}
        <header className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-serif text-[#171717]">
              Panel de administración
            </h1>

            <p className="text-sm text-[#777] mt-3">
              Gestiona tu tienda y consulta sus pedidos.
            </p>
          </div>

          <a
            href="/admin/nuevo"
            className="inline-flex justify-center items-center bg-[#171717] text-white px-6 py-3 text-sm tracking-wide hover:bg-[#333] transition"
          >
            + Crear producto
          </a>
        </header>

        {/* Estadísticas */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          <div className="bg-white border border-[#E5DED4] p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-[#9A8873] mb-2">
              Productos registrados
            </p>

            <p className="text-3xl font-serif text-[#171717]">
              {cargandoProductos ? "—" : productos.length}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setFiltrarStockBajo(!filtrarStockBajo)}
            className={`w-full text-left bg-white border p-6 transition hover:border-[#C5B5A2] ${
              filtrarStockBajo
                ? "border-[#9A8873]"
                : "border-[#E5DED4]"
            }`}
          >
            <p className="text-xs uppercase tracking-[0.2em] text-[#9A8873] mb-2">
              Productos con stock bajo
            </p>

            <p
              className={`text-3xl font-serif ${
                productosStockBajo > 0
                  ? "text-amber-600"
                  : "text-[#171717]"
              }`}
            >
              {cargandoProductos ? "—" : productosStockBajo}
            </p>

            <p className="text-xs text-[#777] mt-2">
              {filtrarStockBajo
                ? "Mostrar todos los productos"
                : "5 unidades o menos · Pulsa para filtrar"}
            </p>
          </button>

          <div className="bg-white border border-[#E5DED4] p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-[#9A8873] mb-2">
              Pedidos registrados
            </p>

            <p className="text-3xl font-serif text-[#171717]">
              {cargandoPedidos ? "—" : pedidos.length}
            </p>
          </div>

          <div className="bg-white border border-[#E5DED4] p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-[#9A8873] mb-2">
              Ingresos de pedidos válidos
            </p>

            <p className="text-3xl font-serif text-[#171717]">
              {cargandoPedidos ? "—" : formatoPrecio(ingresos)}
            </p>

            <p className="text-xs text-[#777] mt-2">
              Pagados, enviados y entregados
            </p>
          </div>
        </section>

        {/* Pedidos recientes */}
        <section className="mb-12">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-5">
            <h2 className="text-lg font-serif text-[#171717]">
              Pedidos recientes
            </h2>

            <a
              href="/admin/ordenes"
              className="text-sm text-[#777] hover:underline underline-offset-4"
            >
              Ver todos los pedidos →
            </a>
          </div>

          {cargandoPedidos ? (
            <div className="bg-white border border-[#E5DED4] p-10 text-center text-sm text-[#777]">
              Cargando pedidos...
            </div>
          ) : pedidos.length === 0 ? (
            <div className="bg-white border border-[#E5DED4] p-10 text-center">
              <p className="text-sm text-[#777]">
                Todavía no hay pedidos registrados.
              </p>
            </div>
          ) : (
            <div className="bg-white border border-[#E5DED4] overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="border-b border-[#E5DED4] bg-[#FAF8F4]">
                  <tr>
                    <th className="px-5 py-4 font-medium text-[#9A8873]">
                      Pedido
                    </th>
                    <th className="px-5 py-4 font-medium text-[#9A8873]">
                      Cliente
                    </th>
                    <th className="px-5 py-4 font-medium text-[#9A8873]">
                      Fecha
                    </th>
                    <th className="px-5 py-4 font-medium text-[#9A8873]">
                      Importe
                    </th>
                    <th className="px-5 py-4 font-medium text-[#9A8873]">
                      Estado
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {pedidos.slice(0, 5).map((pedido) => (
                    <tr
                      key={pedido.id}
                      className="border-b border-[#E5DED4] last:border-0 hover:bg-[#FAF8F4] transition"
                    >
                      <td className="px-5 py-4 text-[#171717]">
                        #{pedido.id}
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-[#171717]">
                          {pedido.user.name || "Sin nombre"}
                        </p>
                        <p className="text-xs text-[#8A8177] mt-1">
                          {pedido.user.email}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-[#777]">
                        {formatoFecha(pedido.createdAt)}
                      </td>

                      <td className="px-5 py-4 text-[#171717]">
                        {formatoPrecio(pedido.total)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-block px-3 py-1 text-xs ${
                            pedido.status === "CANCELED"
                              ? "bg-red-50 text-red-600"
                              : pedido.status === "PENDING"
                              ? "bg-amber-50 text-amber-700"
                              : pedido.status === "DELIVERED"
                              ? "bg-green-50 text-green-700"
                              : "bg-[#F4F0E8] text-[#777]"
                          }`}
                        >
                          {estadosPedido[pedido.status]}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Inventario */}
        <section>
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-5">
            <h2 className="text-lg font-serif text-[#171717]">
              Inventario
            </h2>

            <p className="text-xs text-[#777]">
              {productos.length} productos
            </p>
          </div>

          {/* Buscador */}
          <div className="mb-6">
            <input
              type="text"
              placeholder="Buscar producto..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full bg-white border border-[#E5DED4] px-4 py-3 text-sm outline-none focus:border-[#171717]"
            />
          </div>

          {/* Estados */}
          {cargandoProductos ? (
            <div className="bg-white border border-[#E5DED4] p-10 text-center text-sm text-[#777]">
              Cargando productos...
            </div>
          ) : productos.length === 0 ? (
            <div className="bg-white border border-[#E5DED4] p-10 text-center">
              <p className="text-[#777] text-sm">
                No hay productos registrados.
              </p>

              <a
                href="/admin/nuevo"
                className="inline-block mt-5 text-sm underline underline-offset-4"
              >
                Crear el primer producto
              </a>
            </div>
          ) : productosFiltrados.length === 0 ? (
            <div className="bg-white border border-[#E5DED4] p-10 text-center">
              <p className="text-sm text-[#777]">
                No se encontraron productos.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {productosFiltrados.map((p) => (
                <article
                  key={p.id}
                  className="bg-white border border-[#E5DED4] p-5 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 hover:border-[#C5B5A2] transition"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 bg-[#F4F0E8] flex items-center justify-center overflow-hidden shrink-0">
                      {p.imageUrl ? (
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-xs text-[#9A8873]">
                          Sin imagen
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-base font-medium text-[#171717]">
                        {p.name}
                      </h3>

                      <p className="text-sm text-[#8A8177] mt-2">
                        {formatoPrecio(p.price)}
                      </p>

                      <p className="text-xs mt-2">
                        <span className="text-[#9A8873]">Stock:</span>{" "}
                        <span
                          className={
                            p.stock === 0
                              ? "text-red-600 font-medium"
                              : p.stock <= 5
                              ? "text-amber-600 font-medium"
                              : "text-[#555]"
                          }
                        >
                          {p.stock} unidades
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-5">
                    <a
                      href={`/admin/editar/${p.id}`}
                      className="text-sm text-[#171717] hover:underline underline-offset-4"
                    >
                      Editar
                    </a>

                    <a
                      href={`/admin/eliminar/${p.id}`}
                      className="text-sm text-red-600 hover:underline underline-offset-4"
                    >
                      Eliminar
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}