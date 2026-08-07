"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";

type ProductFormValues = {
  title: string;
  category: string;
  description: string;
  price: number;
  weightGrams: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  image: string;
  images: string[];
};

const defaultValues: ProductFormValues = {
  title: "",
  category: "",
  description: "",
  price: 0,
  weightGrams: 300,
  lengthCm: 20,
  widthCm: 15,
  heightCm: 15,
  image: "",
  images: [],
};

async function uploadFile(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Falha ao enviar imagem.");
  return data.url;
}

export function ProductForm({
  categories,
  initial,
  productId,
}: {
  categories: string[];
  initial?: Partial<ProductFormValues>;
  productId?: string;
}) {
  const router = useRouter();
  const [values, setValues] = useState<ProductFormValues>({ ...defaultValues, ...initial });
  const [coverUploading, setCoverUploading] = useState(false);
  const [galleryUploading, setGalleryUploading] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleCoverChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setCoverUploading(true);
    try {
      const url = await uploadFile(file);
      setValues((v) => ({ ...v, image: url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao enviar foto de capa.");
    } finally {
      setCoverUploading(false);
      e.target.value = "";
    }
  }

  async function handleGalleryChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setError(null);
    setGalleryUploading(true);
    try {
      const urls = await Promise.all(files.map(uploadFile));
      setValues((v) => ({ ...v, images: [...v.images, ...urls] }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao enviar fotos extras.");
    } finally {
      setGalleryUploading(false);
      e.target.value = "";
    }
  }

  function removeGalleryImage(url: string) {
    setValues((v) => ({ ...v, images: v.images.filter((i) => i !== url) }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!values.title || !values.category || !values.description || !values.image) {
      setError("Preencha título, categoria, descrição e foto de capa.");
      return;
    }
    if (!values.price || values.price <= 0) {
      setError("Preencha um preço válido.");
      return;
    }

    setSaving(true);
    try {
      const url = productId ? `/api/admin/products/${productId}` : "/api/admin/products";
      const method = productId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Não foi possível salvar o produto.");
      router.push("/admin/produtos");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
      <div>
        <label className="text-sm font-medium text-[#5c4630]">Nome do produto</label>
        <input
          value={values.title}
          onChange={(e) => setValues({ ...values, title: e.target.value })}
          placeholder="Ex: Coelhinho de Páscoa em Amigurumi"
          className="mt-1 w-full rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-[#5c4630]">Categoria</label>
        <input
          value={values.category}
          onChange={(e) => setValues({ ...values, category: e.target.value })}
          placeholder="Ex: Bichinhos"
          list="categorias-existentes"
          className="mt-1 w-full rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
        />
        <datalist id="categorias-existentes">
          {categories.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </div>

      <div>
        <label className="text-sm font-medium text-[#5c4630]">Descrição</label>
        <textarea
          value={values.description}
          onChange={(e) => setValues({ ...values, description: e.target.value })}
          rows={4}
          placeholder="Fale um pouco sobre a peça: tamanho, materiais, cores disponíveis..."
          className="mt-1 w-full rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-[#5c4630]">Preço (R$)</label>
        <input
          type="number"
          min={0}
          step="0.01"
          value={values.price || ""}
          onChange={(e) => setValues({ ...values, price: Number(e.target.value) })}
          placeholder="Ex: 89.90"
          className="mt-1 w-40 rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-[#5c4630]">Foto de capa</label>
        <div className="mt-1 flex items-center gap-3">
          {values.image && (
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#f3e6d8]">
              <Image src={values.image} alt="Capa" fill className="object-cover" />
            </div>
          )}
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleCoverChange} />
        </div>
        {coverUploading && <p className="mt-1 text-xs text-[#a08769]">Enviando...</p>}
      </div>

      <div>
        <label className="text-sm font-medium text-[#5c4630]">Fotos extras (galeria)</label>
        <div className="mt-1 flex flex-wrap gap-3">
          {values.images.map((url) => (
            <div key={url} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#f3e6d8]">
              <Image src={url} alt="" fill className="object-cover" />
              <button
                type="button"
                onClick={() => removeGalleryImage(url)}
                className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-white/90 text-xs text-red-700"
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handleGalleryChange}
          className="mt-2"
        />
        {galleryUploading && <p className="mt-1 text-xs text-[#a08769]">Enviando...</p>}
      </div>

      <div>
        <button
          type="button"
          onClick={() => setShowAdvanced((s) => !s)}
          className="text-sm text-[#7a4a2b] hover:underline"
        >
          {showAdvanced ? "Esconder opções avançadas" : "Opções avançadas (peso e tamanho para frete)"}
        </button>
        {showAdvanced && (
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <label className="text-xs text-[#a08769]">Peso (g)</label>
              <input
                type="number"
                min={1}
                value={values.weightGrams}
                onChange={(e) => setValues({ ...values, weightGrams: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-[#a08769]">Comprimento (cm)</label>
              <input
                type="number"
                min={1}
                value={values.lengthCm}
                onChange={(e) => setValues({ ...values, lengthCm: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-[#a08769]">Largura (cm)</label>
              <input
                type="number"
                min={1}
                value={values.widthCm}
                onChange={(e) => setValues({ ...values, widthCm: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-[#a08769]">Altura (cm)</label>
              <input
                type="number"
                min={1}
                value={values.heightCm}
                onChange={(e) => setValues({ ...values, heightCm: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-[#e8d9c8] px-3 py-2 text-sm"
              />
            </div>
          </div>
        )}
      </div>

      {error && <p className="text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        disabled={saving || coverUploading || galleryUploading}
        className="mt-2 self-start rounded-full bg-[#7a4a2b] px-6 py-3 font-medium text-[#fdf8f2] hover:bg-[#653c22] disabled:opacity-60"
      >
        {saving ? "Salvando..." : productId ? "Salvar alterações" : "Criar produto"}
      </button>
    </form>
  );
}
