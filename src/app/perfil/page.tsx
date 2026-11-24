"use client";

import { useRouter } from "next/navigation";
import "./perfil.css";
import { useEffect, useState } from "react";

export default function PerfilPage() {

  const router = useRouter();

async function cerrarSesion() {
  try {
    const respuesta = await fetch("/api/auth/logout", {
      method: "POST",
    });

    if (!respuesta.ok) {
      throw new Error("No se pudo cerrar la sesión");
    }

    router.replace("/login");
    router.refresh();
  } catch (error) {
    console.error("Error al cerrar sesión:", error);
  }
}
  const [user, setUser] = useState<any>(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    currentPassword: "",
    newPassword: "",
  });

  const [direcciones, setDirecciones] = useState<any[]>([]);
  const [cargandoDirecciones, setCargandoDirecciones] = useState(true);
  const [mostrarFormularioDireccion, setMostrarFormularioDireccion] =
    useState(false);
  const [direccionEditando, setDireccionEditando] = useState<number | null>(
    null
  );

  const [formDireccion, setFormDireccion] = useState({
    alias: "",
    recipientName: "",
    phone: "",
    street: "",
    addressLine2: "",
    city: "",
    province: "",
    postalCode: "",
    country: "España",
  });

  // Cargar perfil y direcciones
  useEffect(() => {
    async function load() {
      try {
        const resUser = await fetch("/api/user");
        const dataUser = await resUser.json();

        setUser(dataUser);

        setForm((prev) => ({
          ...prev,
          name: dataUser.name,
          email: dataUser.email,
        }));

        const resDirecciones = await fetch("/api/direcciones");

        if (!resDirecciones.ok) {
          throw new Error("No se pudieron cargar las direcciones");
        }

        const dataDirecciones = await resDirecciones.json();
        setDirecciones(dataDirecciones);
      } catch (error) {
        console.error(error);
      } finally {
        setCargandoDirecciones(false);
      }
    }

    load();
  }, []);

  // Recargar direcciones
  async function cargarDirecciones() {
    try {
      const res = await fetch("/api/direcciones");

      if (!res.ok) {
        throw new Error("No se pudieron cargar las direcciones");
      }

      const data = await res.json();
      setDirecciones(data);
    } catch (error) {
      console.error(error);
    }
  }

  // Cambiar campos del perfil
  const handleChange = (e: any) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // Guardar perfil
  const handleSubmit = async (e: any) => {
    e.preventDefault();

    const res = await fetch("/api/user/update", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      alert("Perfil actualizado");
      window.location.reload();
    } else {
      const data = await res.json();
      alert(data.message || "No se pudo actualizar el perfil");
    }
  };

  // Editar dirección
  const handleEditarDireccion = (direccion: any) => {
    setDireccionEditando(direccion.id);

    setFormDireccion({
      alias: direccion.alias || "",
      recipientName: direccion.recipientName || "",
      phone: direccion.phone || "",
      street: direccion.street || "",
      addressLine2: direccion.addressLine2 || "",
      city: direccion.city || "",
      province: direccion.province || "",
      postalCode: direccion.postalCode || "",
      country: direccion.country || "España",
    });

    setMostrarFormularioDireccion(true);
  };

  // Eliminar dirección
  const handleEliminarDireccion = async (id: number) => {
    const confirmar = window.confirm(
      "¿Seguro que quieres eliminar esta dirección?"
    );

    if (!confirmar) return;

    try {
      const res = await fetch(`/api/direcciones/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        alert(data.message || "No se pudo eliminar la dirección");
        return;
      }

      setDirecciones((prev) =>
        prev.filter((direccion) => direccion.id !== id)
      );
    } catch (error) {
      console.error(error);
      alert("Error al eliminar la dirección");
    }
  };

  // Establecer dirección predeterminada
  const handleDireccionPredeterminada = async (id: number) => {
    try {
      const res = await fetch(`/api/direcciones/${id}`, {
        method: "PATCH",
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Error al establecer la dirección");
        return;
      }

      await cargarDirecciones();
    } catch (error) {
      console.error(error);
      alert("No se pudo establecer la dirección predeterminada");
    }
  };

  // Guardar nueva o editar dirección
  const handleSubmitDireccion = async (e: any) => {
    e.preventDefault();

    try {
      const url = direccionEditando
        ? `/api/direcciones/${direccionEditando}`
        : "/api/direcciones";

      const metodo = direccionEditando ? "PUT" : "POST";

      const res = await fetch(url, {
        method: metodo,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formDireccion),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Error al guardar la dirección");
        return;
      }

      alert(
        direccionEditando
          ? "Dirección actualizada correctamente"
          : "Dirección guardada correctamente"
      );

      setFormDireccion({
        alias: "",
        recipientName: "",
        phone: "",
        street: "",
        addressLine2: "",
        city: "",
        province: "",
        postalCode: "",
        country: "España",
      });

      setDireccionEditando(null);
      setMostrarFormularioDireccion(false);

      await cargarDirecciones();
    } catch (error) {
      console.error(error);
      alert("No se pudo guardar la dirección");
    }
  };

  // Cancelar formulario de dirección
  const cancelarFormularioDireccion = () => {
    setFormDireccion({
      alias: "",
      recipientName: "",
      phone: "",
      street: "",
      addressLine2: "",
      city: "",
      province: "",
      postalCode: "",
      country: "España",
    });

    setDireccionEditando(null);
    setMostrarFormularioDireccion(false);
  };

  if (!user) return <p className="perfil-mensaje">Cargando perfil...</p>;

  return (
    <div className="perfil-page">
      {/* Cabecera */}
      <header className="perfil-header">
        <nav className="perfil-nav">
          <a href="/">INICIO</a>
          <a href="/productos">COLECCIÓN</a>
        </nav>

        <a href="/" className="perfil-logo">
          ATELIER
        </a>

       <nav className="perfil-nav">
  <a href="/perfil">PERFIL</a>
  <a href="/pedidos">PEDIDOS</a>

  <button
    type="button"
    className="perfil-cerrar-sesion"
    onClick={cerrarSesion}
  >
    CERRAR SESIÓN
  </button>
</nav>
      </header>

      {/* Encabezado */}
      <section className="perfil-encabezado">
        <p className="perfil-etiqueta">ATELIER · CUENTA PERSONAL</p>

        <h1 className="perfil-titulo">Mi perfil</h1>

        <p className="perfil-subtitulo">
          Gestiona tu información personal y tus direcciones.
        </p>
      </section>

      <main className="perfil-contenido">
        {/* Información personal */}
        <section className="perfil-card">
          <h2>Información personal</h2>

          <form className="perfil-formulario" onSubmit={handleSubmit}>
            <label htmlFor="name">Nombre completo</label>
            <input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Nombre"
              required
            />

            <label htmlFor="email">Correo electrónico</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Email"
              required
            />

            <label htmlFor="currentPassword">
              Contraseña actual (para cambiarla)
            </label>
            <input
              id="currentPassword"
              name="currentPassword"
              type="password"
              value={form.currentPassword}
              onChange={handleChange}
              placeholder="Contraseña actual"
            />

            <label htmlFor="newPassword">Nueva contraseña</label>
            <input
              id="newPassword"
              name="newPassword"
              type="password"
              value={form.newPassword}
              onChange={handleChange}
              placeholder="Nueva contraseña"
            />

            <button type="submit" className="perfil-btn">
              Guardar cambios
            </button>
          </form>
        </section>

        {/* Direcciones */}
        <section className="perfil-card">
          <h2>Mis direcciones</h2>

          {cargandoDirecciones ? (
            <p className="perfil-mensaje">Cargando direcciones...</p>
          ) : direcciones.length === 0 ? (
            <p className="perfil-mensaje">
              Todavía no tienes direcciones guardadas.
            </p>
          ) : (
            <div className="perfil-direcciones">
              {direcciones.map((direccion) => (
                <article className="perfil-direccion" key={direccion.id}>
                  <h3>{direccion.alias}</h3>

                  {direccion.isDefault && (
                    <p className="perfil-direccion-predeterminada">
                      Dirección predeterminada
                    </p>
                  )}

                  <p>{direccion.recipientName}</p>
                  <p>{direccion.phone}</p>
                  <p>{direccion.street}</p>

                  {direccion.addressLine2 && (
                    <p>{direccion.addressLine2}</p>
                  )}

                  <p>
                    {direccion.city}, {direccion.province}
                  </p>

                  <p>
                    {direccion.postalCode}, {direccion.country}
                  </p>

                  <div className="perfil-direccion-acciones">
                    <button
                      type="button"
                      onClick={() => handleEditarDireccion(direccion)}
                    >
                      Editar
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEliminarDireccion(direccion.id)}
                    >
                      Eliminar
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleDireccionPredeterminada(direccion.id)
                      }
                      disabled={direccion.isDefault}
                    >
                      {direccion.isDefault
                        ? "Predeterminada"
                        : "Establecer predeterminada"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Botón añadir */}
          <button
            type="button"
            className="perfil-btn perfil-btn-secundario"
            onClick={() => {
              if (mostrarFormularioDireccion) {
                cancelarFormularioDireccion();
              } else {
                setDireccionEditando(null);
                setFormDireccion({
                  alias: "",
                  recipientName: "",
                  phone: "",
                  street: "",
                  addressLine2: "",
                  city: "",
                  province: "",
                  postalCode: "",
                  country: "España",
                });
                setMostrarFormularioDireccion(true);
              }
            }}
          >
            {mostrarFormularioDireccion
              ? "Cancelar"
              : "+ Añadir dirección"}
          </button>

          {/* Formulario de dirección */}
          {mostrarFormularioDireccion && (
            <form
              onSubmit={handleSubmitDireccion}
              className="perfil-formulario"
            >
              <h3>
                {direccionEditando
                  ? "Editar dirección"
                  : "Nueva dirección"}
              </h3>

              <label htmlFor="alias">Alias</label>
              <input
                id="alias"
                name="alias"
                value={formDireccion.alias}
                onChange={(e) =>
                  setFormDireccion({
                    ...formDireccion,
                    alias: e.target.value,
                  })
                }
                placeholder="Casa, trabajo..."
                required
              />

              <label htmlFor="recipientName">Destinatario</label>
              <input
                id="recipientName"
                name="recipientName"
                value={formDireccion.recipientName}
                onChange={(e) =>
                  setFormDireccion({
                    ...formDireccion,
                    recipientName: e.target.value,
                  })
                }
                placeholder="Nombre del destinatario"
                required
              />

              <label htmlFor="phone">Teléfono</label>
              <input
                id="phone"
                name="phone"
                value={formDireccion.phone}
                onChange={(e) =>
                  setFormDireccion({
                    ...formDireccion,
                    phone: e.target.value,
                  })
                }
                placeholder="Teléfono"
                required
              />

              <label htmlFor="street">Dirección</label>
              <input
                id="street"
                name="street"
                value={formDireccion.street}
                onChange={(e) =>
                  setFormDireccion({
                    ...formDireccion,
                    street: e.target.value,
                  })
                }
                placeholder="Calle y número"
                required
              />

              <label htmlFor="addressLine2">Complemento</label>
              <input
                id="addressLine2"
                name="addressLine2"
                value={formDireccion.addressLine2}
                onChange={(e) =>
                  setFormDireccion({
                    ...formDireccion,
                    addressLine2: e.target.value,
                  })
                }
                placeholder="Piso, puerta..."
              />

              <label htmlFor="city">Ciudad</label>
              <input
                id="city"
                name="city"
                value={formDireccion.city}
                onChange={(e) =>
                  setFormDireccion({
                    ...formDireccion,
                    city: e.target.value,
                  })
                }
                placeholder="Ciudad"
                required
              />

              <label htmlFor="province">Provincia</label>
              <input
                id="province"
                name="province"
                value={formDireccion.province}
                onChange={(e) =>
                  setFormDireccion({
                    ...formDireccion,
                    province: e.target.value,
                  })
                }
                placeholder="Provincia"
                required
              />

              <label htmlFor="postalCode">Código postal</label>
              <input
                id="postalCode"
                name="postalCode"
                value={formDireccion.postalCode}
                onChange={(e) =>
                  setFormDireccion({
                    ...formDireccion,
                    postalCode: e.target.value,
                  })
                }
                placeholder="Código postal"
                required
              />

              <label htmlFor="country">País</label>
              <input
                id="country"
                name="country"
                value={formDireccion.country}
                onChange={(e) =>
                  setFormDireccion({
                    ...formDireccion,
                    country: e.target.value,
                  })
                }
                placeholder="País"
                required
              />

              <button type="submit" className="perfil-btn">
                {direccionEditando
                  ? "Actualizar dirección"
                  : "Guardar dirección"}
              </button>

              <button
                type="button"
                className="perfil-btn perfil-btn-secundario"
                onClick={cancelarFormularioDireccion}
              >
                Cancelar
              </button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}