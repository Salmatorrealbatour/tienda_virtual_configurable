
"use client";
import { useRouter } from "next/navigation";
import { useCart } from "../../store/cart";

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

  const formatoPrecio = (precio: number) =>
    precio.toLocaleString("es-ES", {
      style: "currency",
      currency: "EUR",
    });

  return (
    <div className="min-h-screen bg-[#FAFAF9] px-6 py-10">
      <div className="max-w-3xl mx-auto">

        <h1 className="text-2xl font-semibold text-[#1C1B14] mb-6">
          Carrito de compras
        </h1>

        {items.length === 0 ? (
          <p className="text-[#525049]">
            Tu carrito está vacío.
          </p>
        ) : (
          <>
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-xl shadow-sm border border-[#E6E5E1] p-4 flex justify-between items-center"
                >
                  <div>
                    <h2 className="text-lg font-medium text-[#1C1B14]">
                      {item.nombre}
                    </h2>

                    <p className="text-sm text-[#525049]">
                      Precio: {formatoPrecio(item.precio)}
                    </p>

                    <p className="text-sm text-[#525049]">
                      Cantidad: {item.cantidad}
                    </p>

                    <p className="text-[#F26522] font-semibold">
                      Subtotal: {formatoPrecio(item.precio * item.cantidad)}
                    </p>

                    <div className="flex items-center gap-3 mt-3">
                      <button
                        onClick={() => decreaseItem(item.id)}
                        aria-label="Reducir cantidad"
                      >
                        −
                      </button>

                      <span>{item.cantidad}</span>

                      <button
                        onClick={() => increaseItem(item.id)}
                        disabled={item.cantidad >= item.stock}
                        aria-label="Aumentar cantidad"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-sm text-red-600 hover:text-red-800"
                  >
                    Eliminar
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-white rounded-xl shadow-sm border border-[#E6E5E1]">
              <p className="text-lg font-semibold text-[#1C1B14]">
                Total: {formatoPrecio(total)}
              </p>

              <button
                onClick={clearCart}
                className="mt-4 w-full rounded-lg bg-[#F26522] text-white py-2 text-sm font-medium hover:bg-[#D9571D] transition"
              >
                Vaciar carrito
              </button>

            <button
  onClick={() => router.push("/checkout")}
  className="mt-3 w-full rounded-lg bg-[#29231F] text-white py-2 text-sm font-medium"
>
  Continuar con la compra
</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
