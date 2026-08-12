"use client";

import { useMemo, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/data/product-types";

type SortOption = "relevancia" | "menor-preco" | "maior-preco" | "nome";

const SORT_LABELS: Record<SortOption, string> = {
  relevancia: "Relevância",
  "menor-preco": "Menor preço",
  "maior-preco": "Maior preço",
  nome: "Nome (A-Z)",
};

export function ProductFilters({
  products,
  categories,
  initialCategory,
}: {
  products: Product[];
  categories: string[];
  initialCategory?: string;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | null>(initialCategory ?? null);
  const [sort, setSort] = useState<SortOption>("relevancia");

  const filtered = useMemo(() => {
    let list = products;

    if (category) {
      list = list.filter((p) => p.category === category);
    }

    const query = search.trim().toLowerCase();
    if (query) {
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query)
      );
    }

    const sorted = [...list];
    if (sort === "menor-preco") {
      sorted.sort((a, b) => a.priceFrom - b.priceFrom);
    } else if (sort === "maior-preco") {
      sorted.sort((a, b) => b.priceFrom - a.priceFrom);
    } else if (sort === "nome") {
      sorted.sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));
    }

    return sorted;
  }, [products, category, search, sort]);

  return (
    <div>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar produto (ex: coelha, presépio, Natal...)"
          className="w-full rounded-full border border-[#e8d9c8] bg-white px-4 py-2 text-sm sm:max-w-xs"
        />
        <label className="flex items-center gap-2 text-sm text-[#5c4630]">
          Ordenar por
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            className="rounded-full border border-[#e8d9c8] bg-white px-3 py-2 text-sm"
          >
            {Object.entries(SORT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          onClick={() => setCategory(null)}
          className={`rounded-full border px-4 py-2 text-sm ${
            !category
              ? "border-[#7a4a2b] bg-[#7a4a2b] text-[#fdf8f2]"
              : "border-[#e8d9c8] bg-white text-[#5c4630] hover:border-[#7a4a2b]"
          }`}
        >
          Todos
        </button>
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-full border px-4 py-2 text-sm ${
              category === c
                ? "border-[#7a4a2b] bg-[#7a4a2b] text-[#fdf8f2]"
                : "border-[#e8d9c8] bg-white text-[#5c4630] hover:border-[#7a4a2b]"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm text-[#a08769]">
        {filtered.length} produto{filtered.length === 1 ? "" : "s"} encontrado
        {filtered.length === 1 ? "" : "s"}
      </p>

      {filtered.length === 0 ? (
        <p className="mt-10 text-[#7a6249]">
          Nenhum produto encontrado. Tenta buscar por outro nome ou categoria.
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
