
"use client";

export default function LogoutButton() {
  async function cerrarSesion() {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (response.ok) {
        window.location.href = "/login";
      }
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
  }

  return (
    <button
      onClick={cerrarSesion}
      className="text-sm hover:underline"
    >
      Cerrar sesión
    </button>
  );
}
