"use client";

import { storeConfig } from "@/store.tsconfig";
import Link from "next/link";
import PanelCarrito from "../productos/components/PanelCarrito";
import { useEffect, useState } from "react";
import { UserRound, ShoppingBag, LogOut, ShieldCheck } from "lucide-react";
import { useCart } from "../../store/cart";

interface Usuario {
  id: number;
  name: string;
  email: string;
  role: string;
}

export default function Header() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);
  const clearCart = useCart((state) => state.clearCart);
  const [carritoAbierto, setCarritoAbierto] = useState(false);

  const totalProductos = useCart((state) =>
    state.items.reduce((total, item) => total + item.cantidad, 0)
  );

  useEffect(() => {
    async function comprobarSesion() {
      try {
        const res = await fetch("/api/user");

        if (!res.ok) {
          setUsuario(null);
          return;
        }

        const data = await res.json();
        setUsuario(data);
      } catch (error) {
        console.error("Error al comprobar la sesión:", error);
        setUsuario(null);
      } finally {
        setCargando(false);
      }
    }

    comprobarSesion();
  }, []);

  async function cerrarSesion() {
    try {
      const res = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!res.ok) {
        throw new Error("No se pudo cerrar la sesión");
      }

      clearCart();
      setUsuario(null);
      window.location.href = "/";
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
  }

  return (
    <header className="w-full bg-[#F5F0E8] border-b border-[#E5DED3]">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 md:py-6 flex flex-wrap items-center justify-between gap-y-3">
        <Link
          href="/"
          className="text-xl md:text-2xl font-serif tracking-[0.25em] text-[#29231F]"
        >
          {storeConfig.name}
        </Link>

        <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 md:gap-8 text-sm tracking-wide text-[#51483F]">
          <Link
            href="/"
            className="transition-colors duration-300 hover:text-[#B77B68]"
          >
            Inicio
          </Link>

          <Link
            href="/productos"
            className="transition-colors duration-300 hover:text-[#B77B68]"
          >
            Colección
          </Link>

          {usuario && (
            <Link
              href="/pedidos"
              className="transition-colors duration-300 hover:text-[#B77B68]"
            >
              Mis pedidos
            </Link>
          )}

          <div className="flex items-center gap-5">
            {!cargando && (
              <>
                {usuario ? (
                  <>
                    <Link
                      href="/perfil"
                      aria-label="Mi perfil"
                      title={`Mi perfil: ${usuario.name}`}
                      className="text-[#29231F] hover:text-[#B77B68] transition-colors"
                    >
                      <UserRound size={21} strokeWidth={1.5} />
                    </Link>

                    {usuario.role === "ADMIN" && (
                      <Link
                        href="/admin"
                        aria-label="Panel de administración"
                        title="Panel de administración"
                        className="text-[#29231F] hover:text-[#B77B68] transition-colors"
                      >
                        <ShieldCheck size={21} strokeWidth={1.5} />
                      </Link>
                    )}

                    <button
                      onClick={cerrarSesion}
                      aria-label="Cerrar sesión"
                      title="Cerrar sesión"
                      className="text-[#29231F] hover:text-[#B77B68] transition-colors"
                    >
                      <LogOut size={21} strokeWidth={1.5} />
                    </button>
                  </>
                ) : (
                  <Link
                    href="/login"
                    aria-label="Iniciar sesión"
                    className="text-[#29231F] hover:text-[#B77B68] transition-colors"
                  >
                    <UserRound size={21} strokeWidth={1.5} />
                  </Link>
                )}
              </>
            )}

            <div className="carrito-contenedor relative">
              <button
                onClick={() => setCarritoAbierto(!carritoAbierto)}
                aria-label="Abrir carrito"
                aria-expanded={carritoAbierto}
                className="relative text-[#29231F] hover:text-[#B77B68] transition-colors"
              >
                <ShoppingBag size={21} strokeWidth={1.5} />

                {totalProductos > 0 && (
                  <span className="absolute -top-2 -right-2 flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-[#29231F] text-white text-[10px]">
                    {totalProductos}
                  </span>
                )}
              </button>

              <PanelCarrito
                abierto={carritoAbierto}
                onCerrar={() => setCarritoAbierto(false)}
              />
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}