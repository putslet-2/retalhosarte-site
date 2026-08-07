export type ProductOption = {
  label: string;
  price: number;
  mlItemId: string;
  image: string | null;
};

export type Product = {
  id: string;
  slug: string;
  title: string;
  category: string;
  priceFrom: number;
  priceTo: number;
  options: ProductOption[];
  mlItemId: string;
  image: string;
  /** Fotos extras além da capa (`image`), em ordem de exibição. */
  images: string[];
  description: string;
  weightGrams: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
};

export function formatPrice(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}
