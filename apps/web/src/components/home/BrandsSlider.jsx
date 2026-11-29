import Image from "next/image";
import { imageUrl } from "@/lib/utils";

export default function BrandsSlider({ brands = [] }) {
  if (!brands.length) return null;

  return (
    <section className="bg-gray-50 py-12">
      <div className="container-x">
        <h2 className="text-2xl font-bold mb-6 text-center">Our Brands</h2>
        <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
          {brands.map((b) => (
            <div key={b.id} className="relative w-28 h-14 grayscale hover:grayscale-0 transition opacity-70 hover:opacity-100">
              <Image src={imageUrl(b.logoUrl)} alt={b.logoAlt || b.name} fill className="object-contain" sizes="112px" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
