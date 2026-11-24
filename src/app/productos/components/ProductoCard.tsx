
import type { Producto } from "../../data/productos";
import { useCart } from "../../../store/cart";

interface ProductoCardProps {
  producto: Producto;
}

export default function ProductoCard({ producto }: ProductoCardProps) {
  // Acciones del carrito global
  const addItem = useCart((state) => state.addItem);
  const decreaseItem = useCart((state) => state.decreaseItem);

  // Consultamos cuántas unidades de este producto hay en el carrito
  const cantidadEnCarrito = useCart(
    (state) =>
      state.items.find((item) => item.id === producto.id)?.cantidad ?? 0
  );

  // Calculamos las existencias disponibles
  const stockDisponible = Math.max(
    0,
    producto.stock - cantidadEnCarrito
  );

  const agotado = stockDisponible <= 0;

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
          {stockDisponible > 0
            ? `${stockDisponible} unidades disponibles`
            : "Sin existencias"}
        </p>

        <p className="producto-descripcion">
          {producto.caracteristicas}
        </p>

        <div className="producto-acciones">
          <button
            className="añadir"
            onClick={() => addItem(producto)}
            disabled={agotado}
          >
            {agotado ? "Agotado" : "Añadir al carrito"}
          </button>

          <button
            className="quitar"
            onClick={() => decreaseItem(producto.id)}
            disabled={cantidadEnCarrito === 0}
          >
            Quitar
          </button>
        </div>
      </div>
    </article>
  );
}
