import type { Gift, GiftCategory } from '../types';

// Transcrito da "Lista de Casamento" oficial (foto enviada pelo usuário) — 120 itens,
// nomes, descrições e valores reais. Não inventar/alterar itens desta lista.
// Apenas 4 produtos têm foto própria recortada das artes originais; os demais usam
// um retrato ilustrativo por categoria (sem inventar fotos de produto específico).

interface RawGift {
  id: number;
  name: string;
  description: string;
  price: number;
}

const RAW: RawGift[] = [
  { id: 1, name: 'Jogo de copos de cristal', description: 'Copos elegantes', price: 250 },
  { id: 2, name: 'Jogo de taças para vinho (6 un.)', description: 'Taças de cristal', price: 260 },
  { id: 3, name: 'Jogo de xícaras para café (6 un.)', description: 'Porcelana premium', price: 270 },
  { id: 4, name: 'Jogo de xícaras para chá (6 un.)', description: 'Porcelana premium', price: 280 },
  { id: 5, name: 'Jogo de pratos rasos (6 un.)', description: 'Porcelana', price: 300 },
  { id: 6, name: 'Jogo de pratos fundos (6 un.)', description: 'Porcelana', price: 320 },
  { id: 7, name: 'Jogo de pratos de sobremesa (6 un.)', description: 'Porcelana', price: 320 },
  { id: 8, name: 'Jogo de talheres (24 peças)', description: 'Inox', price: 400 },
  { id: 9, name: 'Jogo de panelas (5 peças)', description: 'Antiaderente', price: 750 },
  { id: 10, name: 'Panela de pressão elétrica', description: 'Multifuncional', price: 780 },
  { id: 11, name: 'Frigideira grande', description: 'Antiaderente', price: 250 },
  { id: 12, name: 'Frigideira média', description: 'Antiaderente', price: 280 },
  { id: 13, name: 'Assadeira de vidro (3 un.)', description: 'Retangular e redonda', price: 300 },
  { id: 14, name: 'Conjunto de potes herméticos', description: 'Organizadores', price: 320 },
  { id: 15, name: 'Jogo de bowls (6 un.)', description: 'Porcelana', price: 260 },
  { id: 16, name: 'Saladeira grande', description: 'Porcelana', price: 280 },
  { id: 17, name: 'Travessa para servir', description: 'Porcelana', price: 300 },
  { id: 18, name: 'Petisqueira (3 un.)', description: 'Porcelana', price: 260 },
  { id: 19, name: 'Garrafa térmica', description: '1,5L', price: 300 },
  { id: 20, name: 'Jarra de vidro', description: '1,8L', price: 260 },
  { id: 21, name: 'Porta-condimentos', description: '6 peças', price: 350 },
  { id: 22, name: 'Tábua para churrasco', description: 'Madeira nobre', price: 380 },
  { id: 23, name: 'Faca do chef', description: 'Profissional', price: 300 },
  { id: 24, name: 'Conjunto de facas (5 peças)', description: 'Inox', price: 420 },
  { id: 25, name: 'Moedor de sal e pimenta (2 un.)', description: 'Elétrico', price: 300 },
  { id: 26, name: 'Cafeteira elétrica', description: 'Programável', price: 300 },
  { id: 27, name: 'Sanduicheira e grill', description: '2 em 1', price: 380 },
  { id: 28, name: 'Liquidificador', description: 'Alta potência', price: 400 },
  { id: 29, name: 'Batedeira planetária', description: 'Profissional', price: 850 },
  { id: 30, name: 'Processador de alimentos', description: 'Multifuncional', price: 600 },

  { id: 31, name: 'Air fryer', description: '5L', price: 550 },
  { id: 32, name: 'Micro-ondas', description: '32L', price: 800 },
  { id: 33, name: 'Forno elétrico', description: '44L', price: 900 },
  { id: 34, name: 'Cooktop (4 bocas)', description: 'Vidro temperado', price: 1200 },
  { id: 35, name: 'Coifa de cozinha', description: 'Parede', price: 1500 },
  { id: 36, name: 'Geladeira', description: 'Duplex', price: 2500 },
  { id: 37, name: 'Máquina de lavar roupas', description: '11kg', price: 2000 },
  { id: 38, name: 'Secadora de roupas', description: '10kg', price: 2000 },
  { id: 39, name: 'Aspirador de pó', description: 'Vertical', price: 900 },
  { id: 40, name: 'Ferro de passar roupas', description: 'Vapor', price: 350 },
  { id: 41, name: 'Tanquinho', description: '10kg', price: 700 },

  { id: 42, name: 'Televisão', description: '50 polegadas', price: 2000 },
  { id: 43, name: 'Sofá', description: '3 lugares', price: 2000 },
  { id: 44, name: 'Mesa de jantar', description: '6 lugares', price: 1500 },
  { id: 45, name: 'Cadeiras (6 un.)', description: 'Estofadas', price: 1200 },
  { id: 46, name: 'Aparador', description: 'Sala de jantar', price: 900 },
  { id: 47, name: 'Cristaleira', description: 'Para sala', price: 1800 },
  { id: 48, name: 'Rack para TV', description: 'Moderno', price: 1200 },
  { id: 49, name: 'Poltrona', description: 'Decorativa', price: 1000 },
  { id: 50, name: 'Mesa de centro', description: 'Sala de estar', price: 800 },
  { id: 51, name: 'Tapete grande', description: 'Sala', price: 1000 },
  { id: 52, name: 'Cortinas sob medida', description: 'Sala', price: 1200 },
  { id: 53, name: 'Luminária de chão', description: 'Moderna', price: 600 },
  { id: 54, name: 'Lustre para sala', description: 'Moderno', price: 1200 },
  { id: 55, name: 'Quadros decorativos (3 un.)', description: 'Abstrato', price: 500 },
  { id: 56, name: 'Relógio de parede', description: 'Design', price: 350 },
  { id: 57, name: 'Espelho grande', description: 'Decorativo', price: 800 },
  { id: 58, name: 'Aparador de livros', description: 'Decorativo', price: 300 },
  { id: 59, name: 'Vasos decorativos (3 un.)', description: 'Cerâmica', price: 400 },
  { id: 60, name: 'Plantas artificiais (3 un.)', description: 'Decorativas', price: 280 },

  { id: 61, name: 'Cama de casal box', description: 'Queen', price: 2000 },
  { id: 62, name: 'Colchão', description: 'Queen', price: 1200 },
  { id: 63, name: 'Cabeceira de cama', description: 'Estofada', price: 800 },
  { id: 64, name: 'Jogo de cama (3 un.)', description: 'Algodão egípcio', price: 400 },
  { id: 65, name: 'Edredom', description: 'Queen', price: 500 },
  { id: 66, name: 'Cobertor', description: 'Casal', price: 350 },
  { id: 67, name: 'Travesseiro (2 un.)', description: 'Premium', price: 300 },
  { id: 68, name: 'Protetor de colchão', description: 'Queen', price: 350 },
  { id: 69, name: 'Manta decorativa', description: 'Para cama', price: 300 },
  { id: 70, name: 'Kit de banho (5 peças)', description: 'Algodão premium', price: 280 },
  { id: 71, name: 'Toalha de banho (5 un.)', description: 'Algodão egípcio', price: 350 },
  { id: 72, name: 'Toalha de rosto (5 un.)', description: 'Algodão egípcio', price: 300 },
  { id: 73, name: 'Roupão de banho (2 un.)', description: 'Algodão', price: 500 },
  { id: 74, name: 'Tapete de banheiro (2 un.)', description: 'Antiderrapante', price: 300 },
  { id: 75, name: 'Lixeira de banheiro', description: 'Inox', price: 300 },
  { id: 76, name: 'Porta-toalhas', description: 'Aço inox', price: 450 },
  { id: 77, name: 'Saboneteira e porta-escova', description: 'Conjunto', price: 300 },
  { id: 78, name: 'Organizador de banheiro', description: 'Acrílico', price: 350 },
  { id: 79, name: 'Kit de aromatizadores', description: 'Ambiente', price: 300 },

  { id: 80, name: 'Secador de cabelo', description: 'Profissional', price: 600 },
  { id: 81, name: 'Chapinha/Prancha', description: 'Profissional', price: 550 },
  { id: 82, name: 'Escova modeladora', description: 'Elétrica', price: 400 },
  { id: 83, name: 'Kit de perfumes (2 un.)', description: 'Importados', price: 1000 },
  { id: 84, name: 'Kit de cosméticos', description: 'Cuidados pessoais', price: 500 },
  { id: 85, name: 'Jogo de malas (3 peças)', description: 'Viagem', price: 1200 },
  { id: 86, name: 'Mochila de viagem', description: 'Executiva', price: 550 },
  { id: 87, name: 'Caixa organizadora (5 un.)', description: 'Diversos', price: 350 },
  { id: 88, name: 'Cabides de madeira (20 un.)', description: 'Premium', price: 300 },
  { id: 89, name: 'Sapateira', description: 'Organizadora', price: 450 },
  { id: 90, name: 'Organizador de closet', description: 'Modular', price: 600 },

  { id: 91, name: 'Kit de ferramentas', description: 'Doméstico', price: 500 },
  { id: 92, name: 'Furadeira e parafusadeira', description: 'Elétrica', price: 800 },
  { id: 93, name: 'Escada de alumínio', description: '6 degraus', price: 500 },
  { id: 94, name: 'Caixa de ferramentas', description: 'Completa', price: 450 },
  { id: 95, name: 'Extensão elétrica', description: '20 metros', price: 300 },
  { id: 96, name: 'Organizador de cabos', description: 'Kit', price: 280 },
  { id: 97, name: 'Câmera de segurança', description: 'Wi-Fi', price: 600 },
  { id: 98, name: 'Fechadura eletrônica', description: 'Digital', price: 1200 },
  { id: 99, name: 'Interfone com vídeo', description: 'Residencial', price: 800 },
  { id: 100, name: 'Smart speaker (Alexa)', description: 'Assistente virtual', price: 450 },
  { id: 101, name: 'Kit casa inteligente', description: 'Automação', price: 1200 },

  { id: 102, name: 'Soundbar', description: 'Para TV', price: 900 },
  { id: 103, name: 'Console de videogame', description: 'Última geração', price: 3000 },
  { id: 104, name: 'Controle adicional', description: 'Original', price: 450 },
  { id: 105, name: 'Cadeira gamer', description: 'Ergonômica', price: 1200 },
  { id: 106, name: 'Fone de ouvido', description: 'Bluetooth', price: 600 },
  { id: 107, name: 'Caixa de som', description: 'Portátil', price: 500 },
  { id: 108, name: 'Projetor', description: 'Cinema em casa', price: 1500 },

  { id: 109, name: 'Churrasqueira portátil', description: 'A carvão', price: 800 },
  { id: 110, name: 'Kit churrasco', description: 'Profissional', price: 600 },
  { id: 111, name: 'Cooler térmico', description: 'Grande', price: 500 },
  { id: 112, name: 'Mesa dobrável', description: 'Área externa', price: 600 },
  { id: 113, name: 'Cadeiras de área externa (4 un.)', description: 'Jardim', price: 1200 },
  { id: 114, name: 'Ombrelone', description: 'Área externa', price: 450 },
  { id: 115, name: 'Conjunto de piscina', description: 'Infláveis', price: 800 },
  { id: 116, name: 'Bicicleta', description: 'Adulto', price: 1500 },
  { id: 117, name: 'Kit de academia', description: 'Halteres e acessórios', price: 1200 },
  { id: 118, name: 'Massagem portátil', description: 'Relaxamento', price: 500 },
  { id: 119, name: 'Vale-presente', description: 'Experiência', price: 1000 },
  { id: 120, name: 'Contribuição especial', description: 'Nossa lua de mel', price: 3000 },
];

