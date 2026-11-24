"use client";

import Link from "next/link";
import { useState } from "react";
import { ShoppingCart } from "lucide-react";
import ProductoCarrito from "./ProductoCarrito";
import { useCart } from "../../../store/cart";

export default function Carrito() {
  const [carritoAbierto, setCarritoAbierto] = useState(false);

  const carrito = useCart((state) => state.items);
  const clearCart = useCart((state) => state.clearCart);

  // Calculamos los totales
  const totalProductos = carrito.reduce(
  (total, item) => total + item.cantidad,
  0
);

const productosDiferentes = carrito.length;

const totalPrecio = carrito.reduce(
  (total, item) => total + item.precio * item.cantidad,
  0
);

  return (
    <div className="carrito-contenedor">
      <button
        className="carrito-icono"
        onClick={() => setCarritoAbierto(!carritoAbierto)}
        aria-label="Abrir carrito"
        aria-expanded={carritoAbierto}
      >
        <ShoppingCart size={24} />

        <span className="carrito-contador">
          {totalProductos}
        </span>
      </button>

      {carritoAbierto && (
        <div className="carrito-panel">
          <h2>Mi carrito</h2>

          {carrito.length === 0 && (
            <p>Tu carrito está vacío.</p>
          )}

          {carrito.length > 0 && (
            <>
              <p>Unidades: {totalProductos}</p>

              <p>Productos diferentes: {productosDiferentes}</p>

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

              <button
                className="vaciar"
                onClick={clearCart}
              >
                Vaciar carrito
              </button>

              <Link href="/checkout" className="finalizar">
                Finalizar compra
              </Link>
            </>
          )}

          <button
            className="cerrar-carrito"
            onClick={() => setCarritoAbierto(false)}
          >
            Cerrar
          </button>
        </div>
      )}
    </div>
  );
}
