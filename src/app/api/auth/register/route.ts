
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
  try {
    const { email, password, name } = await req.json();

    // 1. Validar los datos recibidos
    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      typeof name !== 'string' ||
      !email.trim() ||
      !name.trim() ||
      password.length < 8 ||
      password.length > 72 ||
      email.length > 254 ||
      name.trim().length > 100 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      return NextResponse.json(
        {
          message: 'Introduce un nombre, correo válido y una contraseña de entre 8 y 72 caracteres',
        },
        { status: 400 }
      );
    }

    // 2. Normalizar el correo
    const emailNormalizado = email.trim().toLowerCase();

    // 3. Comprobar si el usuario ya existe
    const usuarioExistente = await prisma.user.findUnique({
      where: { email: emailNormalizado },
    });

    if (usuarioExistente) {
      return NextResponse.json(
        { message: 'Este correo ya está registrado' },
        { status: 409 }
      );
    }

    // 4. Encriptar la contraseña
    const hashed = await bcrypt.hash(password, 10);

    // 5. Crear el usuario
    const user = await prisma.user.create({
      data: {
        email: emailNormalizado,
        password: hashed,
        name: name.trim(),
      },
    });

    // 6. Responder correctamente
    return NextResponse.json(
      {
        message: 'Cuenta creada correctamente',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error al registrar usuario:', error);

    // 7. Controlar correos duplicados
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'P2002'
    ) {
      return NextResponse.json(
        { message: 'Este correo ya está registrado' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: 'Error al registrar usuario' },
      { status: 500 }
    );
  }
}
