
"use client";

import { useEffect, useState, useRef } from "react";

type Producto = {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string | null;
};

export default function FeaturedProducts() {
  const [productos, setProductos] = useState<Producto[]>([]);

  const carruselRef = useRef<HTMLDivElement>(null);

  function moverCarrusel(direccion: "izquierda" | "derecha") {
    carruselRef.current?.scrollBy({
      left: direccion === "derecha" ? 400 : -400,
      behavior: "smooth",
    });
  }

  useEffect(() => {
    const obtenerProductos = async () => {
      try {
        const respuesta = await fetch("/api/productos");

        if (!respuesta.ok) {
          const mensaje = await respuesta.text();
          console.error(
            "Error real de la API:",
            respuesta.status,
            mensaje
          );
          throw new Error("No se pudieron obtener los productos");
        }

        const datos: Producto[] = await respuesta.json();
        setProductos(datos);
      } catch (error) {
        console.error("Error al cargar productos:", error);
      }
    };

    obtenerProductos();
  }, []);

  return (
    <section className="py-20 px-8 md:px-16 bg-white">

      <div className="text-center mb-12">
        <p className="text-xs tracking-[0.3em] text-[#8A7563] uppercase mb-4">
          Selección exclusiva
        </p>

        <h2 className="font-serif text-4xl text-[#29231F]">
          Piezas que hablan por sí solas
        </h2>
      </div>

      <div className="relative">

        {/* Botón anterior */}
        <button
          onClick={() => moverCarrusel("izquierda")}
          aria-label="Productos anteriores"
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-md rounded-full w-10 h-10 flex items-center justify-center hover:bg-[#F5F0E8] transition"
        >
          &#8592;
        </button>

        {/* Contenedor del carrusel */}
        <div
          ref={carruselRef}
          className="flex gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory px-2 pb-4"
        >
          {productos.map((producto) => (
            <div
              key={producto.id}
              className="flex-none w-[80%] sm:w-[45%] lg:w-[calc(25%-18px)] snap-start"
            >
              <img
                src={producto.imageUrl || "/images/hero-fashion.jpg"}
                alt={producto.name}
                className="w-full h-[350px] object-cover"
              />

              <h3 className="mt-4 text-sm text-[#29231F]">
                {producto.name}
              </h3>

              <p className="mt-2 text-sm text-[#75695E]">
                {(producto.price / 100).toFixed(2)} €
              </p>
            </div>
          ))}
        </div>

        {/* Botón siguiente */}
        <button
          onClick={() => moverCarrusel("derecha")}
          aria-label="Productos siguientes"
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white shadow-md rounded-full w-10 h-10 flex items-center justify-center hover:bg-[#F5F0E8] transition"
        >
          &#8594;
        </button>

      </div>
    </section>
  );
}
