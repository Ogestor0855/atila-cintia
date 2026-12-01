const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const SRC = path.resolve(__dirname, '..', '..');
const OUT = path.resolve(__dirname, '..', 'src', 'assets', 'photos');
fs.mkdirSync(OUT, { recursive: true });

const jobs = [
  // [sourceFile, outName, left, top, width, height]
  ['01_Abertura_Hero.png', 'hero-couple.jpg', 0, 120, 941, 365],
  ['01_Abertura_Hero.png', 'corner-floral-tr.jpg', 680, 0, 261, 320],
  ['01_Abertura_Hero.png', 'corner-floral-bl.jpg', 0, 1420, 300, 252],

  ['02_Nossa_Historia.png', 'filmstrip.jpg', 0, 430, 941, 180],
  ['02_Nossa_Historia.png', 'story-polaroid.jpg', 520, 685, 340, 170],
  ['02_Nossa_Historia.png', 'story-couple.jpg', 0, 60, 480, 350],
  ['02_Nossa_Historia.png', 'story-video-poster.jpg', 60, 1150, 430, 330],

  ['03_O_Grande_Dia.png', 'church.jpg', 900, 50, 243, 460],
  ['03_O_Grande_Dia.png', 'rings.jpg', 0, 430, 300, 330],

  ['05_Nossa_Galeria.png', 'gallery-main.jpg', 20, 490, 1000, 430],
  ['05_Nossa_Galeria.png', 'gallery-thumb-1.jpg', 30, 955, 160, 255],
  ['05_Nossa_Galeria.png', 'gallery-thumb-2.jpg', 205, 955, 155, 255],
  ['05_Nossa_Galeria.png', 'gallery-thumb-3.jpg', 375, 955, 270, 255],
  ['05_Nossa_Galeria.png', 'gallery-thumb-4.jpg', 660, 955, 160, 255],
  ['05_Nossa_Galeria.png', 'gallery-thumb-5.jpg', 835, 955, 175, 255],

  ['06 Confirme Sua Presença_ Átila & Cíntia.png', 'rsvp-couple.jpg', 0, 80, 941, 230],

  ['07_Mensagens_dos_Convidados.png', 'envelope.jpg', 60, 460, 820, 430],

  ['04_Loja_de_Presentes_Catalogo_Carrinho.png', 'gift-copos.jpg', 35, 715, 410, 195],
  ['04_Loja_de_Presentes_Catalogo_Carrinho.png', 'gift-jantar.jpg', 495, 715, 410, 195],
  ['04_Loja_de_Presentes_Catalogo_Carrinho.png', 'gift-airfryer.jpg', 35, 1105, 410, 195],
  ['04_Loja_de_Presentes_Catalogo_Carrinho.png', 'gift-cama.jpg', 495, 1105, 410, 195],
  ['04_Loja_de_Presentes_Catalogo_Carrinho.png', 'giftshop-hero-box.jpg', 60, 90, 300, 260],

  // Flores adicionais recortadas de cada arte, para decorar os cantos das respectivas seções
  // com o motivo floral específico daquela tela (em vez de reaproveitar sempre a mesma).
  ['03_O_Grande_Dia.png', 'corner-rose-tl.jpg', 0, 80, 230, 260],
  ['03_O_Grande_Dia.png', 'corner-rose-br.jpg', 893, 1086, 250, 290],
  ['03_O_Grande_Dia.png', 'corner-rose-bl.jpg', 0, 990, 175, 230],
  ['05_Nossa_Galeria.png', 'corner-lily-tr.jpg', 850, 0, 191, 270],
  ['07_Mensagens_dos_Convidados.png', 'corner-blossom-tl.jpg', 0, 70, 195, 230],
  ['07_Mensagens_dos_Convidados.png', 'corner-lily-br.jpg', 740, 1280, 201, 392],
  ['04_Loja_de_Presentes_Catalogo_Carrinho.png', 'corner-white-rose-tr.jpg', 800, 95, 141, 230],
  ['04_Loja_de_Presentes_Catalogo_Carrinho.png', 'corner-white-rose-br.jpg', 780, 1500, 161, 172],
];

(async () => {
  for (const [file, out, left, top, width, height] of jobs) {
    const srcPath = path.join(SRC, file);
    const outPath = path.join(OUT, out);
    try {
      await sharp(srcPath)
        .extract({ left, top, width, height })
        .jpeg({ quality: 88 })
        .toFile(outPath);
      console.log('OK', out);
    } catch (err) {
      console.error('FAIL', out, err.message);
    }
  }
})();
