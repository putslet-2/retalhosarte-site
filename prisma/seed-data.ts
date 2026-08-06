import rawProducts from "../src/data/products-raw.json";

type RawOption = { label: string; price: number; mlItemId: string; image?: string };
type RawProduct = {
  slug: string;
  title: string;
  category: string;
  priceFrom: number;
  priceTo: number;
  options: RawOption[];
  mlItemId: string;
};

// Fotos extras (além da capa) para produtos que têm mais de um ângulo disponível.
const extraImagesBySlug: Record<string, string[]> = {
  "boneca-mia-em-amigurumi": [
    "/products/boneca-mia-em-amigurumi-costas.jpg",
    "/products/boneca-mia-em-amigurumi-lado1.jpg",
    "/products/boneca-mia-em-amigurumi-roupas.jpg",
  ],
  "leao-em-amigurumi": [
    "/products/leao-em-amigurumi-lado1.png",
    "/products/leao-em-amigurumi-costas.png",
  ],
  "girafa-da-linha-safari-em-amigurumi": [
    "/products/girafa-da-linha-safari-em-amigurumi-costas.png",
  ],
  "coelha-em-amigurumi": ["/products/coelha-em-amigurumi-costas.jpg"],
  "gatinho-em-amigurumi": [
    "/products/gatinho-em-amigurumi-lado.jpg",
    "/products/gatinho-em-amigurumi-costas.jpg",
  ],
  "coelho-em-amigurumi": [
    "/products/coelho-em-amigurumi-2.jpg",
    "/products/coelho-em-amigurumi-estudio.jpg",
    "/products/coelho-em-amigurumi-3.jpg",
  ],
  "fantoche-girafa-em-amigurumi": ["/products/fantoche-girafa-em-amigurumi-2.jpg"],
  "presepio-em-amigurumi-4-pecas": [
    "/products/presepio-em-amigurumi-4-pecas-vaquinha-detalhe.png",
  ],
  "shrek-em-amigurumi": [
    "/products/shrek-em-amigurumi-costas.jpg",
    "/products/shrek-em-amigurumi-lado.jpg",
  ],
  "coala-em-amigurumi": ["/products/coala-em-amigurumi-lado.jpg"],
  "santo-antonio-em-amigurumi": ["/products/santo-antonio-em-amigurumi-costas.jpg"],
  "cesta-pato-em-amigurumi": [
    "/products/cesta-pato-em-amigurumi-2.jpg",
    "/products/cesta-pato-em-amigurumi-3.jpg",
  ],
  "bichinhos-do-presepio-em-amigurumi-3-pecas": [
    "/products/bichinhos-do-presepio-em-amigurumi-3-pecas-maria.jpg",
  ],
  "sao-francisco-em-amigurumi": ["/products/sao-francisco-em-amigurumi-estudio.jpg"],
  "monge-em-amigurumi": ["/products/monge-em-amigurumi-costas.jpg"],
  "porquinho-em-amigurumi": [
    "/products/porquinho-em-amigurumi-lado.jpg",
    "/products/porquinho-em-amigurumi-costas.jpg",
  ],
  "papai-noel-de-oculos-em-amigurumi": [
    "/products/papai-noel-de-oculos-em-amigurumi-lado.jpg",
    "/products/papai-noel-de-oculos-em-amigurumi-costas.jpg",
  ],
  "menino-ajudante-papai-noel-em-amigurumi": [
    "/products/menino-ajudante-papai-noel-em-amigurumi-costas.jpg",
    "/products/menino-ajudante-papai-noel-em-amigurumi-lado.jpg",
  ],
  "urso-polar-em-amigurumi": [
    "/products/urso-polar-em-amigurumi-costas.jpg",
    "/products/urso-polar-em-amigurumi-lado.jpg",
  ],
  "unicornio-em-amigurumi": [
    "/products/unicornio-em-amigurumi-sentado.jpg",
    "/products/unicornio-em-amigurumi-costas.jpg",
  ],
};

// A planilha do presépio de 4 peças já tinha o burrinho/ovelha/vaquinha como
// variação — essa foto extra mostra o conjunto completo com a vaquinha.
extraImagesBySlug["presepio-em-amigurumi-4-pecas"].push(
  "/products/presepio-em-amigurumi-4-pecas-vaquinha-completo.jpg"
);

