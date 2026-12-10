
"use client";

import { useRouter } from "next/navigation";
import { useCart } from "../../store/cart";
import Header from "@/app/components/Header";

export default function CarritoPage() {
  const router = useRouter();

  const items = useCart((state) => state.items);
  const increaseItem = useCart((state) => state.increaseItem);
  const decreaseItem = useCart((state) => state.decreaseItem);
  const removeItem = useCart((state) => state.removeItem);
  const clearCart = useCart((state) => state.clearCart);

  const total = items.reduce(
    (acumulado, item) => acumulado + item.precio * item.cantidad,
    0
  );

  const unidades = items.reduce(
    (acumulado, item) => acumulado + item.cantidad,
    0
  );

  const formatoPrecio = (precio: number) =>
    precio.toLocaleString("es-ES", {
      style: "currency",
      currency: "EUR",
    });

  return (
    <div className="min-h-screen bg-[#F4EFE6] text-[#1C1B18]">
      <Header />

      <main className="px-5 md:px-10 py-16 md:py-20">
        <div className="max-w-5xl mx-auto">

          {/* Cabecera */}
          <header className="text-center mb-16">
            <p className="text-[10px] tracking-[0.35em] uppercase text-[#9A8D7B] mb-5">
              Tu Tienda · Compra
            </p>

            <h1 className="font-serif text-5xl md:text-6xl font-normal">
              Mi carrito
            </h1>

            <p className="text-sm text-[#81786C] mt-6 tracking-wide">
              Revisa tu selección antes de finalizar tu compra.
            </p>
          </header>

          {items.length === 0 ? (
            <section className="border border-[#DCD2C2] p-12 md:p-20 text-center">
              <h2 className="font-serif text-3xl">
                Tu carrito está vacío
              </h2>

              <p className="text-sm text-[#81786C] mt-5">
                Descubre nuestra colección y encuentra algo especial.
              </p>

              <button
                onClick={() => router.push("/productos")}
                className="mt-10 bg-[#191919] text-white px-10 py-4 text-[11px] tracking-[0.18em] uppercase hover:bg-[#39352F] transition"
              >
                Explorar colección
              </button>
            </section>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-10 items-start">

              {/* Lista de productos */}
              <section>
                <div className="flex justify-between items-center border-b border-[#DCD2C2] pb-5 mb-6">
                  <h2 className="font-serif text-2xl">
                    Tus productos
                  </h2>

                  <span className="text-xs tracking-wide text-[#81786C]">
                    {unidades} {unidades === 1 ? "unidad" : "unidades"}
                  </span>
                </div>

                <div className="space-y-5">
                  {items.map((item) => (
                    <article
                      key={`${item.id}-${item.talla}`}
                      className="border border-[#DCD2C2] bg-[#F7F3EC] p-6 md:p-8"
                    >
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-6">

                        <div className="flex-1">
                          <h3 className="font-serif text-2xl">
                            {item.nombre}
                          </h3>

                          < p className="text-xs text-[#81786C] mt-2 tracking-wide">
                            Talla: {item.talla}
                          </p>

                          <p className="text-xs text-[#81786C] mt-3 tracking-wide">
                            Precio unitario · {formatoPrecio(item.precio)}
                          </p>

                          <p className="text-sm mt-5">
                            Subtotal:{" "}
                            <span className="font-medium">
                              {formatoPrecio(item.precio * item.cantidad)}
                            </span>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-6">

                          {/* Cantidad */}
                          <div>
                            <p className="text-[10px] tracking-[0.2em] uppercase text-[#81786C] mb-3">
                              Cantidad
                            </p>

                            <div className="flex items-center border border-[#DCD2C2]">
                              <button
                                onClick={() => decreaseItem(item.id, item.talla)}
                                aria-label="Reducir cantidad"
                                className="w-10 h-10 hover:bg-[#EAE2D6] transition"
                              >
                                −
                              </button>

                              <span className="w-10 text-center text-sm">
                                {item.cantidad}
                              </span>

                              <button
                             onClick={() => increaseItem(item.id, item.talla)}
                                disabled={item.cantidad >= item.stock}
                                aria-label="Aumentar cantidad"
                                className="w-10 h-10 hover:bg-[#EAE2D6] disabled:opacity-30 transition"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          <button
                            onClick={() => removeItem(item.id, item.talla)}
                            className="text-[10px] tracking-[0.15em] uppercase text-[#81786C] hover:text-black underline underline-offset-4 transition"
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              {/* Resumen */}
              <aside className="border border-[#DCD2C2] p-7 md:p-8 bg-[#F7F3EC] lg:sticky lg:top-24">
                <h2 className="font-serif text-2xl">
                  Resumen del pedido
                </h2>

                <div className="mt-8 space-y-5 text-sm">
                  <div className="flex justify-between text-[#81786C]">
                    <span>Productos</span>
                    <span>{unidades}</span>
                  </div>

                  <div className="flex justify-between text-[#81786C]">
                    <span>Subtotal</span>
                    <span>{formatoPrecio(total)}</span>
                  </div>

                  <div className="border-t border-[#DCD2C2] pt-6 flex justify-between items-center">
                    <span className="font-medium">
                      Total
                    </span>

                    <span className="font-serif text-2xl">
                      {formatoPrecio(total)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => router.push("/checkout")}
                  className="mt-8 w-full bg-[#191919] text-white py-4 text-[10px] tracking-[0.18em] uppercase hover:bg-[#39352F] transition"
                >
                  Finalizar compra
                </button>

                <button
                  onClick={() => router.push("/productos")}
                  className="mt-4 w-full border border-[#DCD2C2] py-4 text-[10px] tracking-[0.18em] uppercase hover:bg-[#EAE2D6] transition"
                >
                  Seguir comprando
                </button>

                <button
                  onClick={clearCart}
                  className="mt-7 w-full text-[10px] tracking-[0.15em] uppercase text-[#81786C] hover:text-black transition"
                >
                  Vaciar carrito
                </button>
              </aside>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
