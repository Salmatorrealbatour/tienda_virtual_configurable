
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

type Producto = {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string | null;
  categoryId: number | null;
};

type Categoria = {
  id: number;
  name: string;
};

export default function EditarProductoPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const id = params.id;

  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    price: '',
    stock: '0',
    imageUrl: '',
    categoryId: '',
  });

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [imagen, setImagen] = useState<File | null>(null);

  // Cargar producto
  useEffect(() => {
    async function cargarProducto() {
      try {
        const res = await fetch(`/api/productos-id/${id}`);

        if (!res.ok) {
          throw new Error('No se pudo cargar el producto.');
        }

        const producto: Producto = await res.json();

        setForm({
          name: producto.name,
          slug: producto.slug,
          description: producto.description,
          price: (producto.price / 100).toFixed(2),
          stock: producto.stock.toString(),
          imageUrl: producto.imageUrl ?? '',
          categoryId: producto.categoryId?.toString() ?? '',
        });
      } catch {
        setError('No se pudieron cargar los datos del producto.');
      } finally {
        setCargando(false);
      }
    }

    cargarProducto();
  }, [id]);

  // Cargar categorías
  useEffect(() => {
    async function cargarCategorias() {
      try {
        const res = await fetch('/api/categorias');

        if (!res.ok) {
          throw new Error('No se pudieron cargar las categorías');
        }

        const data: Categoria[] = await res.json();
        setCategorias(data);
      } catch (error) {
        console.error('Error al cargar categorías:', error);
        setError('No se pudieron cargar las categorías.');
      }
    }

    cargarCategorias();
  }, []);

  // Actualizar campos del formulario
  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  // Guardar cambios
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setGuardando(true);

    if (
      !form.name.trim() ||
      !form.slug.trim() ||
      !form.description.trim()
    ) {
      setError('Completa el nombre, el slug y la descripción.');
      setGuardando(false);
      return;
    }

    const precioEuros = Number(form.price);
    const stock = Number(form.stock);

    if (
      form.price.trim() === '' ||
      !Number.isFinite(precioEuros) ||
      precioEuros < 0
    ) {
      setError('Introduce un precio válido.');
      setGuardando(false);
      return;
    }

    if (
      form.stock.trim() === '' ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      setError('El stock debe ser un entero igual o mayor que cero.');
      setGuardando(false);
      return;
    }

    if (!form.categoryId) {
      setError('Selecciona una categoría.');
      setGuardando(false);
      return;
    }

    try {
      const datos = new FormData();

      datos.append('name', form.name.trim());
      datos.append('slug', form.slug.trim());
      datos.append('description', form.description.trim());
      datos.append(
        'price',
        String(Math.round(precioEuros * 100))
      );
      datos.append('stock', String(stock));
      datos.append('categoryId', form.categoryId);

      if (imagen) {
        datos.append('image', imagen);
      }

      const res = await fetch(`/api/admin/productos/${id}`, {
        method: 'PUT',
        body: datos,
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(
          data?.message ?? 'No se pudieron guardar los cambios.'
        );
      }

      router.push('/admin');
      router.refresh();

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Ha ocurrido un error al guardar.'
      );
    } finally {
      setGuardando(false);
    }
  }

  if (cargando) {
    return <p className="p-6">Cargando producto...</p>;
  }

  return (
    <div className="min-h-screen bg-[#FAFAF9] px-6 py-10">
      <div className="max-w-xl mx-auto bg-white p-6 rounded-xl border border-[#E6E5E1]">

        <h1 className="text-2xl font-semibold text-[#1C1B14] mb-6">
          Editar producto
        </h1>

        {error && (
          <p role="alert" className="mb-4 text-red-600">
            {error}
          </p>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>

          <input
            name="name"
            aria-label="Nombre"
            value={form.name}
            required
            className="w-full border border-[#E6E5E1] rounded-lg p-2"
            onChange={handleChange}
          />

          <input
            name="slug"
            aria-label="Slug"
            value={form.slug}
            required
            className="w-full border border-[#E6E5E1] rounded-lg p-2"
            onChange={handleChange}
          />

          <textarea
            name="description"
            aria-label="Descripción"
            value={form.description}
            required
            className="w-full border border-[#E6E5E1] rounded-lg p-2"
            onChange={handleChange}
          />

          <input
            name="price"
            type="number"
            aria-label="Precio en euros"
            value={form.price}
            min="0"
            step="0.01"
            required
            className="w-full border border-[#E6E5E1] rounded-lg p-2"
            onChange={handleChange}
          />

          <input
            name="stock"
            type="number"
            aria-label="Stock disponible"
            value={form.stock}
            min="0"
            step="1"
            required
            className="w-full border border-[#E6E5E1] rounded-lg p-2"
            onChange={handleChange}
          />

          {/* Imagen del producto */}
          <div>
            <label className="block mb-2 font-medium">
              Imagen del producto
            </label>

            {form.imageUrl && !imagen && (
              <img
                src={form.imageUrl}
                alt="Imagen actual del producto"
                className="mb-3 w-40 h-40 object-cover rounded-lg"
              />
            )}

            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setImagen(e.target.files?.[0] ?? null)
              }
              className="w-full border border-[#E6E5E1] rounded-lg p-2"
            />

            {imagen && (
              <p className="mt-2 text-sm text-gray-500">
                Nueva imagen: {imagen.name}
              </p>
            )}
          </div>

          {/* Categoría del producto */}
          <div>
            <label className="block mb-2 font-medium">
              Categoría
            </label>

            <select
              name="categoryId"
              value={form.categoryId}
              onChange={handleChange}
              required
              className="w-full border border-[#E6E5E1] rounded-lg p-2"
            >
              <option value="">
                Selecciona una categoría
              </option>

              {categorias.map((categoria) => (
                <option
                  key={categoria.id}
                  value={categoria.id}
                >
                  {categoria.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={guardando}
            className="w-full bg-[#F26522] text-white py-2 rounded-lg hover:bg-[#D9571D] disabled:opacity-60"
          >
            {guardando ? 'Guardando...' : 'Guardar cambios'}
          </button>

        </form>
      </div>
    </div>
  );
}