const descriptionsByCategory: Record<string, string> = {
  "Presépios":
    "Peça de presépio feita à mão em crochê (técnica amigurumi), com atenção aos detalhes. Feita sob encomenda.",
  Natal:
    "Boneco natalino feito à mão em crochê (técnica amigurumi), macio e cheio de detalhes. Feito sob encomenda.",
  "Bichinhos e Bonecas":
    "Amigurumi feito à mão em crochê, com acabamento cuidadoso e materiais de qualidade. Feito sob encomenda.",
  "Bonecos e Bebês":
    "Boneco de crochê (amigurumi) feito à mão, ideal para presentear ou decorar. Feito sob encomenda.",
  "Pelúcias":
    "Amigurumi fofo feito à mão em crochê, com toque macio e visual encantador. Feito sob encomenda.",
  "Artigos para Bebês":
    "Peça artesanal em crochê pensada com carinho para os pequenos. Feita sob encomenda.",
  Chaveiros:
    "Chaveiro artesanal feito à mão em crochê (amigurumi), um mimo cheio de personalidade. Feito sob encomenda.",
  "Fantoches e Marionetes":
    "Fantoche de mão feito à mão em crochê, com espaço para os dedinhos brincarem de contar histórias. Feito sob encomenda.",
  "Decoração para Casa":
    "Peça decorativa feita à mão em crochê, para deixar a casa com mais charme e aconchego. Feita sob encomenda.",
  Outros: "Peça artesanal feita à mão em crochê (técnica amigurumi). Feita sob encomenda.",
};

const realImagesBySlug: Record<string, string> = {
  "presepio-em-amigurumi-4-pecas": "/products/presepio-em-amigurumi-4-pecas.png",
  "girafinha-em-amigurumi": "/products/girafinha-em-amigurumi.png",
  "girafa-da-linha-safari-em-amigurumi": "/products/girafa-da-linha-safari-em-amigurumi.png",
  "leao-em-amigurumi": "/products/leao-em-amigurumi.png",
  "boneca-mia-em-amigurumi": "/products/boneca-mia-em-amigurumi.jpg",
  "sao-francisco-em-amigurumi": "/products/sao-francisco-em-amigurumi.jpg",
  "bichinhos-do-presepio-em-amigurumi-3-pecas":
    "/products/bichinhos-do-presepio-em-amigurumi-3-pecas.jpg",
  "santo-carlos-acutis-em-amigurumi": "/products/santo-carlos-acutis-em-amigurumi.jpg",
};

