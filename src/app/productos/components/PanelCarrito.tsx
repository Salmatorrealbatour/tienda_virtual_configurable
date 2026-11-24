"use client";

import Link from "next/link";
import ProductoCarrito from "./ProductoCarrito";
import { useCart } from "../../../store/cart";

interface PanelCarritoProps {
  abierto: boolean;
  onCerrar: () => void;
}

export default function PanelCarrito({
  abierto,
  onCerrar,
}: PanelCarritoProps) {
  const carrito = useCart((state) => state.items);
  const clearCart = useCart((state) => state.clearCart);

  if (!abierto) return null;

  const totalProductos = carrito.reduce(
    (total, item) => total + item.cantidad,
    0
  );

  const totalPrecio = carrito.reduce(
    (total, item) => total + item.precio * item.cantidad,
    0
  );

  return (
    <div className="carrito-panel">
      <h2>Mi carrito</h2>

      {carrito.length === 0 ? (
        <p>Tu carrito está vacío.</p>
      ) : (
        <>
          <p>Unidades: {totalProductos}</p>

          <p>
            Total:{" "}
            {totalPrecio.toLocaleString("es-ES", {
              style: "currency",
              currency: "EUR",
            })}
          </p>

          {carrito.map((producto) => (
            <ProductoCarrito
              key={producto.id}
              producto={producto}
            />
          ))}

          <button className="vaciar" onClick={clearCart}>
            Vaciar carrito
          </button>

          <Link href="/carrito" className="finalizar" onClick={onCerrar}>
            Ver carrito
          </Link>
        </>
      )}

      <button className="cerrar-carrito" onClick={onCerrar}>
        Cerrar
      </button>
    </div>
  );
}