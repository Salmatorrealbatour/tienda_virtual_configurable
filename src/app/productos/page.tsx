
"use client";

import "./productos.css";
import { useEffect, useState } from "react";

import ProductoCard from "./components/ProductoCard";
import Header from "../components/Header";

export default function ProductForm() {
  const [productos, setProductos] = useState<any[]>([]);
  const [categorias, setCategorias] = useState<any[]>([]);
  const [categoriaSeleccionada, setCategoriaSeleccionada] =
    useState<number | null>(null);

  // Cargamos productos y categorías desde la API
  useEffect(() => {
    async function cargarProductos() {
      try {
        const res = await fetch("/api/productos");
        const resCategorias = await fetch("/api/categorias");

        if (resCategorias.ok) {
          const dataCategorias = await resCategorias.json();
          setCategorias(dataCategorias);
        }

       if (!res.ok) {
  const errorAPI = await res.json();
  console.error("Error de la API /api/productos:", errorAPI);
  throw new Error(errorAPI.message || "No se pudieron cargar los productos");
}
        const data = await res.json();

        // Adaptamos los productos y sus variantes
        // al formato que utiliza nuestra tienda
        const productosAdaptados = data.map((p: any) => ({
          id: p.id,
          nombre: p.name,
          precio: p.price / 100,
          stock: p.stock,
          caracteristicas: p.description,
          imagen: p.imageUrl || "/productos/bolso.jpg",
          categoryId: p.categoryId,

          // Tallas disponibles de cada producto
          variantes: (p.variants || []).map((v: any) => ({
            id: v.id,
            talla: v.size,
            stock: v.stock,
          })),
        }));

        setProductos(productosAdaptados);
      } catch (error) {
        console.error("Error al cargar los productos:", error);
      }
    }

    cargarProductos();
  }, []);

  // Filtramos los productos por categoría
  const productosFiltrados = productos.filter((producto) => {
    if (categoriaSeleccionada === null) return true;

    return producto.categoryId === categoriaSeleccionada;
  });

  return (
    <main className="catalogo">
      <Header />

      {/* Filtros de categorías */}
      <nav className="categorias" aria-label="Filtrar por categoría">
        <button
          className={
            categoriaSeleccionada === null ? "categoria-activa" : ""
          }
          onClick={() => setCategoriaSeleccionada(null)}
        >
          Todas
        </button>

        {categorias.map((categoria) => (
          <button
            key={categoria.id}
            className={
              categoriaSeleccionada === categoria.id
                ? "categoria-activa"
                : ""
            }
            onClick={() => setCategoriaSeleccionada(categoria.id)}
          >
            {categoria.name}
          </button>
        ))}
      </nav>

      {/* Cuadrícula de productos */}
      <section className="productos" id="coleccion">
        {productosFiltrados.length > 0 ? (
          productosFiltrados.map((producto) => (
            <ProductoCard
              key={producto.id}
              producto={producto}
            />
          ))
        ) : (
          <p className="catalogo-vacio">
            No hay productos en esta categoría.
          </p>
        )}
      </section>
    </main>
  );
}
