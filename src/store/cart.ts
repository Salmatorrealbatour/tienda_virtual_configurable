
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Producto, ProductoCarrito } from "../app/data/productos.ts";

interface CartState {
  items: ProductoCarrito[];

  addItem: (producto: Producto) => void;
  increaseItem: (id: number) => void;
  decreaseItem: (id: number) => void;
  removeItem: (id: number) => void;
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
        const existente = get().items.find(
          (item) => item.id === producto.id
        );

        if (existente) {
          if (existente.cantidad >= producto.stock) {
            return;
          }

          set((state) => ({
            items: state.items.map((item) =>
              item.id === producto.id
                ? { ...item, cantidad: item.cantidad + 1 }
                : item
            ),
          }));

          return;
        }

        if (producto.stock <= 0) return;

        set((state) => ({
          items: [
            ...state.items,
            { ...producto, cantidad: 1 },
          ],
        }));
      },

      increaseItem: (id) => {
        const item = get().items.find(
          (producto) => producto.id === id
        );

        if (!item || item.cantidad >= item.stock) return;

        set((state) => ({
          items: state.items.map((producto) =>
            producto.id === id
              ? { ...producto, cantidad: producto.cantidad + 1 }
              : producto
          ),
        }));
      },

      decreaseItem: (id) => {
        set((state) => ({
          items: state.items
            .map((item) =>
              item.id === id
                ? { ...item, cantidad: item.cantidad - 1 }
                : item
            )
            .filter((item) => item.cantidad > 0),
        }));
      },

      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        }));
      },

      clearCart: () => set({ items: [] }),

      getAvailableStock: (producto) => {
        const item = get().items.find(
          (item) => item.id === producto.id
        );

        return Math.max(0, producto.stock - (item?.cantidad ?? 0));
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
