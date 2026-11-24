export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
  caracteristicas: string;
  imagen: string;
}

export interface ProductoCarrito extends Producto {
  cantidad: number;
}

export const producto: Producto = {
  id: 1,
  nombre: "Chaqueta de Cuero",
  precio: 58.9,
  stock: 4,
  caracteristicas:
    "Chaqueta de cuero de alta calidad, con diseño moderno y detalles elegantes. Perfecta para cualquier ocasión.",
  imagen: "/productos/chaqueta.jpg",
};

export const producto2: Producto = {
  id: 2,
  nombre: "Zapatillas",
  precio: 39.99,
  stock: 10,
  caracteristicas:
    "Zapatillas deportivas cómodas y ligeras, ideales para correr o hacer ejercicio. Disponibles en varios colores y tallas.",
  imagen: "/productos/zapatillas.jpg",
};

export const producto3: Producto = {
  id: 3,
  nombre: "Bolso",
  precio: 29.99,
  stock: 6,
  caracteristicas:
    "Bolso elegante y práctico para uso diario.",
  imagen: "/productos/bolso.jpg",
};

export const productos: Producto[] = [
  producto,
  producto2,
  producto3,
];