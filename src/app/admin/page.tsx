
"use client";

import { useState, useEffect } from "react";

type Producto = {
  id: number;
  name: string;
  slug: string;
  price: number;
  imageUrl: string | null;
  stock: number;
};

export default function AdminPage() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [filtrarStockBajo, setFiltrarStockBajo] = useState(false);

  // Filtrar productos por nombre y stock
  const productosFiltrados = productos.filter((p) => {
    const coincideNombre = p.name
      .toLowerCase()
      .includes(busqueda.toLowerCase());

    const coincideStock = filtrarStockBajo ? p.stock <= 5 : true;

    return coincideNombre && coincideStock;
  });

  // Contar productos con stock bajo
  const productosStockBajo = productos.filter(
    (p) => p.stock <= 5
  ).length;

  // Cargar productos
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/productos");

        if (!res.ok) {
          throw new Error("Error al cargar los productos");
        }

        const data = await res.json();

        if (Array.isArray(data)) {
          setProductos(data);
        } else {
          setProductos([]);
        }
      } catch (error) {
        console.error("Error al cargar los productos:", error);
        setProductos([]);
      } finally {
        setCargando(false);
      }
    }

    load();
  }, []);

  return (
    <main className="min-h-screen bg-[#F4F0E8] px-6 py-12">
      <div className="max-w-6xl mx-auto">

        {/* Cabecera */}
        <header className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-6 mb-12">
          <div>
            <p className="text-xs tracking-[0.35em] text-[#9A8873] uppercase mb-3">
              ATELIER · Gestión
            </p>

            <h1 className="text-4xl font-serif text-[#171717]">
              Panel de administración
            </h1>

            <p className="text-sm text-[#777] mt-3">
              Gestiona los productos de tu tienda.
            </p>
          </div>

          <a
            href="/admin/nuevo"
            className="inline-flex justify-center items-center bg-[#171717] text-white px-6 py-3 text-sm tracking-wide hover:bg-[#333] transition"
          >
            + Crear producto
          </a>
        </header>

        {/* Resumen */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">

          {/* Total de productos */}
          <div className="bg-white border border-[#E5DED4] p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-[#9A8873] mb-2">
              Productos registrados
            </p>

            <p className="text-3xl font-serif text-[#171717]">
              {cargando ? "—" : productos.length}
            </p>
          </div>

          {/* Stock bajo */}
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
              {cargando ? "—" : productosStockBajo}
            </p>

            <p className="text-xs text-[#777] mt-2">
              {filtrarStockBajo
                ? "Mostrar todos los productos"
                : "Pulsa para ver los productos con 5 unidades o menos"}
            </p>
          </button>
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
          {cargando ? (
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
                  {/* Información del producto */}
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
                        {(p.price / 100).toLocaleString("es-ES", {
                          style: "currency",
                          currency: "EUR",
                        })}
                      </p>

                      {/* Stock */}
                      <p className="text-xs mt-2">
                        <span className="text-[#9A8873]">
                          Stock:
                        </span>{" "}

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

                  {/* Acciones */}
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
