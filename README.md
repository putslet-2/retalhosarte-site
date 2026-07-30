# Retalhos & Arte — site + loja online

Site para venda dos amigurumis (bichinhos, bonecos e presépios de crochê),
com catálogo de produtos, banco de dados e checkout via Mercado Pago (Pix,
cartão e boleto).

## Rodando localmente

```bash
npm install
npm run db:migrate   # cria o banco local (só precisa rodar 1x, ou quando o schema mudar)
npm run db:seed      # popula o banco com o catálogo (só adiciona o que ainda não existe)
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) (se a porta 3000 estiver
ocupada por outro projeto, o Next avisa no terminal qual porta ele usou).

## Banco de dados

O site usa [Prisma](https://www.prisma.io) com um banco **SQLite local**
(arquivo `dev.db`, criado automaticamente — não precisa instalar nada). Ele
guarda três coisas:

- **Produtos** (`Product` / `ProductOption` / `ProductImage`) — o catálogo da loja.
- **Clientes** (`Customer`) — nome, e-mail e telefone de quem compra.
- **Pedidos** (`Order` / `OrderItem`) — cada compra feita no site, com status
  do pagamento (`pending`, `approved`, `rejected`, etc.) e os itens comprados.
- **Cupons** (`Coupon`) — códigos de desconto (veja a seção "Cupons de desconto").

O schema fica em [`prisma/schema.prisma`](prisma/schema.prisma).

### Editando produtos sem mexer no código

Rode:

```bash
npm run db:studio
```

Isso abre o **Prisma Studio** (`http://localhost:5555`), uma interface visual
onde dá pra ver, adicionar, editar ou remover produtos, clientes e pedidos
direto no navegador — sem precisar programar. É o jeito mais fácil de manter
o catálogo em dia depois que o site estiver publicado.

### De onde vieram os produtos

Os 29 produtos originais vieram das planilhas que o Mercado Livre gera em
"Anunciar em lote" (`Anuncios-*.xlsx` e `Fichas_tecnicas-*.xlsx`), processadas
e salvas em [`src/data/products-raw.json`](src/data/products-raw.json). O
script [`prisma/seed.ts`](prisma/seed.ts) lê esse arquivo (mais os produtos
adicionados manualmente, como o elefante e o macaquinho) e cria os registros
no banco — **mas só se o produto ainda não existir**, então rodar `npm run
db:seed` de novo nunca sobrescreve edições feitas no Prisma Studio.

Se a Retalhos & Arte cadastrar produtos novos no Mercado Livre no futuro, é só
gerar a planilha de novo (Mercado Livre → Anúncios → Anunciar em lote →
Baixar planilha), me mandar, e eu atualizo o `products-raw.json` e rodo o seed
de novo — só os produtos novos entram, o resto fica como está.

**O que falta preencher:**

- **Fotos reais.** Vários produtos ainda usam um desenho placeholder
  (`public/products/placeholder.svg`). Já tenho fotos reais de 6 produtos
  (presépio de 4 peças, girafinha, girafa da linha safari, leão, elefante e
  macaquinho). Pra adicionar mais: coloque o arquivo em `public/products/` e
  atualize o campo `image` do produto no Prisma Studio (ou no seed, se for
  antes de popular o banco).
- **Descrições reais.** As descrições atuais são um texto genérico por
  categoria — dá pra editar produto por produto no Prisma Studio.
- **Preços estimados.** Elefante e macaquinho foram cadastrados com preço
  estimado (R$150) até a Retalhos & Arte confirmar o valor certo — também dá
  pra ajustar no Prisma Studio.

### Publicando em produção (trocando pra Postgres)

