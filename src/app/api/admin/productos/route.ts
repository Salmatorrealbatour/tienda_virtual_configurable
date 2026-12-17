import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verificarAdministrador } from '@/lib/auth';
import { writeFile, mkdir, unlink } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';

export async function GET(req: Request) {
  try {
    const auth = await verificarAdministrador(req);

    if (!auth.autorizado) {
      return auth.respuesta;
    }

    // Por defecto devuelve los productos activos.
    // Con ?estado=archivados devuelve los archivados.
    const { searchParams } = new URL(req.url);
    const archivados = searchParams.get('estado') === 'archivados';

    const productos = await prisma.product.findMany({
      where: { active: !archivados },
      orderBy: { id: 'desc' },
      include: {
        category: true,
        variants: true,
      },
    });

    return NextResponse.json(productos);
  } catch (error) {
    console.error('Error al listar productos:', error);

    return NextResponse.json(
      { message: 'Error al obtener los productos' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  let rutaArchivo: string | null = null;

  try {
    // Comprobar administrador
    const auth = await verificarAdministrador(req);

    if (!auth.autorizado) {
      return auth.respuesta;
    }

    // Recibir datos
    const body = await req.formData();

    const name = body.get('name');
    const slug = body.get('slug');
    const description = body.get('description');
    const priceTexto = body.get('price');
    const categoryTexto = body.get('categoryId');
    const image = body.get('image');
    const variantsTexto = body.get('variants');

    const price = Number(priceTexto);

    const categoryId =
      typeof categoryTexto === 'string' &&
      categoryTexto.trim() !== ''
        ? Number(categoryTexto)
        : null;

    // Validar datos generales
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
      !(image instanceof File) ||
      image.size === 0 ||
      !image.type.startsWith('image/') ||
      categoryId === null ||
      !Number.isInteger(categoryId) ||
      categoryId <= 0 ||
      typeof variantsTexto !== 'string'
    ) {
      return NextResponse.json(
        { message: 'Los datos del producto o la imagen no son válidos' },
        { status: 400 }
      );
    }

    // Parsear variantes
    let variantes: { size: string; stock: number }[];

    try {
      variantes = JSON.parse(variantsTexto);
    } catch {
      return NextResponse.json(
        { message: 'El formato de las tallas no es válido' },
        { status: 400 }
      );
    }

    // Validar variantes
    if (
      !Array.isArray(variantes) ||
      variantes.length === 0 ||
      variantes.some(
        (v) =>
          !v ||
          typeof v.size !== 'string' ||
          !v.size.trim() ||
          !Number.isInteger(v.stock) ||
          v.stock < 0
      )
    ) {
      return NextResponse.json(
        { message: 'Debes añadir tallas válidas con su stock' },
        { status: 400 }
      );
    }

    // Comprobar tallas duplicadas
    const tallas = variantes.map((v) =>
      v.size.trim().toUpperCase()
    );

    if (new Set(tallas).size !== tallas.length) {
      return NextResponse.json(
        { message: 'No puedes añadir una talla más de una vez' },
        { status: 400 }
      );
    }

    // Comprobar categoría
    const categoriaExiste = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!categoriaExiste) {
      return NextResponse.json(
        { message: 'La categoría seleccionada no existe' },
        { status: 400 }
      );
    }

    // Calcular stock total
    const stockTotal = variantes.reduce(
      (total, variante) => total + variante.stock,
      0
    );

    // Guardar imagen
    const carpeta = path.join(process.cwd(), 'public', 'uploads');

    await mkdir(carpeta, { recursive: true });

    const extension = path.extname(image.name).toLowerCase();
    const nombreArchivo = `${randomUUID()}${extension}`;

    rutaArchivo = path.join(carpeta, nombreArchivo);

    const bytes = await image.arrayBuffer();
    const buffer = Buffer.from(bytes);

    await writeFile(rutaArchivo, buffer);

    const imageUrl = `/uploads/${nombreArchivo}`;

    // Crear producto y variantes
    const producto = await prisma.product.create({
      data: {
        name: name.trim(),
        slug: slug.trim(),
        description: description.trim(),
        price,
        stock: stockTotal,
        imageUrl,
        categoryId,

        variants: {
          create: variantes.map((variante) => ({
            size: variante.size.trim().toUpperCase(),
            stock: variante.stock,
          })),
        },
      },
      include: {
        variants: true,
      },
    });

    return NextResponse.json(producto, { status: 201 });
  } catch (error) {
    // Eliminar imagen si falla la creación
    if (rutaArchivo) {
      await unlink(rutaArchivo).catch(() => {});
    }

    console.error('Error al crear producto:', error);

    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'P2002'
    ) {
      return NextResponse.json(
        { message: 'Ya existe un producto con ese slug o talla' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: 'Error al crear el producto' },
      { status: 500 }
    );
  }
}