// Faixas de id -> categoria, reorganizadas conforme as categorias pedidas pelo usuário.
// Itens que não têm uma categoria 1:1 óbvia na lista original (ex.: perfumes, ferramentas)
// foram agrupados no bloco mais próximo (Lazer e Viagem / Eletrodomésticos / Organização).
const CATEGORY_RANGES: Array<[number, number, GiftCategory]> = [
  [1, 30, 'casa-cozinha'],
  [31, 41, 'eletrodomesticos'],
  [42, 60, 'sala-decoracao'],
  [61, 79, 'quarto-banho'],
  [80, 82, 'eletrodomesticos'], // secador, chapinha, escova modeladora
  [83, 86, 'lazer-viagem'], // perfumes, cosméticos, malas, mochila
  [87, 90, 'organizacao'], // caixas, cabides, sapateira, closet
  [91, 95, 'eletrodomesticos'], // ferramentas, furadeira, escada, extensão
  [96, 96, 'organizacao'], // organizador de cabos
  [97, 108, 'tecnologia'], // câmera, fechadura, smart speaker, som, games
  [109, 118, 'lazer-viagem'], // churrasco, área externa, bike, academia, massagem
  [119, 120, 'contribuicao-especial'],
];

function categoryFor(id: number): GiftCategory {
  const found = CATEGORY_RANGES.find(([start, end]) => id >= start && id <= end);
  return found ? found[2] : 'casa-cozinha';
}