SQLite é ótimo para desenvolver, mas é um arquivo local — não sobrevive num
servidor sem disco persistente como a Vercel. Antes de publicar o site de
verdade, é preciso trocar para um banco Postgres na nuvem (ex:
[Neon](https://neon.com), tem plano gratuito). Isso envolve mais que só trocar
a variável de ambiente — me avise quando for a hora que eu ajusto:

1. `prisma/schema.prisma`: trocar `provider = "sqlite"` para `provider =
   "postgresql"`.
2. `src/lib/db.ts`: trocar o adapter `PrismaBetterSqlite3` para `PrismaPg` (do
   pacote `@prisma/adapter-pg`).
3. Rodar `npx prisma migrate dev` de novo apontando pro banco Postgres, e
   `npm run db:seed` para popular o catálogo lá.
4. Configurar a variável `DATABASE_URL` (connection string do Postgres) tanto
   local quanto no painel da Vercel.

## Cupons de desconto

Já tem um cupom de exemplo: **BEMVINDA10** (10% de desconto, sem validade nem
limite de usos).

Para criar, editar ou desativar cupons, abra o **Prisma Studio** (`npm run
db:studio`) e mexa na tabela `Coupon`:

- `code` — o código que a cliente digita (ex: `NATAL15`). Fica sempre em
  maiúsculas.
- `type` — `percent` (porcentagem) ou `fixed` (valor fixo em reais).
- `value` — `10` em `percent` = 10% de desconto; `10` em `fixed` = R$10 de
  desconto.
- `active` — desmarque pra desativar um cupom sem precisar apagar.
- `maxUses` — limite de vezes que o cupom pode ser usado (deixe vazio para sem
  limite).
- `expiresAt` — data de validade (deixe vazio para não expirar).

O desconto é sempre conferido de novo no servidor na hora de fechar a compra
(o valor que aparece no carrinho é só uma prévia) — então não tem como
"forçar" um desconto maior editando a página no navegador.

## Configurando o Mercado Pago

O checkout usa o **Checkout Pro** do Mercado Pago (Pix, cartão e boleto).

1. Crie/acesse a conta do Mercado Pago que vai receber os pagamentos (pode
   ser a mesma conta que ela já usa para vender no Mercado Livre).
2. Acesse [mercadopago.com.br/developers/panel/app](https://www.mercadopago.com.br/developers/panel/app)
   e crie uma aplicação.
3. Em "Credenciais de teste", copie o **Access Token de teste** (começa com
   `TEST-`).
4. Copie `.env.local.example` para `.env.local` e cole o Access Token em
   `MP_ACCESS_TOKEN`.
5. Rode `npm run dev` e teste uma compra completa — com credenciais de teste,
   o Mercado Pago mostra um checkout de mentirinha onde dá pra "aprovar" ou
   "recusar" o pagamento sem usar dinheiro real.
6. Quando estiver tudo certo, troque pelo **Access Token de produção** (começa
   com `APP_USR-`), tanto localmente quanto nas variáveis de ambiente do
   serviço onde o site for publicado.

### Sobre o webhook (confirmação de pagamento)

Quando um pagamento muda de status, o Mercado Pago chama
`/api/webhook/mercadopago` ([src/app/api/webhook/mercadopago/route.ts](src/app/api/webhook/mercadopago/route.ts)),
que atualiza o status do pedido no banco (`Order.status`) e registra o evento
no log do servidor. Isso já é o suficiente para acompanhar vendas pelo Prisma
Studio, mas se quiser ser avisada na hora (e-mail, WhatsApp), posso adicionar
isso depois.

## Publicando o site e configurando o domínio (retalhosarte.com.br)

O jeito mais simples de publicar um site Next.js é o [Vercel](https://vercel.com)
(feito pela mesma empresa do Next.js, tem plano gratuito):

1. Suba este projeto para um repositório no GitHub.
2. Em [vercel.com/new](https://vercel.com/new), importe o repositório.
3. Nas configurações do projeto na Vercel, adicione as variáveis de ambiente
   `MP_ACCESS_TOKEN` (com o Access Token de produção), `NEXT_PUBLIC_SITE_URL`
   (com `https://retalhosarte.com.br`) e `DATABASE_URL` (connection string do
   Postgres — veja a seção "Banco de dados" acima).
4. Depois do primeiro deploy, em Project Settings → Domains, adicione
   `retalhosarte.com.br` e siga as instruções — a Vercel mostra os registros
   DNS (geralmente um registro tipo `A` ou `CNAME`) que precisam ser
   cadastrados onde o domínio foi comprado (Registro.br, GoDaddy, etc.).
5. Volte no painel do Mercado Pago e, se necessário, atualize a URL de
   notificação/callback para usar o domínio final.

Se vocês ainda não compraram o domínio, o [registro.br](https://registro.br)
é o registrador oficial para domínios `.com.br` (~R$40/ano).

## Estrutura do projeto

- `prisma/schema.prisma` — modelo do banco de dados (produtos, clientes, pedidos).
- `prisma/seed.ts` — popula o banco com o catálogo inicial.
- `src/data/products.ts` — funções que buscam produtos no banco (uso no servidor).
- `src/data/product-types.ts` — tipos e formatação de preço (uso no navegador também).
- `src/lib/db.ts` — conexão com o banco (Prisma Client).
- `src/app/produtos` — listagem e página de cada produto.
- `src/app/carrinho` — carrinho de compras (guardado no navegador).
- `src/lib/coupons.ts` — validação de cupom de desconto (usada pelo carrinho e pelo checkout).
- `src/app/api/checkout` — cria o pedido no banco + a preferência de pagamento no Mercado Pago.
- `src/app/api/webhook/mercadopago` — recebe a confirmação de pagamento e atualiza o pedido.
- `src/app/checkout/{sucesso,pendente,falha}` — páginas de retorno do checkout.
