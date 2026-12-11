"use client";

import { useCart } from "../../store/cart";
import { useEffect, useState } from "react";
import Header from "@/app/components/Header";
import { storeConfig } from "@/store.tsconfig";

export default function Checkout() {
  const carrito = useCart((state) => state.items);
  const clearCart = useCart((state) => state.clearCart);

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [direcciones, setDirecciones] = useState<any[]>([]);
  const [direccionSeleccionada, setDireccionSeleccionada] = useState("");
  const [cargando, setCargando] = useState(true);
  const [pedidoConfirmado, setPedidoConfirmado] = useState(false);
  const [numeroPedido, setNumeroPedido] = useState<number | null>(null);
  const [procesando, setProcesando] = useState(false);
  const [errorPedido, setErrorPedido] = useState("");
  const [totalConfirmado, setTotalConfirmado] = useState<number | null>(null);
  const [direccionConfirmada, setDireccionConfirmada] = useState("");

  // Cargar usuario y direcciones
  useEffect(() => {
    async function cargarDatos() {
      try {
        const resUser = await fetch("/api/user");

        if (resUser.ok) {
          const dataUser = await resUser.json();
          setNombre(dataUser.name || "");
          setEmail(dataUser.email || "");
        }

        const resDirecciones = await fetch("/api/direcciones");

        if (resDirecciones.ok) {
          const dataDirecciones = await resDirecciones.json();

          setDirecciones(dataDirecciones);

          const predeterminada = dataDirecciones.find(
            (direccion: any) => direccion.isDefault
          );

          if (predeterminada) {
            setDireccionSeleccionada(String(predeterminada.id));
          } else if (dataDirecciones.length > 0) {
            setDireccionSeleccionada(String(dataDirecciones[0].id));
          }
        }
      } catch (error) {
        console.error("Error al cargar checkout:", error);
      } finally {
        setCargando(false);
      }
    }

    cargarDatos();
  }, []);

  // Calcular subtotal
  const totalPrecio = carrito.reduce(
    (total, producto) => total + producto.precio * producto.cantidad,
    0
  );

  // Obtener dirección seleccionada
  const direccionElegida = direcciones.find(
    (direccion) => String(direccion.id) === direccionSeleccionada
  );

  const textoDireccion = direccionElegida
    ? [
        direccionElegida.street,
        direccionElegida.addressLine2,
        direccionElegida.city,
        direccionElegida.province,
        direccionElegida.postalCode,
        direccionElegida.country,
      ]
        .filter(Boolean)
        .join(", ")
    : "";

  // Crear pedido
  const confirmarPedido = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setErrorPedido("");

    if (procesando) return;

    if (carrito.length === 0) {
      setErrorPedido("Tu carrito está vacío.");
      return;
    }

    if (!direccionSeleccionada || !direccionElegida) {
      setErrorPedido("Selecciona una dirección de envío guardada.");
      return;
    }

    setProcesando(true);

    // Guardar los datos antes de vaciar el carrito
    const direccionDelPedido = textoDireccion;

    try {
      const respuesta = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          addressId: Number(direccionSeleccionada),
          items: carrito.map((producto) => ({
            variantId: producto.variantId,
            productId: producto.id,
            quantity: producto.cantidad,
          })),
        }),
      });

      const data = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          data.message || "No se pudo crear el pedido."
        );
      }

      // Guardar la confirmación en el estado
      setNumeroPedido(data.pedido.id);
      setTotalConfirmado(data.pedido.total);
      setDireccionConfirmada(direccionDelPedido);

      // Vaciar el carrito directamente desde Zustand
      clearCart();

      // Mostrar confirmación
      setPedidoConfirmado(true);
    } catch (error: any) {
      console.error("Error al confirmar pedido:", error);

      setErrorPedido(
        error.message || "Ha ocurrido un error al procesar el pedido."
      );
    } finally {
      setProcesando(false);
    }
  };

  if (cargando) {
    return (
      <div className="min-h-screen bg-[#F5EFE8]">
        <Header />
        <div className="flex items-center justify-center py-20">
          <p className="text-[#29231F]">Cargando checkout...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5EFE8]">
      <Header />

      <div className="px-5 py-10 md:px-10">
        <div className="max-w-6xl mx-auto">
          {/* Encabezado */}
          <div className="mb-10">
            <p className="text-sm tracking-[0.3em] text-[#8C7866] mb-3">
              {storeConfig.name}
            </p>

            <h1 className="text-3xl md:text-4xl font-serif text-[#29231F]">
              Finalizar compra
            </h1>

            <p className="text-[#786B61] mt-2">
              Completa los datos para finalizar tu pedido.
            </p>
          </div>

          {/* Confirmación */}
          {pedidoConfirmado ? (
            <div className="bg-white rounded-2xl border border-[#E7DDD3] p-8 md:p-12 text-center shadow-sm">
              <div className="text-4xl mb-5 text-[#8C7866]">
                ✓
              </div>

              <h2 className="text-2xl font-serif text-[#29231F] mb-4">
                ¡Pedido confirmado!
              </h2>

              <p className="text-[#786B61] mb-3">
                Gracias por tu compra, {nombre}.
              </p>

              <p className="text-[#786B61] mb-6">
                Tu pedido se ha registrado correctamente.
              </p>

              {numeroPedido !== null && (
                <p className="text-[#29231F] font-medium mb-6">
                  Número de pedido: #{numeroPedido}
                </p>
              )}

              <div className="bg-[#F8F4F0] rounded-xl p-5 text-left max-w-md mx-auto">
                <p className="font-medium text-[#29231F] mb-2">
                  Dirección de envío
                </p>

                <p className="text-sm text-[#786B61]">
                  {direccionConfirmada}
                </p>

                <p className="font-medium text-[#29231F] mt-5">
                  Total: {((totalConfirmado ?? 0) / 100).toFixed(2)} €
                </p>
              </div>

              <a
                href="/"
                className="inline-block mt-8 bg-[#29231F] text-white px-8 py-3 rounded-full hover:bg-[#51443B] transition"
              >
                Volver a la tienda
              </a>
            </div>
          ) : carrito.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E7DDD3] p-8 text-center">
              <h2 className="text-xl font-serif mb-3">
                Tu carrito está vacío
              </h2>

              <p className="text-[#786B61]">
                Añade productos a tu carrito antes de finalizar la compra.
              </p>

              <a
                href="/"
                className="inline-block mt-6 text-[#29231F] underline underline-offset-4"
              >
                Volver a la tienda
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              {/* Datos del cliente */}
              <div className="lg:col-span-2">
                <form
                  onSubmit={confirmarPedido}
                  className="bg-white rounded-2xl border border-[#E7DDD3] p-6 md:p-8 shadow-sm"
                >
                  {/* Datos personales */}
                  <section className="mb-10">
                    <h2 className="text-xl font-serif text-[#29231F] mb-6">
                      01. Datos del cliente
                    </h2>

                    <div className="space-y-5">
                      <div>
                        <label
                          htmlFor="nombre"
                          className="block text-sm font-medium text-[#29231F] mb-2"
                        >
                          Nombre completo
                        </label>

                        <input
                          type="text"
                          id="nombre"
                          value={nombre}
                          onChange={(event) =>
                            setNombre(event.target.value)
                          }
                          minLength={2}
                          required
                          className="w-full border border-[#E7DDD3] rounded-xl px-4 py-3 bg-white outline-none focus:border-[#8C7866] transition"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="email"
                          className="block text-sm font-medium text-[#29231F] mb-2"
                        >
                          Correo electrónico
                        </label>

                        <input
                          type="email"
                          id="email"
                          value={email}
                          onChange={(event) =>
                            setEmail(event.target.value)
                          }
                          required
                          className="w-full border border-[#E7DDD3] rounded-xl px-4 py-3 bg-white outline-none focus:border-[#8C7866] transition"
                        />
                      </div>
                    </div>
                  </section>

                  {/* Dirección */}
                  <section>
                    <h2 className="text-xl font-serif text-[#29231F] mb-6">
                      02. Dirección de envío
                    </h2>

                    {direcciones.length > 0 ? (
                      <div className="space-y-4">
                        {direcciones.map((direccion) => (
                          <label
                            key={direccion.id}
                            className={`block border rounded-xl p-4 cursor-pointer transition ${
                              direccionSeleccionada ===
                              String(direccion.id)
                                ? "border-[#29231F] bg-[#F8F4F0]"
                                : "border-[#E7DDD3] hover:border-[#8C7866]"
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <input
                                type="radio"
                                name="direccion"
                                value={direccion.id}
                                checked={
                                  direccionSeleccionada ===
                                  String(direccion.id)
                                }
                                onChange={() =>
                                  setDireccionSeleccionada(
                                    String(direccion.id)
                                  )
                                }
                                className="mt-1 accent-[#29231F]"
                              />

                              <div className="flex-1">
                                <div className="flex flex-wrap items-center gap-2 mb-2">
                                  <p className="font-medium text-[#29231F]">
                                    {direccion.alias}
                                  </p>

                                  {direccion.isDefault && (
                                    <span className="text-xs bg-[#EDE5DC] text-[#786B61] px-2 py-1 rounded-full">
                                      Predeterminada
                                    </span>
                                  )}
                                </div>

                                <p className="text-sm text-[#786B61]">
                                  {direccion.recipientName}
                                </p>

                                <p className="text-sm text-[#786B61]">
                                  {direccion.phone}
                                </p>

                                <p className="text-sm text-[#786B61] mt-1">
                                  {direccion.street}
                                </p>

                                {direccion.addressLine2 && (
                                  <p className="text-sm text-[#786B61]">
                                    {direccion.addressLine2}
                                  </p>
                                )}

                                <p className="text-sm text-[#786B61]">
                                  {direccion.city}, {direccion.province}
                                </p>

                                <p className="text-sm text-[#786B61]">
                                  {direccion.postalCode},{" "}
                                  {direccion.country}
                                </p>
                              </div>
                            </div>
                          </label>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-[#F8F4F0] border border-[#E7DDD3] rounded-xl p-5">
                        <p className="text-sm text-[#786B61]">
                          No tienes direcciones guardadas. Para realizar
                          tu pedido, primero debes añadir una dirección
                          desde tu perfil.
                        </p>

                        <a
                          href="/perfil"
                          className="inline-block mt-4 text-sm text-[#29231F] underline underline-offset-4 hover:text-[#8C7866]"
                        >
                          Añadir dirección en mi perfil
                        </a>
                      </div>
                    )}
                  </section>

                  {/* Errores */}
                  {errorPedido && (
                    <div
                      role="alert"
                      className="mt-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm"
                    >
                      {errorPedido}
                    </div>
                  )}

                  {/* Botón */}
                  <button
                    type="submit"
                    disabled={procesando || direcciones.length === 0}
                    className="w-full mt-10 bg-[#29231F] text-white py-4 rounded-full hover:bg-[#51443B] transition tracking-wide disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {procesando
                      ? "Procesando pedido..."
                      : "Confirmar pedido"}
                  </button>

                  <p className="text-xs text-center text-[#786B61] mt-4">
                    Revisa tus datos antes de confirmar.
                  </p>
                </form>
              </div>

              {/* Resumen del pedido */}
              <aside className="lg:col-span-1">
                <div className="bg-white rounded-2xl border border-[#E7DDD3] p-6 shadow-sm lg:sticky lg:top-8">
                  <h2 className="text-xl font-serif text-[#29231F] mb-6">
                    Resumen de tu pedido
                  </h2>

                  <div className="space-y-5">
                    {carrito.map((producto) => (
                      <div
                        key={`${producto.id}-${producto.variantId}`}
                        className="flex justify-between gap-4 border-b border-[#EEE7E0] pb-4"
                      >
                        <div>
                          <p className="font-medium text-[#29231F]">
                            {producto.nombre}
                          </p>

                          <p className="text-sm text-[#786B61] mt-1">
                            Cantidad: {producto.cantidad}
                          </p>

                          <p className="text-sm text-[#786B61]">
                            Precio unitario:{" "}
                            {producto.precio.toFixed(2)} €
                          </p>
                        </div>

                        <p className="font-medium text-[#29231F] whitespace-nowrap">
                          {(
                            producto.precio * producto.cantidad
                          ).toFixed(2)}{" "}
                          €
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-[#E7DDD3] mt-6 pt-5">
                    <div className="flex justify-between text-sm text-[#786B61] mb-3">
                      <span>Subtotal</span>
                      <span>{totalPrecio.toFixed(2)} €</span>
                    </div>

                    <div className="flex justify-between text-sm text-[#786B61] mb-3">
                      <span>Envío</span>
                      <span>Por calcular</span>
                    </div>

                    <div className="flex justify-between items-center pt-4 border-t border-[#E7DDD3]">
                      <span className="text-lg font-medium text-[#29231F]">
                        Total
                      </span>

                      <span className="text-xl font-semibold text-[#29231F]">
                        {totalPrecio.toFixed(2)} €
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-[#786B61] mt-5 leading-relaxed">
                    El importe mostrado corresponde al subtotal de los
                    productos. Los gastos de envío aún no están
                    implementados.
                  </p>
                </div>
              </aside>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}