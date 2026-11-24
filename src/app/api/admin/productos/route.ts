import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verificarAdministrador } from '@/lib/auth';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';

export async function GET (req: Request) { 
  try {
    const auth = await verificarAdministrador(req);

if (!auth.autorizado) {
  return auth.respuesta;
}
    const productos = await prisma.product.findMany({
      orderBy: { id: 'desc' },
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
  try {

    const auth = await verificarAdministrador(req);



    if (!auth.autorizado) {
      return auth.respuesta;
    }
   const body = await req.formData();
const name = body.get('name');
const slug = body.get('slug');
const description = body.get('description');
const price = Number(body.get('price'));
const stock = Number(body.get('stock'));

const categoryTexto = body.get('categoryId');

const categoryId =
  typeof categoryTexto === 'string' && categoryTexto.trim() !== ''
    ? Number(categoryTexto)
    : null;

const image = body.get('image');
    
console.log('DATOS RECIBIDOS:', {
  name,
  slug,
  description,
  price,
  stock,
  categoryId,
  image: image instanceof File
    ? {
        name: image.name,
        size: image.size,
        type: image.type,
      }
    : image,
});
if (
  typeof name !== 'string' ||
  !name.trim() ||
  typeof slug !== 'string' ||
  !slug.trim() ||
  typeof description !== 'string' ||
  !description.trim() ||
  !Number.isSafeInteger(price) ||
  price < 0 ||
  !Number.isInteger(stock) ||
  stock < 0 ||
  !(image instanceof File) ||
  image.size === 0 ||
  !image.type.startsWith('image/') ||
  categoryId === null ||
  !Number.isInteger(categoryId) ||
  categoryId <= 0
) {
  return NextResponse.json(
    { message: 'Los datos del producto o la imagen no son válidos' },
    { status: 400 }
  );
}

const categoriaExiste = await prisma.category.findUnique({
  where: { id: categoryId },
});

if (!categoriaExiste) {
  return NextResponse.json(
    { message: 'La categoría seleccionada no existe' },
    { status: 400 }
  );
}


const carpeta = path.join(process.cwd(), 'public', 'uploads');
await mkdir(carpeta, { recursive: true });

const extension = path.extname(image.name).toLowerCase();
const nombreArchivo = `${randomUUID()}${extension}`;
const rutaArchivo = path.join(carpeta, nombreArchivo);

const bytes = await image.arrayBuffer();
const buffer = Buffer.from(bytes);

await writeFile(rutaArchivo, buffer);

const imageUrl = `/uploads/${nombreArchivo}`;




   const producto = await prisma.product.create({
  data: {
    name: name.trim(),
    slug: slug.trim(),
    description: description.trim(),
    price,
    stock,
    imageUrl,
    categoryId: categoryId,
  },
});

return NextResponse.json(producto, { status: 201 });

  } catch (error) {
    console.error('Error al crear producto:', error);
     if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"

     ){
      return NextResponse.json(
        { message: 'Ya existe un producto con ese slug' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: 'Error al crear el producto' },
      { status: 500 }
    );
  }
}