// Descrições específicas por produto — têm prioridade sobre o texto genérico
// da categoria. Escritas a partir do título, categoria e variações de cada
// item (ainda não são as descrições reais da Retalhos Arte).
const descriptionsBySlug: Record<string, string> = {
  "panda-em-amigurumi":
    "Panda fofo feito à mão em crochê, disponível nas cores amarela e azul. Uma companhia macia e cheia de charme para o cantinho do bebê. Feito sob encomenda.",
  "boneca-costureira-em-amigurumi":
    "Bonequinha costureira feita à mão em crochê, com todo o carinho de quem também é artesã. Uma peça cheia de personalidade para decorar ou presentear. Feita sob encomenda.",
  "elefante-em-amigurumi":
    "Elefantinho fofo feito à mão em crochê, com orelhas grandes e carinha doce. Uma peça delicada para alegrar o quarto de qualquer criança. Feito sob encomenda. (Preço estimado — a confirmar.)",
  "fofolete-em-amigurumi":
    "Fofolete amigurumi bem simpático, disponível nas cores amarelo e azul. Uma lembrancinha fofa e acessível, ótima para presentear. Feito sob encomenda.",
  "girafinha-em-amigurumi":
    "Girafinha amarela feita à mão em crochê, pequena, fofa e com um docinho laço. Uma companhia charmosa para o dia a dia dos pequenos. Feita sob encomenda.",
  "macaquinho-em-amigurumi":
    "Macaquinho feito à mão em crochê, com direito a bananinha na mão e um jeito super travesso. Uma peça cheia de graça para colecionar ou presentear. Feito sob encomenda. (Preço estimado — a confirmar.)",
  "nossa-senhora-aparecida-em-amigurumi":
    "Nossa Senhora Aparecida em crochê, feita à mão com muito cuidado e devoção. Uma peça delicada para presentear ou ter na sua casa de oração. Feita sob encomenda.",
  "nossa-senhora-de-fatima-em-amigurumi":
    "Nossa Senhora de Fátima em crochê, feita à mão com atenção aos detalhes. Um presente especial para quem é devoto ou para abençoar um novo lar. Feita sob encomenda.",
  "olaf-em-amigurumi-boneco-de-neve-frozen-26-cm-feito-a-mao":
    "Boneco de neve inspirado no Olaf de Frozen, feito à mão em crochê com 26 cm de altura. Puro carisma para fãs do filme, crianças e adultos. Feito sob encomenda.",
  "santo-carlos-acutis-em-amigurumi":
    "Santo Carlos Acutis em crochê, feito à mão com cabelo cacheado e um sorriso doce. Uma peça especial para quem acompanha a devoção ao beato. Feita sob encomenda.",
  "sao-francisco-em-amigurumi":
    "São Francisco de Assis em crochê, feito à mão com hábito marrom, terço e seus bichinhos — os pássaros e o cachorrinho fiel ao seu lado. Uma peça cheia de significado para os devotos do santo. Feita sob encomenda.",
  "zebrinha-em-amigurumi":
    "Zebrinha listrada feita à mão em crochê, pequena e cheia de charme. Uma companhia divertida para compor a coleção safari dos pequenos. Feita sob encomenda.",
  "boneca-mia-em-amigurumi":
    "Boneca Mia feita à mão em crochê, com carinha delicada e roupinha cheia de detalhes. Uma boneca moderna, pensada para brincar e também para decorar. Feita sob encomenda.",
  "casal-de-vovo-e-vovo-em-amigurumi":
    "Casal de vovô e vovó em crochê, feitos à mão com muito carinho — um par perfeito para presentear os avós ou eternizar essa fase tão especial da família. Feito sob encomenda.",
  "emilia-em-amigurumi":
    "Emília, a boneca de pano mais atrevida do Sítio do Picapau Amarelo, feita à mão em crochê com todos os detalhes do seu look clássico. Uma peça cheia de personalidade para fãs de todas as idades. Feita sob encomenda.",
  "zaya-boneca-yoga-em-amigurumi":
    "Zaya, a boneca de ioga, feita à mão em crochê em pose de meditação. Uma peça fofa e zen para decorar cantinhos de relaxamento ou presentear quem ama bem-estar. Feita sob encomenda.",
  "chaveiro-de-caneca-de-chopp-em-amigurumi":
    "Chaveiro de caneca de chopp em crochê, na cor verde, feito à mão com muito capricho. Um mimo divertido para presentear quem ama uma cervejinha gelada. Feito sob encomenda.",
  "papai-noel-de-chinelo-verao":
    "Papai Noel de chinelo, em clima de verão, feito à mão em crochê na cor vermelha. Uma versão bem-humorada do bom velhinho para decorar o Natal brasileiro. Feito sob encomenda.",
  "papai-noel-e-mamae-noel-em-amigurumi":
    "Papai Noel e Mamãe Noel em crochê, feitos à mão como um casal completo para a decoração natalina. Detalhes cuidadosos em vermelho para deixar o Natal ainda mais especial. Feitos sob encomenda.",
  "papai-noel-em-amigurumi-brinde":
    "Papai Noel em crochê feito à mão, disponível nas versões listrado e vermelho, e já vem com um brinde surpresa. Um clássico natalino que não pode faltar na decoração. Feito sob encomenda.",
  "papai-noel-gordinho-em-amigurumi":
    "Papai Noel gordinho e fofo, feito à mão em crochê na cor vermelha tradicional. Um Papai Noel bem rechonchudo e simpático para enfeitar a casa. Feito sob encomenda.",
  "crocodilo-zuri-em-amigurumi":
    "Crocodilo Zuri feito à mão em crochê, verde com detalhes em bege e marrom. Um jacarezinho cheio de personalidade para alegrar o quarto das crianças. Feito sob encomenda.",
  "dinossauro-em-amigurumi":
    "Dinossaurinho feito à mão em crochê, disponível nas cores azul e verde, com botinhas e escaminhas fofas. Uma aventura pré-histórica cheia de fofura para os pequenos. Feito sob encomenda.",
  "girafa-da-linha-safari-em-amigurumi":
    "Girafa da linha Safari, feita à mão em crochê com um vestidinho rosa de tirar o fôlego. Uma peça delicada e cheia de charme para presentear. Feita sob encomenda.",
  "leao-em-amigurumi":
    "Leãozinho feito à mão em crochê, corpo bege, juba marrom/laranja e focinho branco. Uma peça cheia de fofura e personalidade para compor a coleção safari. Feito sob encomenda.",
  "ursinho-com-jardineira-de-amigurumi":
    "Ursinho de jardineira feito à mão em crochê, com aquele jeitinho caipira super charmoso. Uma companhia fofa e aconchegante para todas as idades. Feito sob encomenda.",
  "bichinhos-do-presepio-em-amigurumi-3-pecas":
    "Bichinhos do presépio em crochê, um conjunto de 3 peças feitas à mão para compor a cena do Natal com muita fofura. Feito sob encomenda.",
  "presepio-de-natal-em-amigurumi-5-pecas":
    "Presépio de Natal completo em crochê, com 5 peças feitas à mão para contar a história do Natal com todo o charme do amigurumi. Feito sob encomenda.",
  "presepio-em-amigurumi-3-pecas":
    "Presépio em crochê com 3 peças feitas à mão, perfeito para quem busca uma decoração natalina compacta e cheia de significado. Feito sob encomenda.",
  "presepio-em-amigurumi-4-pecas":
    "Presépio em crochê com 4 peças feitas à mão — José, Maria e o Menino Jesus, acompanhados do bichinho de sua escolha (burrinho, ovelha ou vaquinha). Uma cena natalina fofa e cheia de significado. Feito sob encomenda.",
  "presepio-em-amigurumi-completo-6-pecas":
    "Presépio completo em crochê, com 6 peças feitas à mão para montar a cena do Natal por inteiro, com todo o cuidado e fofura do amigurumi. Feito sob encomenda.",
  "fantoche-girafa-em-amigurumi":
    "Fantoche de girafa feito à mão em crochê, prontinho para animar a hora da história. Uma peça fofa e educativa para estimular a imaginação dos pequenos. Feito sob encomenda. (Preço estimado — a confirmar.)",
  "fantoche-elefante-em-amigurumi":
    "Fantoche de elefante feito à mão em crochê, macio e branquinho, com orelhonas cheias de charme. Perfeito para brincadeiras de faz de conta. Feito sob encomenda. (Preço estimado — a confirmar.)",
  "coelha-em-amigurumi":
    "Coelhinha feita à mão em crochê, com orelhas compridas, laço e vestidinho rosa. Uma peça delicada e cheia de charme para presentear. Feita sob encomenda. (Preço estimado — a confirmar.)",
  "vovo-em-amigurumi":
    "Vovozinha em crochê, feita à mão com chapeuzinho branco, laço rosa e óculos — uma peça cheia de carinho para presentear ou completar a família de amigurumi. Feita sob encomenda. (Preço estimado — a confirmar.)",
  "bailarina-em-amigurumi":
    "Bailarina em crochê, feita à mão com tutu rosa em camadas e sapatilhas amarradinhas. Uma peça delicada para quem ama dança. Feita sob encomenda. (Preço estimado — a confirmar; foto ainda pendente.)",
  "boneca-de-pijama-em-amigurumi":
    "Boneca de pijama feita à mão em crochê, pronta para uma noite de sono tranquila. Disponível nas cores azul e rosa. Feita sob encomenda. (Preço estimado — a confirmar; foto ainda pendente.)",
  "batman-em-amigurumi":
    "Batman em crochê, feito à mão com capuz, capa e o clássico emblema do morcego. Uma peça cheia de personalidade para os fãs do herói. Feito sob encomenda. (Preço estimado — a confirmar; foto ainda pendente.)",
  "super-homem-em-amigurumi":
    "Super-Homem em crochê, feito à mão com capa vermelha e o brasão clássico no peito. Uma peça cheia de super-poderes de fofura. Feito sob encomenda. (Preço estimado — a confirmar; foto ainda pendente.)",
  "dragaozinho-em-amigurumi":
    "Dragãozinho em crochê, feito à mão com escamas verdes, capuz e botinhas — uma aventura medieval cheia de fofura para os pequenos. Feito sob encomenda. (Preço estimado — a confirmar; foto ainda pendente.)",
  "nossa-senhora-de-guadalupe-em-amigurumi":
    "Nossa Senhora de Guadalupe em crochê, feita à mão com manto azul, detalhes dourados e terço. Uma peça especial de devoção. Feita sob encomenda. (Preço estimado — a confirmar; foto ainda pendente.)",
  "elefantinho-em-amigurumi":
    "Elefantinho simples feito à mão em crochê, com orelhas grandes e um jeito desengonçado super fofo. Feito sob encomenda. (Preço estimado — a confirmar; foto ainda pendente.)",
  "macaco-em-amigurumi":
    "Macaquinho simples feito à mão em crochê, sem roupinha, só com a fofura natural. Feito sob encomenda. (Preço estimado — a confirmar; foto ainda pendente.)",
  "gatinho-em-amigurumi":
    "Gatinho amarelo feito à mão em crochê, simples e fofo, com patinhas brancas. Uma companhia charmosa para o dia a dia. Feito sob encomenda. (Preço estimado — a confirmar.)",
  "gatinho-de-macacao-em-amigurumi":
    "Gatinho feito à mão em crochê, vestindo um macacãozinho com babados — um toque a mais de fofura. Feito sob encomenda. (Preço estimado — a confirmar.)",
  "coelho-em-amigurumi":
    "Coelhinho feito à mão em crochê, sentadinho, com orelhas compridas em pé e patinhas rosadas. Uma peça fofa e simples para qualquer cantinho. Feito sob encomenda. (Preço estimado — a confirmar.)",
  "shrek-em-amigurumi":
    "Shrek em crochê, feito à mão com orelhas pontudas e roupa medieval — direto do pântano para a estante. Uma peça cheia de personalidade para os fãs do ogro. Feito sob encomenda. (Preço estimado — a confirmar.)",
  "coala-em-amigurumi":
    "Coala cinza feito à mão em crochê, fofo e tranquilo, com um lacinho no pescoço. Uma companhia macia para qualquer idade. Feito sob encomenda. (Preço estimado — a confirmar.)",
  "monge-em-amigurumi":
    "Monge em crochê, feito à mão com hábito e capuz, acompanhado de seu passarinho e cachorrinho fiéis. Uma peça cheia de significado e ternura. Feito sob encomenda. (Preço estimado — a confirmar.)",
  "porquinho-em-amigurumi":
    "Porquinho rosa feito à mão em crochê, com botinhas marrons e um laço verde-água. Uma peça fofa e cheia de charme. Feito sob encomenda. (Preço estimado — a confirmar.)",
  "papai-noel-de-oculos-em-amigurumi":
    "Papai Noel clássico em crochê, feito à mão com óculos redondos, barba branca fofinha e cinto dourado. Uma peça caprichada para decorar o Natal. Feito sob encomenda. (Preço estimado — a confirmar.)",
  "menino-ajudante-papai-noel-em-amigurumi":
    "Menino ajudante do Papai Noel em crochê, feito à mão com gorrinho, suspensórios e uma arvorezinha de Natal na mão. Uma peça cheia de fofura natalina. Feito sob encomenda. (Preço estimado — a confirmar.)",
  "urso-polar-em-amigurumi":
    "Urso polar em crochê, feito à mão com touca e cachecol listrados. Uma peça fofa e aconchegante para os dias frios. Feito sob encomenda. (Preço estimado — a confirmar.)",
  "unicornio-em-amigurumi":
    "Unicórnio branco em crochê, feito à mão com juba e cauda coloridas e casquinhos rosa. Uma peça mágica e cheia de fofura. Feito sob encomenda. (Preço estimado — a confirmar.)",
  "papai-noel-redondinho-em-amigurumi":
    "Papai Noel redondinho em crochê, feito à mão, sentadinho e com aquele jeito fofo de pelúcia. Uma peça charmosa para a decoração de Natal. Feito sob encomenda. (Preço estimado — a confirmar.)",
  "santo-antonio-em-amigurumi":
    "Santo Antônio em crochê, feito à mão segurando o Menino Jesus no colo. Uma peça cheia de significado para quem tem devoção ao santo. Feito sob encomenda. (Preço estimado — a confirmar.)",
  "chaveiro-coelho-em-amigurumi":
    "Chaveiro de coelhinho branco em crochê, pequeno e fofo, feito à mão. Um mimo delicado para levar na bolsa ou na mochila. Feito sob encomenda. (Preço estimado — a confirmar.)",
  "chaveiro-gatinho-em-amigurumi":
    "Chaveiro de gatinho amarelo em crochê, pequeno e cheio de charme, feito à mão. Um mimo fofo para presentear ou usar no dia a dia. Feito sob encomenda. (Preço estimado — a confirmar.)",
  "maquina-de-costura-em-amigurumi":
    "Máquina de costura em miniatura, toda feita à mão em crochê — um mimo perfeito para quem também é do ramo da costura e do artesanato. Feita sob encomenda. (Preço estimado — a confirmar.)",
  "carrinho-de-cenoura-em-amigurumi":
    "Carrinho em formato de cenourinha, feito à mão em crochê, com rodinhas e tudo. Uma peça divertida para decorar ou para o Dia das Crianças/Páscoa. Feito sob encomenda. (Preço estimado — a confirmar.)",
  "coelhinho-branco-em-amigurumi":
    "Coelhinho branco simples, feito à mão em crochê, com um laço azul no pescoço. Uma peça fofa e delicada para qualquer ocasião. Feito sob encomenda. (Preço estimado — a confirmar.)",
  "cesta-pato-em-amigurumi":
    "Cestinha em formato de pato, toda feita à mão em crochê, com espaço interno para guardar mimos, docinhos ou lembrancinhas. Feita sob encomenda. (Preço estimado — a confirmar.)",
  "menino-aviador-em-amigurumi":
    "Menino aviador em crochê, feito à mão com touca e óculos de aviador. Uma peça cheia de aventura e charme para o quarto das crianças. Feito sob encomenda. (Preço estimado — a confirmar.)",
};

