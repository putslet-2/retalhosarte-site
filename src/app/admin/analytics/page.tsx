import { prisma } from "@/lib/db";
import { AdminNav } from "@/components/admin/AdminNav";
import { formatPrice } from "@/data/product-types";

export const dynamic = "force-dynamic";

const DAY_MS = 24 * 60 * 60 * 1000;

const STATUS_LABEL: Record<string, string> = {
  pending: "Não pagou ainda",
  rejected: "Pagamento recusado",
};

function toWhatsAppHref(phone: string, name: string) {
  const digits = phone.replace(/\D/g, "");
  const withCountry = digits.startsWith("55") ? digits : `55${digits}`;
  const message = `Oi ${name.split(" ")[0]}! Vi que você deu uma passadinha na Retalhos Arte e queria saber se posso te ajudar a finalizar sua compra 😊`;
  return `https://wa.me/${withCountry}?text=${encodeURIComponent(message)}`;
}

function toEmailHref(email: string, name: string) {
  const subject = "Posso te ajudar a finalizar sua compra? — Retalhos Arte";
  const body = `Oi ${name.split(" ")[0]}!\n\nVi que você deu uma passadinha na Retalhos Arte e queria saber se posso te ajudar a finalizar sua compra :)\n\nQualquer dúvida, é só responder esse e-mail.`;
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function prettifyPath(path: string): string {
  if (path === "/") return "Início";
  if (path.startsWith("/produtos/")) return `Produto: ${path.replace("/produtos/", "")}`;
  if (path === "/produtos") return "Lista de produtos";
  if (path === "/carrinho") return "Carrinho";
  return path;
}

export default async function AdminAnalyticsPage() {
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * DAY_MS);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * DAY_MS);
  const fourteenDaysAgo = new Date(now.getTime() - 14 * DAY_MS);

  const [totalViews, views7d, views30d, recentViews, topPages, leads] = await Promise.all([
    prisma.pageView.count(),
    prisma.pageView.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
    prisma.pageView.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
    prisma.pageView.findMany({
      where: { createdAt: { gte: fourteenDaysAgo } },
      select: { createdAt: true },
    }),
    prisma.pageView.groupBy({
      by: ["path"],
      where: { createdAt: { gte: thirtyDaysAgo } },
      _count: { path: true },
      orderBy: { _count: { path: "desc" } },
      take: 10,
    }),
    prisma.order.findMany({
      where: { status: { in: ["pending", "rejected"] } },
      include: { customer: true, items: true },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
  ]);

  const byDay: { date: string; count: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now.getTime() - i * DAY_MS);
    byDay.push({ date: d.toISOString().slice(0, 10), count: 0 });
  }
  const dayIndex = new Map(byDay.map((d, i) => [d.date, i]));
  for (const v of recentViews) {
    const key = v.createdAt.toISOString().slice(0, 10);
    const idx = dayIndex.get(key);
    if (idx !== undefined) byDay[idx].count++;
  }
  const maxDay = Math.max(1, ...byDay.map((d) => d.count));

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <AdminNav />
      <h1 className="font-serif text-xl font-semibold text-[#5c4630]">Acessos e leads</h1>
      <p className="mt-1 text-sm text-[#7a6249]">
        Contagem simples de visitas ao site (sem cookies, só conta a página) e uma lista de
        quem começou a comprar mas não finalizou.
      </p>

      <div className="mt-6 grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-[#e8d9c8] bg-white p-4 text-center">
          <p className="text-2xl font-semibold text-[#5c4630]">{views7d}</p>
          <p className="text-xs text-[#a08769]">visitas nos últimos 7 dias</p>
        </div>
        <div className="rounded-xl border border-[#e8d9c8] bg-white p-4 text-center">
          <p className="text-2xl font-semibold text-[#5c4630]">{views30d}</p>
          <p className="text-xs text-[#a08769]">nos últimos 30 dias</p>
        </div>
        <div className="rounded-xl border border-[#e8d9c8] bg-white p-4 text-center">
          <p className="text-2xl font-semibold text-[#5c4630]">{totalViews}</p>
          <p className="text-xs text-[#a08769]">desde sempre</p>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-[#e8d9c8] bg-white p-4">
        <h2 className="text-sm font-medium text-[#5c4630]">Visitas por dia (últimos 14 dias)</h2>
        <div className="mt-3 flex items-end gap-1" style={{ height: 80 }}>
          {byDay.map((d) => (
            <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
              <div
                className="w-full rounded-t bg-[#7a4a2b]"
                style={{ height: `${Math.max(4, (d.count / maxDay) * 64)}px` }}
                title={`${d.date}: ${d.count} visita${d.count === 1 ? "" : "s"}`}
              />
              <span className="text-[9px] text-[#a08769]">{d.date.slice(8, 10)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-[#e8d9c8] bg-white p-4">
        <h2 className="text-sm font-medium text-[#5c4630]">
          Páginas mais vistas (últimos 30 dias)
        </h2>
        <ul className="mt-3 flex flex-col gap-2">
          {topPages.map((p) => (
            <li key={p.path} className="flex items-center justify-between text-sm">
              <span className="text-[#7a6249]">{prettifyPath(p.path)}</span>
              <span className="font-medium text-[#5c4630]">{p._count.path}</span>
            </li>
          ))}
          {topPages.length === 0 && (
            <p className="text-sm text-[#a08769]">Ainda sem dados suficientes.</p>
          )}
        </ul>
      </div>

      <div className="mt-6">
        <h2 className="font-serif text-lg font-semibold text-[#5c4630]">
          Leads — quase compraram
        </h2>
        <p className="mt-1 text-sm text-[#7a6249]">
          Gente que preencheu os dados e chegou a ir pro pagamento, mas não finalizou. Vale a
          pena chamar no WhatsApp.
        </p>

        <ul className="mt-4 flex flex-col gap-3">
          {leads.map((order) => (
            <li key={order.id} className="rounded-xl border border-[#e8d9c8] bg-white p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-[#5c4630]">{order.customer.name}</span>
                    <span className="rounded-full bg-[#f3e6d8] px-2 py-0.5 text-xs text-[#7a4a2b]">
                      {STATUS_LABEL[order.status] ?? order.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#a08769]">
                    {order.customer.email} · {order.customer.phone}
                  </p>
                  <p className="mt-1 text-xs text-[#a08769]">
                    {new Date(order.createdAt).toLocaleString("pt-BR")}
                  </p>
                </div>
                <span className="text-lg font-semibold text-[#5c4630]">
                  {formatPrice(order.totalAmount)}
                </span>
              </div>

              <ul className="mt-3 flex flex-col gap-1 border-t border-[#e8d9c8] pt-3 text-sm text-[#7a6249]">
                {order.items.map((item) => (
                  <li key={item.id}>
                    {item.quantity}x {item.title}
                    {item.optionLabel ? ` (${item.optionLabel})` : ""}
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex gap-2">
                <a
                  href={toWhatsAppHref(order.customer.phone, order.customer.name)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block rounded-full bg-[#25D366] px-4 py-1.5 text-sm font-medium text-white hover:opacity-90"
                >
                  Chamar no WhatsApp →
                </a>
                <a
                  href={toEmailHref(order.customer.email, order.customer.name)}
                  className="inline-block rounded-full border border-[#7a4a2b] px-4 py-1.5 text-sm font-medium text-[#7a4a2b] hover:bg-[#f3e6d8]"
                >
                  Mandar e-mail →
                </a>
              </div>
            </li>
          ))}

          {leads.length === 0 && (
            <p className="text-sm text-[#a08769]">Nenhum lead pendente agora — tudo em dia!</p>
          )}
        </ul>
      </div>
    </div>
  );
}
