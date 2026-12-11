import type { BannerSlide } from "@/components/sections/hero-carousel";

const BACKEND = process.env.BACKEND_URL ?? "http://localhost:8000";

// Shown when there are no active banners in the admin, or the backend is down
const fallbackBanners: BannerSlide[] = [
  { image: "/banners/banner-1.png", alt: "Aurelle Diwali Dhamaka Sale, up to 50% off on protein powders", href: "/products" },
  { image: "/banners/banner-2.jpg", alt: "Aurelle Whey Isolate: 26 g protein per scoop", href: "/products" },
  { image: "/banners/banner-3.jpg", alt: "Aurelle Plant Protein: dairy-free protein from pea and brown rice", href: "/products" },
];

type ApiBanner = {
  image_url: string;
  mobile_image_url: string | null;
  alt: string;
  link_url: string | null;
};

export async function getBanners(): Promise<BannerSlide[]> {
  try {
    const res = await fetch(`${BACKEND}/banners`, { next: { revalidate: 30 } });
    if (!res.ok) return fallbackBanners;
    const rows: ApiBanner[] = await res.json();
    if (rows.length === 0) return fallbackBanners;
    return rows.map((b) => ({
      image: b.image_url,
      mobileImage: b.mobile_image_url ?? undefined,
      alt: b.alt,
      href: b.link_url ?? undefined,
    }));
  } catch {
    return fallbackBanners;
  }
}