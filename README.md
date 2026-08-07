# Retalhos Arte — site + loja online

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

O site usa [Prisma](https://www.prisma.io) com um banco **Postgres na nuvem**
(Prisma Postgres, projeto `retalhosarte-site`, região Europa/Frankfurt —
painel em [console.prisma.io](https://console.prisma.io)). Local e produção
usam o mesmo banco por enquanto — dá pra separar depois se fizer sentido. Ele
guarda quatro coisas:

- **Produtos** (`Product` / `ProductOption` / `ProductImage`) — o catálogo da loja.
- **Clientes** (`Customer`) — nome, e-mail e telefone de quem compra.
- **Pedidos** (`Order` / `OrderItem`) — cada compra feita no site, com status
  do pagamento (`pending`, `approved`, `rejected`, etc.) e os itens comprados.
- **Cupons** (`Coupon`) — códigos de desconto (veja a seção "Cupons de desconto").

O schema fica em [`prisma/schema.prisma`](prisma/schema.prisma).

### Editando produtos sem mexer no código

A forma pensada pra quem não programa é a área **`/admin/produtos`** do
próprio site (protegida pela mesma senha de `/admin/pedidos` — veja
`ADMIN_PASSWORD`). Lá dá pra:

- Ver todos os produtos cadastrados
- Criar um produto novo (nome, categoria, descrição, preço, foto de capa,
  fotos extras — tudo direto do celular ou computador, tirando ou escolhendo
  as fotos na hora)
- Editar um produto existente (trocar fotos, preço, descrição...)
- Excluir um produto (só é bloqueado se ele já tiver pedidos associados, pra
  não perder o histórico de vendas)

As fotos são enviadas pro [Vercel Blob](https://vercel.com/docs/vercel-blob)
(armazenamento de arquivos da própria Vercel, já conectado ao projeto — não
precisa configurar nada a mais).

Pra mexer em coisas mais avançadas que essa área não cobre (ex: variações de
preço por tamanho, cupons, editar um pedido), ainda dá pra usar o **Prisma
Studio**:

```bash
npm run db:studio
```

Isso abre uma interface visual (`http://localhost:5555`) com acesso direto ao
banco de dados — mais poderosa, mas exige mais familiaridade técnica.

### De onde vieram os produtos

Os 29 produtos originais vieram das planilhas que o Mercado Livre gera em
"Anunciar em lote" (`Anuncios-*.xlsx` e `Fichas_tecnicas-*.xlsx`), processadas
e salvas em [`src/data/products-raw.json`](src/data/products-raw.json). O
script [`prisma/seed.ts`](prisma/seed.ts) lê esse arquivo (mais os produtos
adicionados manualmente, como o elefante e o macaquinho) e cria os registros
no banco — **mas só se o produto ainda não existir**, então rodar `npm run
db:seed` de novo nunca sobrescreve edições feitas no Prisma Studio.

Se a Retalhos Arte cadastrar produtos novos no Mercado Livre no futuro, é só
gerar a planilha de novo (Mercado Livre → Anúncios → Anunciar em lote →
Baixar planilha), me mandar, e eu atualizo o `products-raw.json` e rodo o seed
de novo — só os produtos novos entram, o resto fica como está.

**Produtos sem foto ficam fora do site.** Combinamos que só entra no catálogo
quem já tem foto real — nada de desenho placeholder. Produtos da planilha do
Mercado Livre que ainda não têm foto ficam listados no `semFotoAindaSlugs`
(início de [`prisma/seed-data.ts`](prisma/seed-data.ts)) — continuam na
planilha original, só não aparecem no site. Assim que a foto chegar, é só
tirar o slug dessa lista e rodar o seed de novo. Para conferir a qualquer
momento quais produtos estão sem foto: `npx tsx prisma/list-placeholder.ts`.

**O que falta:**

- **Descrições reais.** As descrições atuais são um texto genérico por
  categoria ou escritas a partir da foto — dá pra editar produto por produto
  no Prisma Studio.
- **Preços estimados.** Produtos novos (sem código de anúncio do Mercado
  Livre) foram cadastrados com preço estimado (R$150) até a Retalhos Arte
  confirmar o valor certo — também dá pra ajustar no Prisma Studio.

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

## Frete e etiqueta de postagem (Correios via Melhor Envio)

O cálculo de frete e a compra de etiqueta usam a [Melhor Envio](https://melhorenvio.com.br),
que integra com os Correios sem exigir contrato empresarial — só uma conta
grátis (funciona pra quem vende como pessoa física).

### Configurar a conta

1. Crie uma conta em [melhorenvio.com.br](https://melhorenvio.com.br) (ou em
   [sandbox.melhorenvio.com.br](https://sandbox.melhorenvio.com.br) pra testar
   sem gastar dinheiro de verdade).
2. Cadastre o endereço de onde os pacotes saem (endereço de origem).
3. Vá em "Gerar token" (dentro de Aplicativos/Integrações) e gere um token
   pessoal — não precisa do fluxo OAuth completo, esse token já funciona
   direto.
4. Preencha em `.env.local`:
   - `MELHOR_ENVIO_TOKEN`: o token gerado.
   - `MELHOR_ENVIO_SANDBOX`: `true` enquanto usa a conta sandbox, `false`
     quando trocar pro token de produção.
   - `MELHOR_ENVIO_ORIGIN_CEP`: o CEP de origem cadastrado na conta.
   - `MELHOR_ENVIO_ORIGIN_NAME`: o nome de quem envia (aparece na etiqueta).
5. Pra comprar etiquetas de verdade (não só calcular frete), é preciso ter
   saldo na carteira da Melhor Envio — dá pra adicionar saldo com Pix/cartão
   direto no site deles.

### Como funciona no site

- No carrinho, a cliente digita o CEP; o endereço (rua/bairro/cidade/UF) é
  preenchido automaticamente via [ViaCEP](https://viacep.com.br), e o frete
  (PAC/SEDEX) é calculado a partir do peso/dimensões de cada produto
  (`Product.weightGrams/lengthCm/widthCm/heightCm` no banco — ajustável pelo
  Prisma Studio pra peças fora do padrão, como presépios grandes).
- O frete escolhido é somado ao total e cobrado junto no Mercado Pago como um
  item extra ("Frete (PAC)" etc). O preço do frete é sempre recalculado no
  servidor no momento da compra (nunca confiado do navegador), do mesmo jeito
  que já acontece com o preço dos produtos.
- Depois que um pedido é marcado como pago (`status = "approved"`, via
  webhook do Mercado Pago), ele aparece em **`/admin/pedidos`** com um botão
  "Gerar etiqueta". Isso compra o frete de verdade (gasta saldo da carteira
  Melhor Envio), gera a etiqueta pra imprimir e o código de rastreio, que
  ficam salvos no pedido.
- `/admin/pedidos` é protegido por senha (`ADMIN_PASSWORD` em `.env.local`) —
  acesse em `/admin/login`.

## Contas — área interna e login do cliente

Tem dois logins separados no site:

### Área interna (você/sua sogra)

- `/admin/login`, protegida por uma senha única em `ADMIN_PASSWORD` (`.env.local`).
- Dá acesso a `/admin/pedidos`, com todos os pedidos e o botão de gerar etiqueta.
- Não compartilhe essa senha/link publicamente.

### Conta do cliente

- No checkout, além de nome/e-mail/telefone, a cliente cria uma senha. Essa
  senha vale pra sempre naquele e-mail — na próxima compra ela usa a mesma.
- Com essa conta, ela consegue ver o histórico de pedidos e o código de
  rastreio em `/conta/pedidos` (login em `/conta/login`).
- "Esqueci minha senha" (`/conta/esqueci-senha`) manda um link por e-mail via
  Resend — veja a configuração abaixo.
- As senhas são guardadas com hash (scrypt), nunca em texto puro.

### Configurando o envio de e-mail (Resend)

Usado só pra recuperação de senha dos clientes.

1. Crie uma conta grátis em [resend.com](https://resend.com) (o plano free
   cobre bem o volume de uma loja pequena).
2. Em **API Keys**, crie uma chave e cole em `RESEND_API_KEY` no `.env.local`.
3. Por padrão, os e-mails saem de `onboarding@resend.dev` (domínio de teste da
   própria Resend — funciona, mas tem mais chance de cair em spam). Pra usar
   um remetente `@retalhosarte.com.br`, verifique o domínio em
   [resend.com/domains](https://resend.com/domains) (adiciona uns registros de
   DNS — como o domínio já está na Vercel, isso é rápido) e atualize
   `RESEND_FROM_EMAIL`.

## Publicando o site e configurando o domínio (retalhosarte.com.br)

O jeito mais simples de publicar um site Next.js é o [Vercel](https://vercel.com)
(feito pela mesma empresa do Next.js, tem plano gratuito):

1. Suba este projeto para um repositório no GitHub.
2. Em [vercel.com/new](https://vercel.com/new), importe o repositório.
3. Nas configurações do projeto na Vercel, adicione as variáveis de ambiente
   `MP_ACCESS_TOKEN` (com o Access Token de produção), `NEXT_PUBLIC_SITE_URL`
   (com `https://retalhosarte.com.br`) e `DATABASE_URL` (a mesma connection
   string do Postgres que já está em `.env` local — o banco na nuvem já está
   pronto, é só usar a mesma).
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
