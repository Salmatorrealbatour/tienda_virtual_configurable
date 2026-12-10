
"use client";

import { useEffect, useState } from "react";
import Header from "../../components/Header";

type EstadoPedido =
  | "PENDING"
  | "PAID"
  | "CANCELED"
  | "SHIPPED"
  | "DELIVERED";

type Pedido = {
  id: number;
  total: number;
  status: EstadoPedido;
  createdAt: string;

  user: {
    name: string | null;
    email: string;
  };

  shippingName: string;
  shippingPhone: string;
  shippingStreet: string;
  shippingAddressLine2: string | null;
  shippingCity: string;
  shippingProvince: string;
  shippingPostalCode: string;
  shippingCountry: string;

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

const estados: Record<EstadoPedido, string> = {
  PENDING: "Pendiente",
  PAID: "Pagado",
  CANCELED: "Cancelado",
  SHIPPED: "Enviado",
  DELIVERED: "Entregado",
};

function precio(centimos: number) {
  return (centimos / 100).toLocaleString("es-ES", {
    style: "currency",
    currency: "EUR",
  });
}

function fecha(fechaTexto: string) {
  return new Date(fechaTexto).toLocaleString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function OrdenesAdminPage() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("TODOS");
  const [pedidoAbierto, setPedidoAbierto] = useState<number | null>(null);

  async function actualizarEstado(id: number, status: EstadoPedido) {
    try {
      const res = await fetch("/api/admin/ordenes", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, status }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "No se pudo actualizar el pedido");
      }

      setPedidos((pedidosActuales) =>
        pedidosActuales.map((pedido) =>
          pedido.id === id ? { ...pedido, status } : pedido
        )
      );
    } catch (error) {
      console.error("Error al actualizar el estado:", error);

      alert(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar el estado del pedido."
      );
    }
  }

  useEffect(() => {
    async function cargarPedidos() {
      try {
        const res = await fetch("/api/admin/ordenes");

        if (!res.ok) {
          throw new Error("No se pudieron cargar los pedidos");
        }

        const data = await res.json();

        setPedidos(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error al cargar pedidos:", error);
      } finally {
        setCargando(false);
      }
    }

    cargarPedidos();
  }, []);

  const pedidosFiltrados = pedidos.filter((pedido) => {
    const texto = busqueda.toLowerCase();

    const coincideBusqueda =
      pedido.id.toString().includes(texto) ||
      (pedido.user.name || "").toLowerCase().includes(texto) ||
      pedido.user.email.toLowerCase().includes(texto);

    const coincideEstado =
      filtroEstado === "TODOS" || pedido.status === filtroEstado;

    return coincideBusqueda && coincideEstado;
  });

  return (
    <main className="min-h-screen bg-[#F4F0E8] px-6 py-12">
      <div className="max-w-6xl mx-auto">
        <Header />

        {/* Cabecera */}
        <header className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-6 mb-12">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#9A8873] mb-3">
              Administración
            </p>

            <h1 className="text-4xl font-serif text-[#171717]">
              Pedidos
            </h1>

            <p className="text-sm text-[#777] mt-3">
              Consulta los pedidos y la información de tus clientes.
            </p>
          </div>

          <a
            href="/admin"
            className="text-sm text-[#777] hover:underline underline-offset-4"
          >
            ← Volver al panel
          </a>
        </header>

        {/* Resumen */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white border border-[#E5DED4] p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-[#9A8873] mb-2">
              Total de pedidos
            </p>

            <p className="text-3xl font-serif text-[#171717]">
              {cargando ? "—" : pedidos.length}
            </p>
          </div>

          <div className="bg-white border border-[#E5DED4] p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-[#9A8873] mb-2">
              Pendientes
            </p>

            <p className="text-3xl font-serif text-amber-600">
              {cargando
                ? "—"
                : pedidos.filter((p) => p.status === "PENDING").length}
            </p>
          </div>

          <div className="bg-white border border-[#E5DED4] p-6">
            <p className="text-xs uppercase tracking-[0.2em] text-[#9A8873] mb-2">
              Ingresos válidos
            </p>

            <p className="text-3xl font-serif text-[#171717]">
              {cargando
                ? "—"
                : precio(
                    pedidos
                      .filter(
                        (p) =>
                          p.status === "PAID" ||
                          p.status === "SHIPPED" ||
                          p.status === "DELIVERED"
                      )
                      .reduce((total, p) => total + p.total, 0)
                  )}
            </p>
          </div>
        </section>

        {/* Filtros */}
        <section className="flex flex-col sm:flex-row gap-4 mb-6">
          <input
            type="text"
            placeholder="Buscar por pedido, cliente o email..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="flex-1 bg-white border border-[#E5DED4] px-4 py-3 text-sm outline-none focus:border-[#171717]"
          />

          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className="bg-white border border-[#E5DED4] px-4 py-3 text-sm outline-none focus:border-[#171717]"
          >
            <option value="TODOS">Todos los estados</option>
            <option value="PENDING">Pendientes</option>
            <option value="PAID">Pagados</option>
            <option value="SHIPPED">Enviados</option>
            <option value="DELIVERED">Entregados</option>
            <option value="CANCELED">Cancelados</option>
          </select>
        </section>

        {/* Listado */}
        <section>
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-lg font-serif text-[#171717]">
              Listado de pedidos
            </h2>

            <p className="text-xs text-[#777]">
              {pedidosFiltrados.length} pedidos
            </p>
          </div>

          {cargando ? (
            <div className="bg-white border border-[#E5DED4] p-10 text-center text-sm text-[#777]">
              Cargando pedidos...
            </div>
          ) : pedidosFiltrados.length === 0 ? (
            <div className="bg-white border border-[#E5DED4] p-10 text-center">
              <p className="text-sm text-[#777]">
                No se encontraron pedidos.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {pedidosFiltrados.map((pedido) => {
                const abierto = pedidoAbierto === pedido.id;

                return (
                  <article
                    key={pedido.id}
                    className="bg-white border border-[#E5DED4] hover:border-[#C5B5A2] transition"
                  >
                    {/* Resumen del pedido */}
                    <button
                      type="button"
                      onClick={() =>
                        setPedidoAbierto(abierto ? null : pedido.id)
                      }
                      className="w-full text-left p-6"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
                        <div>
                          <p className="text-xs text-[#9A8873] uppercase tracking-[0.15em]">
                            Pedido #{pedido.id}
                          </p>

                          <h3 className="text-lg font-serif text-[#171717] mt-2">
                            {pedido.user.name || "Cliente"}
                          </h3>

                          <p className="text-sm text-[#777] mt-1">
                            {pedido.user.email}
                          </p>

                          <p className="text-xs text-[#8A8177] mt-3">
                            {fecha(pedido.createdAt)}
                          </p>
                        </div>

                        <div className="flex items-center justify-between lg:gap-8">
                          <div>
                            <p className="text-xs text-[#9A8873] mb-2">
                              Importe
                            </p>

                            <p className="text-xl font-serif text-[#171717]">
                              {precio(pedido.total)}
                            </p>
                          </div>

                          <span
                            className={`px-3 py-2 text-xs ${
                              pedido.status === "CANCELED"
                                ? "bg-red-50 text-red-600"
                                : pedido.status === "PENDING"
                                ? "bg-amber-50 text-amber-700"
                                : pedido.status === "DELIVERED"
                                ? "bg-green-50 text-green-700"
                                : "bg-[#F4F0E8] text-[#777]"
                            }`}
                          >
                            {estados[pedido.status]}
                          </span>

                          <span className="text-[#9A8873]">
                            {abierto ? "−" : "+"}
                          </span>
                        </div>
                      </div>
                    </button>

                    {/* Cambiar estado del pedido */}
                    <div className="px-6 pb-5 flex flex-col sm:flex-row sm:items-center gap-3">
                      <label
                        htmlFor={`estado-${pedido.id}`}
                        className="text-sm text-[#777]"
                      >
                        Estado del pedido:
                      </label>

                      <select
                        id={`estado-${pedido.id}`}
                        value={pedido.status}
                        onChange={(e) =>
                          actualizarEstado(
                            pedido.id,
                            e.target.value as EstadoPedido
                          )
                        }
                        className="bg-[#F4F0E8] border border-[#E5DED4] px-4 py-2 text-sm outline-none focus:border-[#171717]"
                      >
                        {pedido.status === "PENDING" && (
                          <>
                            <option value="PENDING">Pendiente</option>
                            <option value="PAID">Pagado</option>
                            <option value="CANCELED">Cancelado</option>
                          </>
                        )}

                        {pedido.status === "PAID" && (
                          <>
                            <option value="PAID">Pagado</option>
                            <option value="SHIPPED">Enviado</option>
                            <option value="CANCELED">Cancelado</option>
                          </>
                        )}

                        {pedido.status === "SHIPPED" && (
                          <>
                            <option value="SHIPPED">Enviado</option>
                            <option value="DELIVERED">Entregado</option>
                          </>
                        )}

                        {pedido.status === "DELIVERED" && (
                          <option value="DELIVERED">Entregado</option>
                        )}

                        {pedido.status === "CANCELED" && (
                          <option value="CANCELED">Cancelado</option>
                        )}
                      </select>
                    </div>

                    {/* Detalle desplegable */}
                    {abierto && (
                      <div className="border-t border-[#E5DED4] p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          {/* Dirección */}
                          <div>
                            <h4 className="text-sm font-serif text-[#171717] mb-4">
                              Dirección de envío
                            </h4>

                            <div className="text-sm text-[#777] space-y-2">
                              <p>{pedido.shippingName}</p>
                              <p>{pedido.shippingPhone}</p>
                              <p>{pedido.shippingStreet}</p>

                              {pedido.shippingAddressLine2 && (
                                <p>{pedido.shippingAddressLine2}</p>
                              )}

                              <p>
                                {pedido.shippingPostalCode}{" "}
                                {pedido.shippingCity}
                              </p>

                              <p>{pedido.shippingProvince}</p>
                              <p>{pedido.shippingCountry}</p>
                            </div>
                          </div>

                          {/* Productos */}
                          <div>
                            <h4 className="text-sm font-serif text-[#171717] mb-4">
                              Productos del pedido
                            </h4>

                            <div className="space-y-4">
                              {pedido.items.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex items-center gap-4"
                                >
                                  <div className="w-16 h-16 bg-[#F4F0E8] overflow-hidden shrink-0">
                                    {item.product.imageUrl ? (
                                      <img
                                        src={item.product.imageUrl}
                                        alt={item.product.name}
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center text-xs text-[#9A8873]">
                                        Sin imagen
                                      </div>
                                    )}
                                  </div>

                                  <div className="flex-1">
                                    <p className="text-sm text-[#171717]">
                                      {item.product.name}
                                    </p>

                                    <p className="text-xs text-[#8A8177] mt-1">
                                      Talla: {item.size} · Cantidad:{" "}
                                      {item.quantity}
                                    </p>

                                    <p className="text-sm text-[#777] mt-1">
                                      {precio(item.price * item.quantity)}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="border-t border-[#E5DED4] mt-5 pt-4 flex justify-between">
                              <span className="text-sm text-[#777]">
                                Total del pedido
                              </span>

                              <span className="text-lg font-serif text-[#171717]">
                                {precio(pedido.total)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
