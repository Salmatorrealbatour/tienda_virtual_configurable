
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verificarAdministrador } from '@/lib/auth';
import { writeFile, mkdir, unlink } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verificarAdministrador(req);

    if (!auth.autorizado) {
      return auth.respuesta;
    }

    const { id } = await params;
    const productoId = Number(id);

    if (!Number.isInteger(productoId) || productoId <= 0) {
      return NextResponse.json(
        { message: 'ID de producto no válido' },
        { status: 400 }
      );
    }

    const producto = await prisma.product.findUnique({
      where: { id: productoId },
      include: {
        variants: true,
      },
    });

    if (!producto) {
      return NextResponse.json(
        { message: 'El producto no existe' },
        { status: 404 }
      );
    }

    return NextResponse.json(producto);
  } catch (error) {
    console.error('Error al consultar el producto:', error);

    return NextResponse.json(
      { message: 'Error al consultar el producto' },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let rutaArchivo: string | null = null;

  try {
    const auth = await verificarAdministrador(req);

    if (!auth.autorizado) {
      return auth.respuesta;
    }

    const { id } = await params;
    const productoId = Number(id);

    if (!Number.isInteger(productoId) || productoId <= 0) {
      return NextResponse.json(
        { message: 'ID de producto no válido' },
        { status: 400 }
      );
    }

    const productoExistente = await prisma.product.findUnique({
      where: { id: productoId },
    });

    if (!productoExistente) {
      return NextResponse.json(
        { message: 'El producto no existe' },
        { status: 404 }
      );
    }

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
      (
        categoryId !== null &&
        (!Number.isInteger(categoryId) || categoryId <= 0)
      ) ||
      typeof variantsTexto !== 'string' ||
      (
        image !== null &&
        (
          !(image instanceof File) ||
          image.size === 0 ||
          !image.type.startsWith('image/')
        )
      )
    ) {
      return NextResponse.json(
        { message: 'Los datos del producto no son válidos' },
        { status: 400 }
      );
    }

    let variantes: { size: string; stock: number }[];

    try {
      variantes = JSON.parse(variantsTexto);
    } catch {
      return NextResponse.json(
        { message: 'El formato de las tallas no es válido' },
        { status: 400 }
      );
    }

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

    const variantesNormalizadas = variantes.map((v) => ({
      size: v.size.trim().toUpperCase(),
      stock: v.stock,
    }));

    const tallas = variantesNormalizadas.map((v) => v.size);

    if (new Set(tallas).size !== tallas.length) {
      return NextResponse.json(
        { message: 'No puedes añadir una talla más de una vez' },
        { status: 400 }
      );
    }

    const stockTotal = variantesNormalizadas.reduce(
      (total, variante) => total + variante.stock,
      0
    );

    if (!Number.isSafeInteger(stockTotal)) {
      return NextResponse.json(
        { message: 'El stock total no es válido' },
        { status: 400 }
      );
    }

    let imageUrl = productoExistente.imageUrl;
    const imagenAnterior = productoExistente.imageUrl;

    if (image instanceof File) {
      const carpeta = path.join(process.cwd(), 'public', 'uploads');

      await mkdir(carpeta, { recursive: true });

      const extension = path.extname(image.name).toLowerCase();
      const nombreArchivo = `${randomUUID()}${extension}`;

      rutaArchivo = path.join(carpeta, nombreArchivo);

      const bytes = await image.arrayBuffer();
      await writeFile(rutaArchivo, Buffer.from(bytes));

      imageUrl = `/uploads/${nombreArchivo}`;
    }

    const producto = await prisma.$transaction(async (tx) => {
      // Actualizar los datos generales
      await tx.product.update({
        where: { id: productoId },
        data: {
          name: name.trim(),
          slug: slug.trim(),
          description: description.trim(),
          price,
          stock: stockTotal,
          imageUrl,
          categoryId,
        },
      });

      // Consultar las variantes existentes
      const variantesExistentes = await tx.productVariant.findMany({
        where: { productId: productoId },
      });

      // Las variantes que ya no están en el formulario se dejan
      // con stock 0 para conservar referencias de pedidos anteriores
      for (const existente of variantesExistentes) {
        const nueva = variantesNormalizadas.find(
          (v) => v.size === existente.size
        );

        await tx.productVariant.update({
          where: { id: existente.id },
          data: {
            stock: nueva ? nueva.stock : 0,
          },
        });
      }

      // Crear las tallas nuevas que aún no existen
      for (const variante of variantesNormalizadas) {
        const existe = variantesExistentes.some(
          (v) => v.size === variante.size
        );

        if (!existe) {
          await tx.productVariant.create({
            data: {
              productId: productoId,
              size: variante.size,
              stock: variante.stock,
            },
          });
        }
      }

      // Devolver el producto actualizado con sus variantes
      return tx.product.findUnique({
        where: { id: productoId },
        include: {
          variants: true,
        },
      });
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
    if (rutaArchivo) {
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
        { message: 'Ya existe un producto con ese slug o talla' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: 'No se pudieron guardar los cambios' },
      { status: 500 }
    );
  }
}
