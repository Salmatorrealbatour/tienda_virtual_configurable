
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

type Variante = {
  id?: number;
  size: string;
  stock: number;
};

type Producto = {
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string | null;
  categoryId: number | null;
  variants?: Variante[];
};

type Categoria = {
  id: number;
  name: string;
};

const TALLAS_ROPA = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
const TALLAS_CALZADO = Array.from({ length: 15 }, (_, i) =>
  String(i + 34)
);

const TALLAS_DISPONIBLES = [...TALLAS_ROPA, ...TALLAS_CALZADO];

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

  const [variantes, setVariantes] = useState<Variante[]>([]);
  const [tallaNueva, setTallaNueva] = useState('');
  const [stockNuevo, setStockNuevo] = useState('0');

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [imagen, setImagen] = useState<File | null>(null);

  // Stock total calculado a partir de las variantes
  const stockTotal = variantes.reduce(
    (total, variante) => total + variante.stock,
    0
  );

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

        setVariantes(
          (producto.variants ?? []).map((v) => ({
            id: v.id,
            size: v.size,
            stock: v.stock,
          }))
        );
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

  // Añadir talla
  function agregarTalla() {
    setError('');

    if (!tallaNueva) {
      setError('Selecciona una talla.');
      return;
    }

    if (variantes.some((v) => v.size === tallaNueva)) {
      setError('Esta talla ya está añadida.');
      return;
    }

    const stock = Number(stockNuevo);

    if (!Number.isInteger(stock) || stock < 0) {
      setError('El stock debe ser un entero igual o mayor que cero.');
      return;
    }

    setVariantes([
      ...variantes,
      {
        size: tallaNueva,
        stock,
      },
    ]);

    setTallaNueva('');
    setStockNuevo('0');
  }

  // Cambiar stock de una talla
  function cambiarStockTalla(index: number, valor: string) {
    const stock = Number(valor);

    if (!Number.isInteger(stock) || stock < 0) {
      return;
    }

    setVariantes((actuales) =>
      actuales.map((variante, i) =>
        i === index
          ? { ...variante, stock }
          : variante
      )
    );
  }

  // Eliminar talla
  function eliminarTalla(index: number) {
    setVariantes((actuales) =>
      actuales.filter((_, i) => i !== index)
    );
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

    if (
      form.price.trim() === '' ||
      !Number.isFinite(precioEuros) ||
      precioEuros < 0
    ) {
      setError('Introduce un precio válido.');
      setGuardando(false);
      return;
    }

    if (variantes.length === 0) {
      setError('Añade al menos una talla.');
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

      datos.append('stock', String(stockTotal));
      datos.append('categoryId', form.categoryId);

      datos.append(
        'variants',
        JSON.stringify(
          variantes.map((v) => ({
            size: v.size,
            stock: v.stock,
          }))
        )
      );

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

          {/* Stock general calculado */}
          <div>
            <label className="block mb-2 font-medium">
              Stock total
            </label>

            <input
              type="number"
              value={stockTotal}
              readOnly
              className="w-full border border-[#E6E5E1] rounded-lg p-2 bg-gray-100"
            />
          </div>

          {/* Gestión de tallas */}
          <div className="border border-[#E6E5E1] rounded-lg p-4 space-y-4">
            <h2 className="font-semibold text-lg">
              Tallas y stock
            </h2>

            <div className="flex gap-2">
              <select
                value={tallaNueva}
                onChange={(e) => setTallaNueva(e.target.value)}
                className="flex-1 border border-[#E6E5E1] rounded-lg p-2"
              >
                <option value="">Seleccionar talla</option>

                <optgroup label="Ropa">
                  {TALLAS_ROPA.map((talla) => (
                    <option key={talla} value={talla}>
                      {talla}
                    </option>
                  ))}
                </optgroup>

                <optgroup label="Calzado">
                  {TALLAS_CALZADO.map((talla) => (
                    <option key={talla} value={talla}>
                      {talla}
                    </option>
                  ))}
                </optgroup>
              </select>

              <input
                type="number"
                min="0"
                step="1"
                value={stockNuevo}
                onChange={(e) => setStockNuevo(e.target.value)}
                aria-label="Stock de nueva talla"
                className="w-24 border border-[#E6E5E1] rounded-lg p-2"
              />

              <button
                type="button"
                onClick={agregarTalla}
                className="bg-[#F26522] text-white px-4 rounded-lg"
              >
                Añadir
              </button>
            </div>

            {variantes.length === 0 && (
              <p className="text-sm text-gray-500">
                Este producto todavía no tiene tallas configuradas.
              </p>
            )}

            {variantes.map((variante, index) => (
              <div
                key={variante.id ?? variante.size}
                className="flex items-center gap-3 border-b border-[#E6E5E1] pb-3"
              >
                <span className="font-medium flex-1">
                  Talla {variante.size}
                </span>

                <input
                  type="number"
                  min="0"
                  step="1"
                  value={variante.stock}
                  aria-label={`Stock talla ${variante.size}`}
                  onChange={(e) =>
                    cambiarStockTalla(index, e.target.value)
                  }
                  className="w-24 border border-[#E6E5E1] rounded-lg p-2"
                />

                <button
                  type="button"
                  onClick={() => eliminarTalla(index)}
                  className="text-red-600 hover:text-red-800"
                >
                  Eliminar
                </button>
              </div>
            ))}

            <p className="text-sm text-gray-600">
              Stock total: <strong>{stockTotal}</strong>
            </p>
          </div>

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

          {/* Categoría */}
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
