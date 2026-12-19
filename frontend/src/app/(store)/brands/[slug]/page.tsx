import { notFound } from "next/navigation";
import { brandService } from "@/features/catalog/services/brand.service";
import { BrandHeroBanner } from "@/features/catalog/components/BrandHeroBanner";
import { BrandProductsGrid } from "@/features/catalog/components/BrandProductsGrid";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const brands = await brandService.list();
  const brand = brands.find((b) => b.slug === slug);

  if (!brand) return { title: "Brand not found | TechNova" };

  return {
    title: `${brand.name} | TechNova`,
    description:
      brand.description ?? `Shop official ${brand.name} gear on TechNova.`,
  };
}

export default async function BrandDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const brands = await brandService.list();
  const brand = brands.find((b) => b.slug === slug);

  if (!brand) notFound();

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 pb-24 sm:px-6 lg:px-8 lg:py-10 lg:pb-12">
      <BrandHeroBanner
        name={brand.name}
        logoUrl={brand.logoUrl}
        description={brand.description}
      />

      <BrandProductsGrid brandSlug={brand.slug} />
    </div>
  );
}