// As 4 fotos reais recortadas das artes originais (mesmos produtos mostrados nelas).
const REAL_PHOTOS: Record<number, string> = {
  1: 'gift-copos.jpg',
  7: 'gift-jantar.jpg',
  31: 'gift-airfryer.jpg',
  61: 'gift-cama.jpg',
};

// Foto representativa por categoria, usada quando o item não tem foto própria —
// sempre uma fotografia real recortada das artes (nunca emoji/ícone no lugar da foto).
export const CATEGORY_PHOTO: Record<GiftCategory, string> = {
  'casa-cozinha': 'gift-copos.jpg',
  eletrodomesticos: 'gift-airfryer.jpg',
  'sala-decoracao': 'giftshop-hero-box.jpg',
  'quarto-banho': 'gift-cama.jpg',
  organizacao: 'giftshop-hero-box.jpg',
  tecnologia: 'giftshop-hero-box.jpg',
  'lazer-viagem': 'giftshop-hero-box.jpg',
  'contribuicao-especial': 'giftshop-hero-box.jpg',
};

export const gifts: Gift[] = RAW.map((raw) => {
  const category = categoryFor(raw.id);
  // Em "Casa e Cozinha" há duas fotos reais disponíveis (copos e aparelho de jantar);
  // alterna entre elas para reduzir repetição visual nos itens sem foto própria.
  const categoryPhoto =
    category === 'casa-cozinha' && raw.id % 2 === 0 ? 'gift-jantar.jpg' : CATEGORY_PHOTO[category];
  return {
    ...raw,
    category,
    photo: REAL_PHOTOS[raw.id] ?? categoryPhoto,
  };
});

export const CATEGORY_LABELS: Record<GiftCategory, string> = {
  'casa-cozinha': 'Casa e Cozinha',
  eletrodomesticos: 'Eletrodomésticos',
  'sala-decoracao': 'Sala e Decoração',
  'quarto-banho': 'Quarto e Banho',
  organizacao: 'Organização',
  tecnologia: 'Tecnologia',
  'lazer-viagem': 'Lazer e Viagem',
  'contribuicao-especial': 'Contribuição Especial',
};
