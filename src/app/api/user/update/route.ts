import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

export async function PUT(req: Request) {
  try {
    const token = req.headers.get('cookie')?.split('token=')[1];

    if (!token) {
      return NextResponse.json({ message: 'No autorizado' }, { status: 401 });
    }

    const decoded: any = jwt.verify(token, process.env.JWT_SECRET!);

    const { name, email, currentPassword, newPassword } = await req.json();

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
    });

    if (!user) {
      return NextResponse.json({ message: 'Usuario no encontrado' }, { status: 404 });
    }

    // Si quiere cambiar contraseña, verificar la actual
    if (newPassword) {
      const valid = await bcrypt.compare(currentPassword, user.password);
      if (!valid) {
        return NextResponse.json(
          { message: 'Contraseña actual incorrecta' },
          { status: 401 }
        );
      }
    }

    const updated = await prisma.user.update({
      where: { id: decoded.id },
      data: {
        name,
        email,
        password: newPassword
          ? await bcrypt.hash(newPassword, 10)
          : user.password,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json(
      { message: 'Error al actualizar usuario' },
      { status: 500 }
    );
  }
}
