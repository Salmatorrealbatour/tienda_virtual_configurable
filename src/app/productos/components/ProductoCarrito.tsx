
import { useCart } from "../../../store/cart";
import type { ProductoCarrito as ProductoCarritoTipo } from "../../data/productos";

interface ProductoCarritoProps {
  producto: ProductoCarritoTipo;
}

export default function Producto({
  producto,
}: ProductoCarritoProps) {
  // Conectamos las acciones con Zustand
  const increaseItem = useCart((state) => state.increaseItem);
  const decreaseItem = useCart((state) => state.decreaseItem);
  const removeItem = useCart((state) => state.removeItem);

  return (
    <div className="producto-carrito">
      <p>
        {producto.nombre} - {producto.cantidad} unidad(es) -{" "}
        {producto.precio.toLocaleString("es-ES", {
          style: "currency",
          currency: "EUR",
        })} cada una
      </p>

      <button
        onClick={() => increaseItem(producto.id)}
        disabled={producto.cantidad >= producto.stock}
        aria-label={`Aumentar cantidad de ${producto.nombre}`}
      >
        +
      </button>

      <button
        onClick={() => decreaseItem(producto.id)}
        aria-label={`Reducir cantidad de ${producto.nombre}`}
      >
        -
      </button>

      <p>
        Subtotal:{" "}
        {(producto.precio * producto.cantidad).toLocaleString("es-ES", {
          style: "currency",
          currency: "EUR",
        })}
      </p>

      <button onClick={() => removeItem(producto.id)}>
        Quitar
      </button>
    </div>
  );
}