export type SeedProduct = RawProduct & {
  image: string;
  images: string[];
  description: string;
};

const manualProducts: (RawProduct & { image: string; description?: string })[] = [
  {
    slug: "elefante-em-amigurumi",
    title: "Elefante Em Amigurumi",
    category: "Bichinhos e Bonecas",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-ELEFANTE",
    image: "/products/elefante-em-amigurumi.png",
    description: "",
  },
  {
    slug: "macaquinho-em-amigurumi",
    title: "Macaquinho Em Amigurumi",
    category: "Bichinhos e Bonecas",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-MACAQUINHO",
    image: "/products/macaquinho-em-amigurumi.png",
    description: "",
  },
  {
    slug: "fantoche-girafa-em-amigurumi",
    title: "Fantoche Girafa Em Amigurumi",
    category: "Fantoches e Marionetes",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-FANTOCHE-GIRAFA",
    image: "/products/fantoche-girafa-em-amigurumi.jpg",
    description: "",
  },
  {
    slug: "fantoche-elefante-em-amigurumi",
    title: "Fantoche Elefante Em Amigurumi",
    category: "Fantoches e Marionetes",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-FANTOCHE-ELEFANTE",
    image: "/products/fantoche-elefante-em-amigurumi.jpg",
    description: "",
  },
  {
    slug: "coelha-em-amigurumi",
    title: "Coelha Em Amigurumi",
    category: "Bichinhos e Bonecas",
    priceFrom: 150,
    priceTo: 150,
    options: [
      {
        label: "Rosa",
        price: 150,
        mlItemId: "CUSTOM-COELHA-ROSA",
        image: "/products/coelha-em-amigurumi.jpg",
      },
      {
        label: "Amarelo",
        price: 150,
        mlItemId: "CUSTOM-COELHA-AMARELO",
        image: "/products/coelha-em-amigurumi-amarela.jpg",
      },
    ],
    mlItemId: "CUSTOM-COELHA",
    image: "/products/coelha-em-amigurumi.jpg",
    description: "",
  },
  {
    slug: "vovo-em-amigurumi",
    title: "Vovó Em Amigurumi",
    category: "Bonecos e Bebês",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-VOVO",
    image: "/products/vovo-em-amigurumi.jpg",
    description: "",
  },
  {
    slug: "bailarina-em-amigurumi",
    title: "Bailarina Em Amigurumi",
    category: "Bonecos e Bebês",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-BAILARINA",
    image: "/products/placeholder.svg",
    description: "",
  },
  {
    slug: "boneca-de-pijama-em-amigurumi",
    title: "Boneca De Pijama Em Amigurumi",
    category: "Bonecos e Bebês",
    priceFrom: 150,
    priceTo: 150,
    options: [
      {
        label: "Azul",
        price: 150,
        mlItemId: "CUSTOM-PIJAMA-AZUL",
        image: "/products/boneca-de-pijama-em-amigurumi-azul.jpg",
      },
      {
        label: "Rosa",
        price: 150,
        mlItemId: "CUSTOM-PIJAMA-ROSA",
        image: "/products/boneca-de-pijama-em-amigurumi-rosa.jpg",
      },
    ],
    mlItemId: "CUSTOM-PIJAMA",
    image: "/products/boneca-de-pijama-em-amigurumi-azul.jpg",
    description: "",
  },
  {
    slug: "batman-em-amigurumi",
    title: "Batman Em Amigurumi",
    category: "Bichinhos e Bonecas",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-BATMAN",
    image: "/products/placeholder.svg",
    description: "",
  },
  {
    slug: "super-homem-em-amigurumi",
    title: "Super-Homem Em Amigurumi",
    category: "Bichinhos e Bonecas",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-SUPERHOMEM",
    image: "/products/placeholder.svg",
    description: "",
  },
  {
    slug: "dragaozinho-em-amigurumi",
    title: "Dragãozinho Em Amigurumi",
    category: "Pelúcias",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-DRAGAOZINHO",
    image: "/products/placeholder.svg",
    description: "",
  },
  {
    slug: "nossa-senhora-de-guadalupe-em-amigurumi",
    title: "Nossa Senhora De Guadalupe Em Amigurumi",
    category: "Bichinhos e Bonecas",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-GUADALUPE",
    image: "/products/placeholder.svg",
    description: "",
  },
  {
    slug: "elefantinho-em-amigurumi",
    title: "Elefantinho Em Amigurumi",
    category: "Bichinhos e Bonecas",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-ELEFANTINHO",
    image: "/products/placeholder.svg",
    description: "",
  },
  {
    slug: "macaco-em-amigurumi",
    title: "Macaco Em Amigurumi",
    category: "Bichinhos e Bonecas",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-MACACO",
    image: "/products/placeholder.svg",
    description: "",
  },
  {
    slug: "gatinho-em-amigurumi",
    title: "Gatinho Em Amigurumi",
    category: "Bichinhos e Bonecas",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-GATINHO",
    image: "/products/gatinho-em-amigurumi.jpg",
    description: "",
  },
  {
    slug: "gatinho-de-macacao-em-amigurumi",
    title: "Gatinho De Macacão Em Amigurumi",
    category: "Bichinhos e Bonecas",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-GATINHO-MACACAO",
    image: "/products/gatinho-de-macacao-em-amigurumi.jpg",
    description: "",
  },
  {
    slug: "coelho-em-amigurumi",
    title: "Coelho Em Amigurumi",
    category: "Bichinhos e Bonecas",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-COELHO",
    image: "/products/coelho-em-amigurumi.jpg",
    description: "",
  },
  {
    slug: "shrek-em-amigurumi",
    title: "Shrek Em Amigurumi",
    category: "Bichinhos e Bonecas",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-SHREK",
    image: "/products/shrek-em-amigurumi.jpg",
    description: "",
  },
  {
    slug: "coala-em-amigurumi",
    title: "Coala Em Amigurumi",
    category: "Pelúcias",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-COALA",
    image: "/products/coala-em-amigurumi-frente.jpg",
    description: "",
  },
  {
    slug: "santo-antonio-em-amigurumi",
    title: "Santo Antônio Em Amigurumi",
    category: "Bichinhos e Bonecas",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-SANTO-ANTONIO",
    image: "/products/santo-antonio-em-amigurumi.jpg",
    description: "",
  },
  {
    slug: "chaveiro-coelho-em-amigurumi",
    title: "Chaveiro Coelho Em Amigurumi",
    category: "Chaveiros",
    priceFrom: 60,
    priceTo: 60,
    options: [],
    mlItemId: "CUSTOM-CHAVEIRO-COELHO",
    image: "/products/chaveiro-coelho-em-amigurumi.jpg",
    description: "",
  },
  {
    slug: "chaveiro-gatinho-em-amigurumi",
    title: "Chaveiro Gatinho Em Amigurumi",
    category: "Chaveiros",
    priceFrom: 60,
    priceTo: 60,
    options: [],
    mlItemId: "CUSTOM-CHAVEIRO-GATINHO",
    image: "/products/chaveiro-gatinho-em-amigurumi.jpg",
    description: "",
  },
  {
    slug: "maquina-de-costura-em-amigurumi",
    title: "Máquina De Costura Em Amigurumi",
    category: "Decoração para Casa",
    priceFrom: 90,
    priceTo: 90,
    options: [],
    mlItemId: "CUSTOM-MAQUINA-COSTURA",
    image: "/products/maquina-de-costura-em-amigurumi.jpg",
    description: "",
  },
  {
    slug: "carrinho-de-cenoura-em-amigurumi",
    title: "Carrinho De Cenoura Em Amigurumi",
    category: "Bichinhos e Bonecas",
    priceFrom: 90,
    priceTo: 90,
    options: [],
    mlItemId: "CUSTOM-CARRINHO-CENOURA",
    image: "/products/carrinho-de-cenoura-em-amigurumi.jpg",
    description: "",
  },
  {
    slug: "coelhinho-branco-em-amigurumi",
    title: "Coelhinho Branco Em Amigurumi",
    category: "Bichinhos e Bonecas",
    priceFrom: 60,
    priceTo: 60,
    options: [],
    mlItemId: "CUSTOM-COELHINHO-BRANCO",
    image: "/products/coelhinho-branco-em-amigurumi.jpg",
    description: "",
  },
  {
    slug: "cesta-pato-em-amigurumi",
    title: "Cesta Pato Em Amigurumi",
    category: "Decoração para Casa",
    priceFrom: 120,
    priceTo: 120,
    options: [],
    mlItemId: "CUSTOM-CESTA-PATO",
    image: "/products/cesta-pato-em-amigurumi.jpg",
    description: "",
  },
  {
    slug: "menino-aviador-em-amigurumi",
    title: "Menino Aviador Em Amigurumi",
    category: "Bonecos e Bebês",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-MENINO-AVIADOR",
    image: "/products/menino-aviador-em-amigurumi.jpg",
    description: "",
  },
  {
    slug: "monge-em-amigurumi",
    title: "Monge Em Amigurumi",
    category: "Bichinhos e Bonecas",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-MONGE",
    image: "/products/monge-em-amigurumi.jpg",
    description: "",
  },
  {
    slug: "porquinho-em-amigurumi",
    title: "Porquinho Em Amigurumi",
    category: "Bichinhos e Bonecas",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-PORQUINHO",
    image: "/products/porquinho-em-amigurumi.jpg",
    description: "",
  },
  {
    slug: "papai-noel-de-oculos-em-amigurumi",
    title: "Papai Noel De Óculos Em Amigurumi",
    category: "Natal",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-PAPAI-NOEL-OCULOS",
    image: "/products/papai-noel-de-oculos-em-amigurumi.jpg",
    description: "",
  },
  {
    slug: "menino-ajudante-papai-noel-em-amigurumi",
    title: "Menino Ajudante Do Papai Noel Em Amigurumi",
    category: "Natal",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-MENINO-AJUDANTE",
    image: "/products/menino-ajudante-papai-noel-em-amigurumi.jpg",
    description: "",
  },
  {
    slug: "urso-polar-em-amigurumi",
    title: "Urso Polar Em Amigurumi",
    category: "Pelúcias",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-URSO-POLAR",
    image: "/products/urso-polar-em-amigurumi.jpg",
    description: "",
  },
  {
    slug: "unicornio-em-amigurumi",
    title: "Unicórnio Em Amigurumi",
    category: "Pelúcias",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-UNICORNIO",
    image: "/products/unicornio-em-amigurumi.jpg",
    description: "",
  },
  {
    slug: "papai-noel-redondinho-em-amigurumi",
    title: "Papai Noel Redondinho Em Amigurumi",
    category: "Natal",
    priceFrom: 150,
    priceTo: 150,
    options: [],
    mlItemId: "CUSTOM-PAPAI-NOEL-REDONDINHO",
    image: "/products/papai-noel-redondinho-em-amigurumi.jpg",
    description: "",
  },
];

function describe(p: { slug: string; category: string }): string {
  return (
    descriptionsBySlug[p.slug] ??
    descriptionsByCategory[p.category] ??
    descriptionsByCategory.Outros
  );
}

export const seedProducts: SeedProduct[] = [
  ...(rawProducts as RawProduct[]).map((p) => ({
    ...p,
    image: realImagesBySlug[p.slug] ?? "/products/placeholder.svg",
    images: extraImagesBySlug[p.slug] ?? [],
    description: describe(p),
  })),
  ...manualProducts.map((p) => ({
    ...p,
    images: extraImagesBySlug[p.slug] ?? [],
    description: describe(p),
  })),
];
