
'use client';

import { useState, useEffect } from 'react';

export default function NuevoProductoPage() {
  // Datos del formulario
  const [form, setForm] = useState({
  name: '',
  slug: '',
  description: '',
  price: '',
  stock: '0',
  categoryId: '',
});

  // Estado para los mensajes de error
  const [error, setError] = useState('');
      const [categorias, setCategorias] = useState<
  { id: number; name: string }[]
>([]);

const [imagen, setImagen] = useState<File | null>(null);
  // Actualizar los campos del formulario
  const handleChange = (e: any) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

useEffect(() => {
  async function cargarCategorias() {
    try {
      const res = await fetch('/api/categorias');

      if (!res.ok) {
        throw new Error('No se pudieron cargar las categorías');
      }

      const data = await res.json();
      setCategorias(data);
    } catch (error) {
      console.error('Error al cargar categorías:', error);
      setError('No se pudieron cargar las categorías.');
    }
  }

  cargarCategorias();
}, []);

  // Enviar el formulario
  const handleSubmit = async (e: any) => {
    e.preventDefault();
    setError('');

    if (!imagen) {
  setError('Selecciona una imagen para el producto');
  return;
}

    try{
const datos = new FormData();

datos.append('name', form.name);
datos.append('slug', form.slug);
datos.append('description', form.description);
datos.append('price', String(Number(form.price) * 100));
datos.append('stock', String(Number(form.stock)));
datos.append('categoryId', form.categoryId);

if (imagen) {
  datos.append('image', imagen);
}

const res = await fetch('/api/admin/productos', {
  method: 'POST',
  body: datos,
});

const data = await res.json();

if (res.ok) {
  window.location.href = '/admin';
} else {
  setError(data.message || 'Error al crear el producto');
}

    }catch (error) {
      console.error('Error al crear producto:', error);
      setError('No se pudo conectar con el servidor. Inténtalo de nuevo.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF9] px-6 py-10">
      <div className="max-w-xl mx-auto bg-white p-6 rounded-xl border border-[#E6E5E1]">

        <h1 className="text-2xl font-semibold text-[#1C1B14] mb-6">
          Crear producto
        </h1>

        <form className="space-y-4" onSubmit={handleSubmit}>

  

          {/* Mensaje de error */}
          {error && (
            <p className="text-red-600 text-sm font-medium bg-red-50 p-3 rounded-lg">
              {error}
            </p>
          )}

          <input
            name="name"
            placeholder="Nombre"
            className="w-full border border-[#E6E5E1] rounded-lg p-2"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            name="slug"
            placeholder="Slug (camisa-blanca)"
            className="w-full border border-[#E6E5E1] rounded-lg p-2"
            value={form.slug}
            onChange={handleChange}
            required
          />

          <textarea
            name="description"
            placeholder="Descripción"
            className="w-full border border-[#E6E5E1] rounded-lg p-2"
            value={form.description}
            onChange={handleChange}
            required
          />

          <input
            name="price"
            type="number"
            min="0"
            step="0.01"
            placeholder="Precio (ej: 29.99)"
            className="w-full border border-[#E6E5E1] rounded-lg p-2"
            value={form.price}
            onChange={handleChange}
            required
          />

          <input
            name="stock"
            type="number"
            min="0"
            step="1"
            placeholder="Unidades disponibles"
            className="w-full border border-[#E6E5E1] rounded-lg p-2"
            value={form.stock}
            onChange={handleChange}
            required
          />

        <div>
  <label className="block text-sm font-medium mb-2">
    Imagen del producto
  </label>

  <input
    type="file"
    accept="image/*"
    onChange={(e) => {
      setImagen(e.target.files?.[0] || null);
    }}
    className="w-full border border-[#E6E5E1] rounded-lg p-2"
  />

  {imagen && (
    <p className="text-sm text-gray-500 mt-2">
      Imagen seleccionada: {imagen.name}
    </p>
  )}
  {imagen && (
    <img
      src={URL.createObjectURL(imagen)}
      alt="Vista previa de la imagen"
      className="mt-2 w-full h-auto rounded-lg"
    />
  )}
</div>

          <div>
  <label className="block text-sm font-medium mb-2">
    Categoría
  </label>

  <select
    name="categoryId"
    value={form.categoryId}
    onChange={handleChange}
    required
    className="w-full border border-[#E6E5E1] rounded-lg p-2"
  >
    <option value="">Selecciona una categoría</option>

    {categorias.map((categoria) => (
      <option key={categoria.id} value={categoria.id}>
        {categoria.name}
      </option>
    ))}
  </select>
</div>

          <button
            type="submit"
            className="w-full bg-[#F26522] text-white py-2 rounded-lg hover:bg-[#D9571D]"
          >
            Crear producto
          </button>

        </form>
      </div>
    </div>
  );
}