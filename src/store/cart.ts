import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Producto, ProductoCarrito } from "../app/data/productos.ts";

export type ProductoConTalla = Producto & {
  talla: string;
  variantId: number;
  stockTalla: number;
};

export type ItemCarrito = ProductoCarrito & {
  talla: string;
  variantId: number;
  stockTalla: number;
};

interface CartState {
  items: ItemCarrito[];

  addItem: (producto: ProductoConTalla) => void;
  increaseItem: (id: number, talla?: string) => void;
  decreaseItem: (id: number, talla?: string) => void;
  removeItem: (id: number, talla?: string) => void;
  clearCart: () => void;

  getAvailableStock: (producto: Producto) => number;
  totalItems: () => number;
  totalPrice: () => number;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (producto) => {
        if (producto.stockTalla <= 0) return;

        const existente = get().items.find(
          (item) =>
            item.id === producto.id &&
            item.variantId === producto.variantId
        );

        if (existente) {
          if (existente.cantidad >= producto.stockTalla) {
            return;
          }

          set((state) => ({
            items: state.items.map((item) =>
              item.id === producto.id &&
              item.variantId === producto.variantId
                ? { ...item, cantidad: item.cantidad + 1 }
                : item
            ),
          }));

          return;
        }

        set((state) => ({
          items: [
            ...state.items,
            {
              ...producto,
              cantidad: 1,
            },
          ],
        }));
      },

      increaseItem: (id, talla) => {
        const item = get().items.find(
          (producto) =>
            producto.id === id &&
            (talla === undefined || producto.talla === talla)
        );

        if (!item || item.cantidad >= item.stockTalla) return;

        set((state) => ({
          items: state.items.map((producto) =>
            producto.id === id &&
            (talla === undefined || producto.talla === talla)
              ? {
                  ...producto,
                  cantidad: producto.cantidad + 1,
                }
              : producto
          ),
        }));
      },

      decreaseItem: (id, talla) => {
        set((state) => ({
          items: state.items
            .map((item) =>
              item.id === id &&
              (talla === undefined || item.talla === talla)
                ? { ...item, cantidad: item.cantidad - 1 }
                : item
            )
            .filter((item) => item.cantidad > 0),
        }));
      },

      removeItem: (id, talla) => {
        set((state) => ({
          items: state.items.filter(
            (item) =>
              item.id !== id ||
              (talla !== undefined && item.talla !== talla)
          ),
        }));
      },

      clearCart: () => set({ items: [] }),

      getAvailableStock: (producto) => {
        const cantidadEnCarrito = get().items
          .filter((item) => item.id === producto.id)
          .reduce((total, item) => total + item.cantidad, 0);

        return Math.max(0, producto.stock - cantidadEnCarrito);
      },

      totalItems: () =>
        get().items.reduce(
          (total, item) => total + item.cantidad,
          0
        ),

      totalPrice: () =>
        get().items.reduce(
          (total, item) => total + item.precio * item.cantidad,
          0
        ),
    }),
    {
      name: "carrito",
    }
  )
);