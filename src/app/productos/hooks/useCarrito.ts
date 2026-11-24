import { useEffect, useState } from "react";

import {
  Producto,
  ProductoCarrito,
} from "../../data/productos";

export function useCarrito() {
  const [carrito, setCarrito] = useState<ProductoCarrito[]>([]);
  const [cargando, setCargando]= useState(true);
  useEffect(() => {
    const carritoGuardado = localStorage.getItem("carrito");

    if (carritoGuardado) {
      const carritoConvertido = JSON.parse(carritoGuardado);

      setCarrito(carritoConvertido);
    }
    setCargando(false);
  }, []);

  useEffect(() => {
    if(!cargando){
      localStorage.setItem("carrito", JSON.stringify(carrito));
    }
  }, [carrito, cargando]);
 
  const agregarAlCarrito = (producto: Producto) => {
    const productoExiste = carrito.find(
      (item) => item.id === producto.id
    );

    if (productoExiste) {
      if (productoExiste.cantidad < productoExiste.stock) {
        setCarrito((prev) =>
          prev.map((item) =>
            item.id === producto.id
              ? {
                  ...item,
                  cantidad: item.cantidad + 1,
                }
              : item
          )
        );
      } else {
        alert("No hay unidades disponibles");
        return;
      }
    }

    if (!productoExiste) {
      setCarrito((prev) => [
        ...prev,
        {
          ...producto,
          cantidad: 1,
        },
      ]);
    }
  };

  const aumentarCantidad = (producto: ProductoCarrito) => {
    if(producto.cantidad < producto.stock){
      setCarrito((prev) =>
      prev.map((item) => 
        item.id === producto.id
      ?{
        ...item,
        cantidad: item.cantidad + 1,
      }
      : item

      )
    );
    }
  };

  const quitarDelCarrito = (producto: Producto) => {
    const productoExiste = carrito.find(
      (item) => item.id === producto.id
    );

    if (!productoExiste) {
      return;
    }

    if (productoExiste.cantidad > 1) {
      setCarrito((prev) =>
        prev.map((item) =>
          item.id === producto.id
            ? {
                ...item,
                cantidad: item.cantidad - 1,
              }
            : item
        )
      );
    }

    if (productoExiste.cantidad === 1) {
      setCarrito((prev) =>
        prev.filter((item) => item.id !== producto.id)
      );
    }
  };

  const vaciarCarrito = () => {
    setCarrito([]);
  };

  const obtenerStockDisponible = (producto: Producto) => {
  const productoEnCarrito = carrito.find(
      (item) => item.id === producto.id
    );
  
    return (
      producto.stock -
      (productoEnCarrito?.cantidad || 0)
    );
  };

  return {
    carrito,
    agregarAlCarrito,
    aumentarCantidad,
    quitarDelCarrito,
    vaciarCarrito,
    obtenerStockDisponible,
  };
}