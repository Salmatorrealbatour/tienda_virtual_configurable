
"use client";

export default function ProductForm() {
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formulario = event.currentTarget;
    const datos = new FormData(formulario);

    const nombre = datos.get("nombre");
    const precio = datos.get("precio");
    const stock = datos.get("stock");
    const caracteristicas = datos.get("caracteristicas");

    console.log({
      nombre,
      precio,
      stock,
      caracteristicas,
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="nombre">Nombre</label>
      <input type="text" id="nombre" name="nombre" required />

      <label htmlFor="precio">Precio</label>
      <input
        type="number"
        id="precio"
        name="precio"
        step="0.01"
        min="1"
        required
      />

      <label htmlFor="stock">Stock</label>
      <input
        type="number"
        id="stock"
        name="stock"
        min="0"
        step="1"
        required
      />

      <label htmlFor="caracteristicas">Características</label>
      <textarea
        id="caracteristicas"
        name="caracteristicas"
        required
      />

      <label htmlFor="imagen">Imagen</label>
      <input
        type="file"
        id="imagen"
        name="imagen"
        accept="image/*"
        required
      />

      <button type="submit">Crear producto</button>
    </form>
  );
}
