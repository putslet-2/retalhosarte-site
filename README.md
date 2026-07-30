# Retalhos & Arte — site + loja online

Site para venda dos amigurumis (bichinhos, bonecos e presépios de crochê),
com catálogo de produtos e checkout via Mercado Pago (Pix, cartão e boleto).

## Rodando localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) (se a porta 3000 estiver
ocupada por outro projeto, o Next avisa no terminal qual porta ele usou).

## Como os produtos foram carregados

Os 29 produtos do catálogo vieram das planilhas que o Mercado Livre gera em
"Anunciar em lote" (`Anuncios-*.xlsx` e `Fichas_tecnicas-*.xlsx`). Os dados
brutos processados estão em [`src/data/products-raw.json`](src/data/products-raw.json)
e o catálogo final (com descrições e categorias) em
[`src/data/products.ts`](src/data/products.ts).

**O que falta preencher:**

- **Fotos reais.** A maioria dos produtos ainda usa um desenho placeholder
  (`public/products/placeholder.svg`) porque as planilhas do Mercado Livre não
  trazem as imagens. Já adicionei 2 fotos reais que encontramos soltas no
  computador (`presepio-em-amigurumi-4-pecas.png` e `girafinha-em-amigurumi.png`
  — **vale confirmar se essas fotos são realmente desses dois produtos**, foi um
  chute com base na aparência). Para adicionar o restante das fotos:
  1. Coloque os arquivos de imagem em `public/products/` (ex:
     `emilia-em-amigurumi.jpg`).
  2. Em `src/data/products.ts`, adicione uma linha no objeto `realImagesBySlug`
     apontando o `slug` do produto para o arquivo certo.
- **Descrições reais.** As descrições atuais são um texto genérico por
  categoria. Se vocês tiverem descrições mais detalhadas de cada peça, me
  mandem que eu troco.
- **Produtos novos ou descontinuados.** Se a sogra criar produtos novos no
  Mercado Livre, é só gerar a planilha de novo (Mercado Livre > Anúncios >
  Anunciar em lote > Baixar planilha) e me mandar — eu atualizo o catálogo.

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
`/api/webhook/mercadopago` ([src/app/api/webhook/mercadopago/route.ts](src/app/api/webhook/mercadopago/route.ts)).
Hoje essa rota só imprime o resultado no log do servidor — o suficiente para
conferir que a integração funciona, mas **não é o bastante para tocar o
negócio de verdade**. Antes de vender de verdade, vale trocar o `console.log`
por algo como:

- Enviar um e-mail ou mensagem de WhatsApp avisando sobre o novo pedido, ou
- Salvar o pedido em uma planilha (Google Sheets) ou banco de dados simples.

Posso implementar qualquer uma dessas opções — é só decidir qual fica mais
fácil de acompanhar no dia a dia.

## Publicando o site e configurando o domínio (retalhosarte.com.br)

O jeito mais simples de publicar um site Next.js é o [Vercel](https://vercel.com)
(feito pela mesma empresa do Next.js, tem plano gratuito):

1. Suba este projeto para um repositório no GitHub.
2. Em [vercel.com/new](https://vercel.com/new), importe o repositório.
3. Nas configurações do projeto na Vercel, adicione as variáveis de ambiente
   `MP_ACCESS_TOKEN` (com o Access Token de produção) e `NEXT_PUBLIC_SITE_URL`
   (com `https://retalhosarte.com.br`).
4. Depois do primeiro deploy, em Project Settings → Domains, adicione
   `retalhosarte.com.br` e siga as instruções — a Vercel mostra os registros
   DNS (geralmente um registro tipo `A` ou `CNAME`) que precisam ser
   cadastrados onde o domínio foi comprado (Registro.br, GoDaddy, etc.).
5. Volte no painel do Mercado Pago e, se necessário, atualize a URL de
   notificação/callback para usar o domínio final.

Se vocês ainda não compraram o domínio, o [registro.br](https://registro.br)
é o registrador oficial para domínios `.com.br` (~R$40/ano).

## Estrutura do projeto

- `src/data/products.ts` — catálogo de produtos.
- `src/app/produtos` — listagem e página de cada produto.
- `src/app/carrinho` — carrinho de compras (guardado no navegador).
- `src/app/api/checkout` — cria a preferência de pagamento no Mercado Pago.
- `src/app/api/webhook/mercadopago` — recebe a confirmação de pagamento.
- `src/app/checkout/{sucesso,pendente,falha}` — páginas de retorno do checkout.
