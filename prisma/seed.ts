import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("Falta configurar DATABASE_URL en el archivo .env");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

// Usuarios de prueba. Las contraseñas solo sirven para desarrollo:
// en una demo pública, defínelas en el .env (SEED_ADMIN_PASSWORD, SEED_USER_PASSWORD).
const ADMIN_EMAIL = "admin@atelier.test";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "Admin12345!";
const USER_EMAIL = "cliente@atelier.test";
const USER_PASSWORD = process.env.SEED_USER_PASSWORD ?? "Cliente12345!";

const categorias = [
  { name: "Calzado", slug: "calzado" },
  { name: "Vestidos", slug: "vestidos" },
  { name: "Accesorios", slug: "accesorios" },
];

// Precios en céntimos. "tallas" vacío = producto sin tallas (usa su propio stock).
const productos = [
  {
    name: "Zapatillas de piel",
    slug: "zapatillas-de-piel",
    description: "Zapatillas de piel con suela de goma, cómodas y resistentes.",
    price: 8900,
    categoria: "calzado",
    tallas: { "36": 4, "37": 6, "38": 8, "39": 8, "40": 5, "41": 3 },
    stock: 0,
  },
  {
    name: "Sandalias planas",
    slug: "sandalias-planas",
    description: "Sandalias planas de cuero para el verano.",
    price: 4500,
    categoria: "calzado",
    tallas: { "36": 5, "37": 5, "38": 6, "39": 6, "40": 4 },
    stock: 0,
  },
  {
    name: "Vestido de lino",
    slug: "vestido-de-lino",
    description: "Vestido midi de lino, ligero y fresco.",
    price: 11900,
    categoria: "vestidos",
    tallas: { S: 6, M: 8, L: 5 },
    stock: 0,
  },
  {
    name: "Vestido camisero",
    slug: "vestido-camisero",
    description: "Vestido camisero con cinturón, para el día a día.",
    price: 7900,
    categoria: "vestidos",
    tallas: { S: 4, M: 6, L: 4 },
    stock: 0,
  },
  {
    name: "Bolso de mano",
    slug: "bolso-de-mano",
    description: "Bolso de mano en piel sintética, con cierre magnético.",
    price: 3500,
    categoria: "accesorios",
    tallas: {},
    stock: 15,
  },
  {
    name: "Cinturón de cuero",
    slug: "cinturon-de-cuero",
    description: "Cinturón de cuero con hebilla metálica.",
    price: 2500,
    categoria: "accesorios",
    tallas: {},
    stock: 20,
  },
];

async function main() {
  console.log("Cargando datos de ejemplo...");

  // Usuarios
  const adminHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const userHash = await bcrypt.hash(USER_PASSWORD, 10);

  await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: { password: adminHash, role: "ADMIN" },
    create: {
      email: ADMIN_EMAIL,
      password: adminHash,
      name: "Administradora",
      role: "ADMIN",
    },
  });

  const cliente = await prisma.user.upsert({
    where: { email: USER_EMAIL },
    update: { password: userHash },
    create: {
      email: USER_EMAIL,
      password: userHash,
      name: "Cliente de prueba",
      role: "USER",
    },
  });

  // Dirección de prueba para poder probar el checkout
  const direccion = await prisma.address.findFirst({
    where: { userId: cliente.id, alias: "Casa" },
  });

  if (!direccion) {
    await prisma.address.create({
      data: {
        userId: cliente.id,
        alias: "Casa",
        recipientName: "Cliente de prueba",
        phone: "600000000",
        street: "Calle de Ejemplo 1",
        city: "Bilbao",
        province: "Bizkaia",
        postalCode: "48001",
        country: "España",
        isDefault: true,
      },
    });
  }

  // Categorías
  const idsCategoria: Record<string, number> = {};

  for (const categoria of categorias) {
    const creada = await prisma.category.upsert({
      where: { slug: categoria.slug },
      update: { name: categoria.name },
      create: categoria,
    });
    idsCategoria[categoria.slug] = creada.id;
  }

  // Productos y tallas
  for (const p of productos) {
    const entradas = Object.entries(p.tallas);

    // Con tallas, el stock del producto es la suma de sus tallas
    const stockTotal =
      entradas.length > 0
        ? entradas.reduce((suma, [, cantidad]) => suma + cantidad, 0)
        : p.stock;

    const datos = {
      name: p.name,
      description: p.description,
      price: p.price,
      categoryId: idsCategoria[p.categoria],
      stock: stockTotal,
      active: true,
    };

    const producto = await prisma.product.upsert({
      where: { slug: p.slug },
      update: datos,
      create: { slug: p.slug, ...datos },
    });

    for (const [size, stock] of entradas) {
      await prisma.productVariant.upsert({
        where: { productId_size: { productId: producto.id, size } },
        update: { stock },
        create: { productId: producto.id, size, stock },
      });
    }
  }

  console.log("Listo.");
  console.log(`Administradora: ${ADMIN_EMAIL}`);
  console.log(`Cliente de prueba: ${USER_EMAIL}`);
}

main()
  .catch((error) => {
    console.error("Error al cargar los datos:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });