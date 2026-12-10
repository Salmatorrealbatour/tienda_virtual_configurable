
"use client";

import { useState, useMemo } from "react";
import type { Producto } from "../../data/productos";
import { useCart } from "../../../store/cart";

interface Variante {
  id: number;
  size?: string;
  talla?: string;
  stock: number;
}

interface ProductoConVariantes extends Producto {
  variants?: Variante[];
  variantes?: Variante[];
}

interface ProductoCardProps {
  producto: ProductoConVariantes;
}

export default function ProductoCard({ producto }: ProductoCardProps) {
  const addItem = useCart((state) => state.addItem);
  const decreaseItem = useCart((state) => state.decreaseItem);

  const variantes = useMemo(() => {
    return (producto.variants ?? producto.variantes ?? [])
      .map((v) => ({
        id: v.id,
        talla: (v.size ?? v.talla ?? "").trim().toUpperCase(),
        stock: v.stock,
      }))
      .filter((v) => v.talla !== "");
  }, [producto.variants, producto.variantes]);

  const [tallaSeleccionada, setTallaSeleccionada] = useState("");

  const itemsCarrito = useCart((state) => state.items);

  const varianteSeleccionada =
    variantes.find(
      (v) => v.talla === tallaSeleccionada && v.stock > 0
    ) ??
    variantes.find((v) => v.stock > 0);

  const tallaActual = varianteSeleccionada?.talla ?? "";

  const stockTotal = variantes.reduce(
    (total, variante) => total + variante.stock,
    0
  );

  // Cantidad total del producto en el carrito
  const cantidadTotalCarrito = itemsCarrito
    .filter((item) => item.id === producto.id)
    .reduce((total, item) => total + item.cantidad, 0);

  // Cantidad de la variante seleccionada
  const cantidadEnCarrito = itemsCarrito.find(
    (item) =>
      item.id === producto.id &&
      item.variantId === varianteSeleccionada?.id
  )?.cantidad ?? 0;

  // Stock disponible de la talla seleccionada
  const stockTallaDisponible = Math.max(
    0,
    (varianteSeleccionada?.stock ?? 0) - cantidadEnCarrito
  );

  // Stock general descontando todas las tallas del carrito
  const stockGeneralDisponible = Math.max(
    0,
    stockTotal - cantidadTotalCarrito
  );

  const agotado = stockGeneralDisponible <= 0;

  const tallaAgotada =
    !varianteSeleccionada ||
    stockTallaDisponible <= 0;

  return (
    <article className="producto">
      <div className="producto-imagen">
        <img src={producto.imagen} alt={producto.nombre} />

        {agotado && (
          <span className="producto-agotado">
            Agotado
          </span>
        )}
      </div>

      <div className="producto-info">
        <h2>{producto.nombre}</h2>

        <p className="producto-precio">
          {producto.precio.toLocaleString("es-ES", {
            style: "currency",
            currency: "EUR",
          })}
        </p>

        <p className="producto-stock">
          {stockGeneralDisponible > 0
            ? `${stockGeneralDisponible} unidades disponibles`
            : "Sin existencias"}
        </p>

        <p className="producto-descripcion">
          {producto.caracteristicas}
        </p>

        <div className="producto-tallas">
          <span className="producto-tallas-label">
            Talla
          </span>

          <div className="producto-tallas-opciones">
            {variantes.map((variante) => {
              const cantidadTallaEnCarrito = itemsCarrito.find(
                (item) =>
                  item.id === producto.id &&
                  item.variantId === variante.id
              )?.cantidad ?? 0;

              const stockDisponible =
                variante.stock - cantidadTallaEnCarrito;

              const sinStock = stockDisponible <= 0;

              return (
                <button
                  key={variante.id}
                  type="button"
                  className={
                    tallaActual === variante.talla
                      ? "talla talla-activa"
                      : "talla"
                  }
                  onClick={() =>
                    setTallaSeleccionada(variante.talla)
                  }
                  disabled={variante.stock <= 0}
                  aria-pressed={tallaActual === variante.talla}
                >
                  {sinStock ? (
                    <s>{variante.talla}</s>
                  ) : (
                    variante.talla
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="producto-acciones">
          <button
            className="añadir"
            onClick={() => {
              if (!varianteSeleccionada) return;

              addItem({
                ...producto,
                talla: varianteSeleccionada.talla,
                variantId: varianteSeleccionada.id,
                stockTalla: varianteSeleccionada.stock,
              });
            }}
            disabled={agotado || tallaAgotada}
          >
            {agotado || tallaAgotada
              ? "Sin stock de esta talla"
              : "Añadir al carrito"}
          </button>

          <button
            className="quitar"
            onClick={() =>
              decreaseItem(producto.id, tallaActual)
            }
            disabled={cantidadEnCarrito === 0}
          >
            Quitar
          </button>
        </div>
      </div>
    </article>
  );
}
