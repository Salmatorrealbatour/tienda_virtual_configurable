import Link from "next/link";
import Header from "./components/Header";
import { storeConfig } from "@/store.tsconfig";

export default function ProductHome() {
  return (
    <main className="min-h-screen bg-[#F5F0E8]">
      <Header />

      <section className="grid grid-cols-1 md:grid-cols-[45%_55%] min-h-[700px]">
        {/* Información */}
        <div className="flex flex-col justify-center items-start px-10 md:px-20 py-16 bg-[#F5F0E8]">
          <p className="text-xs tracking-[0.35em] uppercase text-[#8A7563] mb-8">
            La nueva colección
          </p>

          <h1 className="font-serif text-5xl md:text-6xl text-[#29231F] leading-tight mb-6">
            Elegancia sin esfuerzo
          </h1>

          <p className="text-sm text-[#75695E] tracking-wide mb-10">
            Descubre una nueva forma de expresar tu estilo.
          </p>

          <Link
            href="/productos"
            className="bg-[#29231F] text-white px-10 py-4 text-xs tracking-[0.2em] uppercase hover:bg-[#8A7563] transition-colors duration-300"
          >
            Descubrir colección
          </Link>
        </div>

        {/* Fotografía */}
        <div className="min-h-[450px] md:min-h-full">
          <img
            src="/images/hero-fashion.jpg"
            alt={`Colección de moda ${storeConfig.name}`}
            className="w-full h-full object-cover object-center"
          />
        </div>
      </section>
    </main>
  );
}