
"use client";

import ProductoCard from "./ProductoCard";
import { useEffect, useState } from "react";
import { Producto } from "../../data/productos";

interface CarruselProductosProps {
  productos: Producto[];
  agregarAlCarrito: (producto: Producto) => void;
  quitarDelCarrito: (producto: Producto) => void;
  obtenerStockDisponible: (producto: Producto) => number;
}

export default function CarruselProductos({
  productos,
  agregarAlCarrito,
  quitarDelCarrito,
  obtenerStockDisponible,

}: CarruselProductosProps) {
 

  const [indiceSeleccionado, setIndiceSeleccionado] = useState(0);

useEffect(() => {
  setIndiceSeleccionado(0);
}, [productos]);

function siguienteProducto() {
  setIndiceSeleccionado((indiceActual) =>
    (indiceActual + 1) % productos.length
  );
}

function anteriorProducto() {
  setIndiceSeleccionado((indiceActual) =>
    (indiceActual - 1 + productos.length) % productos.length
  );
}

  if (productos.length === 0) {
  return <p>No hay productos en esta categoría.</p>;
}



 const productoSeleccionado=productos[indiceSeleccionado];



 const indiceAnterior =
 (indiceSeleccionado - 1 + productos.length) % productos.length;

 const indiceSiguiente= 
  (indiceSeleccionado + 1) % productos.length;


   const productoAnterior=productos[indiceAnterior];
 const productoSiguiente = productos[indiceSiguiente];




return (
  <div className="carrusel-productos">

    <button className="flecha-carrusel" onClick={anteriorProducto}>
      ‹
    </button>

    <div className="carrusel-escenario">

      {/* Producto anterior */}
      {productos.length > 1 && (
        <div
          key={`anterior-${indiceAnterior}`}
          className="producto-lateral"
          onClick={anteriorProducto}
        >
          <img
            src={productoAnterior.imagen}
            alt={productoAnterior.nombre}
          />
          <p>{productoAnterior.nombre}</p>
        </div>
      )}

      {/* Producto central */}
      <div
        key={`central-${indiceSeleccionado}`}
        className="producto-central"
      >
       <ProductoCard
  producto={productoSeleccionado}
/>
      </div>

      {/* Producto siguiente */}
      {productos.length > 1 && (
        <div
          key={`siguiente-${indiceSiguiente}`}
          className="producto-lateral"
          onClick={siguienteProducto}
        >
          <img
            src={productoSiguiente.imagen}
            alt={productoSiguiente.nombre}
          />
          <p>{productoSiguiente.nombre}</p>
        </div>
      )}

    </div>

    <button className="flecha-carrusel" onClick={siguienteProducto}>
      ›
    </button>

  </div>
);
}