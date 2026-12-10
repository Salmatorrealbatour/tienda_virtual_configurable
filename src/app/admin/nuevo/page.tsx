
'use client';

import { useState, useEffect } from 'react';

const TALLAS_ROPA = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
const TALLAS_CALZADO = Array.from({ length: 15 }, (_, i) =>
  String(i + 34)
);

interface VarianteFormulario {
  talla: string;
  stock: string;
}

export default function NuevoProductoPage() {
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    price: '',
    stock: '0',
    categoryId: '',
  });

  const [error, setError] = useState('');
  const [categorias, setCategorias] = useState<
    { id: number; name: string }[]
  >([]);

  const [imagen, setImagen] = useState<File | null>(null);
  const [tipoTalla, setTipoTalla] = useState<'ropa' | 'calzado'>('ropa');
  const [tallaNueva, setTallaNueva] = useState('');
  const [stockNuevo, setStockNuevo] = useState('0');
  const [variantes, setVariantes] = useState<VarianteFormulario[]>([]);

  const tallasDisponibles =
    tipoTalla === 'ropa' ? TALLAS_ROPA : TALLAS_CALZADO;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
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

  const agregarVariante = () => {
    if (!tallaNueva) {
      setError('Selecciona una talla');
      return;
    }

    if (variantes.some((v) => v.talla === tallaNueva)) {
      setError('Esa talla ya está añadida');
      return;
    }

    setError('');

    setVariantes([
      ...variantes,
      {
        talla: tallaNueva,
        stock: stockNuevo,
      },
    ]);

    setTallaNueva('');
    setStockNuevo('0');
  };

  const cambiarStockVariante = (talla: string, stock: string) => {
    setVariantes((actuales) =>
      actuales.map((v) =>
        v.talla === talla ? { ...v, stock } : v
      )
    );
  };

  const eliminarVariante = (talla: string) => {
    setVariantes((actuales) =>
      actuales.filter((v) => v.talla !== talla)
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!imagen) {
      setError('Selecciona una imagen para el producto');
      return;
    }

    if (variantes.length === 0) {
      setError('Añade al menos una talla con su stock');
      return;
    }

    try {
      const datos = new FormData();

      datos.append('name', form.name);
      datos.append('slug', form.slug);
      datos.append('description', form.description);
      datos.append('price', String(Number(form.price) * 100));

      const stockTotal = variantes.reduce(
        (total, variante) => total + Number(variante.stock),
        0
      );

      datos.append('stock', String(stockTotal));
      datos.append('categoryId', form.categoryId);
      datos.append('variants', JSON.stringify(
        variantes.map((v) => ({
          size: v.talla,
          stock: Number(v.stock),
        }))
      ));

      datos.append('image', imagen);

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
    } catch (error) {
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

          <div>
            <label className="block text-sm font-medium mb-2">
              Tipo de talla
            </label>

            <select
              value={tipoTalla}
              onChange={(e) => {
                setTipoTalla(e.target.value as 'ropa' | 'calzado');
                setTallaNueva('');
              }}
              className="w-full border border-[#E6E5E1] rounded-lg p-2"
            >
              <option value="ropa">Ropa (XS, S, M, L...)</option>
              <option value="calzado">Calzado (36, 37, 38...)</option>
            </select>
          </div>

          <div className="border border-[#E6E5E1] rounded-lg p-4 space-y-3">
            <h2 className="font-semibold">Tallas y stock</h2>

            <div className="flex gap-2">
              <select
                value={tallaNueva}
                onChange={(e) => setTallaNueva(e.target.value)}
                className="flex-1 border border-[#E6E5E1] rounded-lg p-2"
              >
                <option value="">Selecciona talla</option>
                {tallasDisponibles
                  .filter((talla) => !variantes.some((v) => v.talla === talla))
                  .map((talla) => (
                    <option key={talla} value={talla}>
                      {talla}
                    </option>
                  ))}
              </select>

              <input
                type="number"
                min="0"
                step="1"
                value={stockNuevo}
                onChange={(e) => setStockNuevo(e.target.value)}
                className="w-24 border border-[#E6E5E1] rounded-lg p-2"
                placeholder="Stock"
              />

              <button
                type="button"
                onClick={agregarVariante}
                className="bg-[#1C1B14] text-white px-3 rounded-lg"
              >
                Añadir
              </button>
            </div>

            {variantes.map((variante) => (
              <div
                key={variante.talla}
                className="flex items-center justify-between gap-3 border-t pt-3"
              >
                <span className="font-medium w-12">{variante.talla}</span>

                <input
                  type="number"
                  min="0"
                  value={variante.stock}
                  onChange={(e) =>
                    cambiarStockVariante(variante.talla, e.target.value)
                  }
                  className="w-24 border border-[#E6E5E1] rounded-lg p-2"
                />

                <button
                  type="button"
                  onClick={() => eliminarVariante(variante.talla)}
                  className="text-red-600 text-sm"
                >
                  Eliminar
                </button>
              </div>
            ))}

            {variantes.length > 0 && (
              <p className="text-sm text-gray-500">
                Stock total: {variantes.reduce(
                  (total, v) => total + Number(v.stock),
                  0
                )}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Imagen del producto
            </label>

            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImagen(e.target.files?.[0] || null)}
              className="w-full border border-[#E6E5E1] rounded-lg p-2"
              required
            />

            {imagen && (
              <p className="text-sm text-gray-500 mt-2">
                Imagen seleccionada: {imagen.name}
              </p>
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
