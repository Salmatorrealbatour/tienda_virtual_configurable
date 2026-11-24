
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';

export default function EliminarProductoPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [error, setError] = useState('');

  async function handleEliminar() {
    const confirmar = window.confirm(
      '¿Seguro que quieres eliminar este producto?'
    );

    if (!confirmar) return;

    try {
      const res = await fetch(
        `/api/admin/productos/eliminar/${params.id}`,
        { method: 'DELETE' }
      );

      if (res.ok) {
        router.push('/admin');
      } else {
        setError('No se pudo eliminar el producto.');
      }
    } catch {
      setError('No se pudo conectar con el servidor.');
    }
  }

  return (
    <main>
      <h1>Eliminar producto</h1>

      <p>
        ¿Seguro que quieres eliminar el producto con ID {params.id}?
      </p>

      <button onClick={handleEliminar}>
        Confirmar eliminación
      </button>

      <button onClick={() => router.push('/admin')}>
        Cancelar
      </button>

      {error && <p>{error}</p>}
    </main>
  );
}
