import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verificarAdministrador } from '@/lib/auth';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';
import { unlink } from 'fs/promises';
import { error } from 'console';

export async function GET(
  req: Request,
  { params }: {params: Promise<{id: string}> }
){
  try{

    const auth = await verificarAdministrador(req);

if (!auth.autorizado) {
  return auth.respuesta;
}
    const {id }= await params;
    const productoId = Number(id);

    if (!Number.isInteger(productoId) || productoId<= 0 ){
      return NextResponse.json(
        {message: "ID de producto no  válido" },
        {status: 400}
      );
    }

    const producto = await prisma.product.findUnique({
      where: {id: productoId },
    });

    if(!producto) {
      return NextResponse.json(
        {message: " El producto no existe"},
        {status: 404 }
      );
    }

    return NextResponse.json(producto);
  }catch (error) {
    console.error ("Error al consultar el producto:", error);

    return NextResponse.json(
      {message: "Error al consultar el producto"},
      {status:500 }
    );
  }
}


export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let rutaArchivo: string | null = null;

  try {
    // 1. Comprobar que es administrador
    const auth = await verificarAdministrador(req);

    if (!auth.autorizado) {
      return auth.respuesta;
    }

    // 2. Obtener y validar el ID
    const { id } = await params;
    const productoId = Number(id);

    if (!Number.isInteger(productoId) || productoId <= 0) {
      return NextResponse.json(
        { message: 'ID de producto no válido' },
        { status: 400 }
      );
    }

    // 3. Comprobar que el producto existe
    const productoExistente = await prisma.product.findUnique({
      where: { id: productoId },
    });

    if (!productoExistente) {
      return NextResponse.json(
        { message: 'El producto no existe' },
        { status: 404 }
      );
    }

    // 4. Recibir los datos del formulario
    const body = await req.formData();

    const name = body.get('name');
    const slug = body.get('slug');
    const description = body.get('description');
    const priceTexto = body.get('price');
    const stockTexto = body.get('stock');
    const categoryTexto = body.get('categoryId');
    const image = body.get('image');

    const price = Number(priceTexto);
    const stock = Number(stockTexto);

    const categoryId =
      typeof categoryTexto === 'string' && categoryTexto.trim() !== ''
        ? Number(categoryTexto)
        : null;

    // 5. Validar los datos
    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof slug !== 'string' ||
      !slug.trim() ||
      typeof description !== 'string' ||
      !description.trim() ||
      typeof priceTexto !== 'string' ||
      priceTexto.trim() === '' ||
      !Number.isSafeInteger(price) ||
      price < 0 ||
      typeof stockTexto !== 'string' ||
      stockTexto.trim() === '' ||
      !Number.isInteger(stock) ||
      stock < 0 ||
      (
        categoryId !== null &&
        (!Number.isInteger(categoryId) || categoryId <= 0)
      ) ||
      (
        image !== null &&
        (!(image instanceof File) ||
          image.size === 0 ||
          !image.type.startsWith('image/'))
      )
    ) {
      return NextResponse.json(
        { message: 'Los datos del producto no son válidos' },
        { status: 400 }
      );
    }

    // 6. Conservar la imagen anterior si no se selecciona otra
    let imageUrl = productoExistente.imageUrl;

    const imagenAnterior = productoExistente.imageUrl;

    // 7. Guardar la nueva imagen si se ha seleccionado
    if (image instanceof File) {
      const carpeta = path.join(process.cwd(), 'public', 'uploads');

      await mkdir(carpeta, { recursive: true });

      const extension = path.extname(image.name).toLowerCase();
      const nombreArchivo = `${randomUUID()}${extension}`;

      rutaArchivo = path.join(carpeta, nombreArchivo);

      const bytes = await image.arrayBuffer();
      const buffer = Buffer.from(bytes);

      await writeFile(rutaArchivo, buffer);

      imageUrl = `/uploads/${nombreArchivo}`;
    }

    // 8. Actualizar el producto en PostgreSQL
    const producto = await prisma.product.update({
      where: { id: productoId },
      data: {
        name: name.trim(),
        slug: slug.trim(),
        description: description.trim(),
        price,
        stock,
        imageUrl,
        categoryId,
      },
    });

   if (
  imagenAnterior &&
  imagenAnterior !== imageUrl &&
  imagenAnterior.startsWith('/uploads/')
) {
  const rutaAnterior = path.join(
    process.cwd(),
    'public',
    imagenAnterior.replace(/^\/uploads\//, 'uploads/')
  );

  await unlink(rutaAnterior).catch((error) => {
    console.error('No se pudo eliminar la imagen antigua:', error);
  });
}

    return NextResponse.json(producto);

  } catch (error) {
    // Limpiar el archivo nuevo si falla la actualización
    if (rutaArchivo) {
      const { unlink } = await import('fs/promises');
      await unlink(rutaArchivo).catch(() => {});
    }

    console.error('Error al actualizar el producto:', error);

    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'P2002'
    ) {
      return NextResponse.json(
        { message: 'Ya existe un producto con ese slug' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: 'No se pudieron guardar los cambios' },
      { status: 500 }
    );
  }
}
