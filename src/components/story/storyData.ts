import churchPhoto from '../../assets/photos/church.jpg';
import ringsPhoto from '../../assets/photos/rings.jpg';
import storyCouple from '../../assets/photos/story-couple.jpg';
import storyPolaroid from '../../assets/photos/story-polaroid.jpg';
import thumb1 from '../../assets/photos/gallery-thumb-1.jpg';
import thumb2 from '../../assets/photos/gallery-thumb-2.jpg';
import thumb3 from '../../assets/photos/gallery-thumb-3.jpg';
import thumb4 from '../../assets/photos/gallery-thumb-4.jpg';
import thumb5 from '../../assets/photos/gallery-thumb-5.jpg';

export interface StoryChapter {
  number: number;
  year: string;
  title: string;
  text: string;
  photo: string;
  photoAlt: string;
  photoClass: string;
}

export interface FilmFrame {
  id: string;
  src: string;
  alt: string;
  imgClass: string;
}

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    number: 1,
    year: '2019',
    title: 'Nosso primeiro encontro',
    text: 'Um café, uma conversa que não quis terminar, e a sensação estranha de já conhecer aquela pessoa.',
    photo: thumb1,
    photoAlt: '2019 — Nosso primeiro encontro ao pôr do sol',
    photoClass: 'object-center scale-[1.15]',
  },
  {
    number: 2,
    year: '2021',
    title: 'Começamos nossa história',
    text: 'Aqui, a amizade se transformou em algo ainda maior. Descobrimos que juntos, a vida fazia muito mais sentido.',
    photo: storyPolaroid,
    photoAlt: '2021 — Começamos nossa história juntos',
    photoClass: 'object-left scale-[1.2]',
  },
  {
    number: 3,
    year: '2024',
    title: 'O pedido de casamento',
    text: 'De joelhos, sem roteiro, só a certeza de que queríamos escrever todos os próximos capítulos juntos.',
    photo: ringsPhoto,
    photoAlt: '2024 — As alianças do nosso pedido de casamento',
    photoClass: 'object-left scale-[1.22]',
  },
  {
    number: 4,
    year: '2026',
    title: 'O grande dia',
    text: 'Agora é hora de celebrar diante de Deus, da família e dos amigos o início da nossa nova jornada.',
    photo: churchPhoto,
    photoAlt: '2026 — Igreja Matriz iluminada para o grande dia',
    photoClass: 'object-center scale-[1.03]',
  },
];

export const FILMSTRIP_FRAMES: FilmFrame[] = [
  {
    id: 'sunset-walk',
    src: thumb1,
    alt: 'Casal caminhando de mãos dadas ao pôr do sol',
    imgClass: 'object-center scale-[1.15]',
  },
  {
    id: 'close-embrace',
    src: storyCouple,
    alt: 'Átila e Cintia ao pôr do sol',
    imgClass: 'object-bottom scale-[1.12]',
  },
  {
    id: 'gold-rings',
    src: thumb2,
    alt: 'Alianças douradas de casamento',
    imgClass: 'object-center scale-[1.15]',
  },
  {
    id: 'church-lights',
    src: churchPhoto,
    alt: 'Igreja Matriz iluminada ao entardecer',
    imgClass: 'object-center scale-[1.03]',
  },
  {
    id: 'golden-hug',
    src: storyPolaroid,
    alt: 'Nosso abraço ao entardecer',
    imgClass: 'object-left scale-[1.2]',
  },
  {
    id: 'horizon-view',
    src: thumb3,
    alt: 'Casal abraçado contemplando o horizonte',
    imgClass: 'object-bottom scale-[1.16]',
  },
  {
    id: 'bridal-bouquet',
    src: thumb4,
    alt: 'Buquê com rosas brancas e flores azuis',
    imgClass: 'object-center scale-[1.15]',
  },
  {
    id: 'golden-lights-walk',
    src: thumb5,
    alt: 'Caminhando de mãos dadas sob luzes douradas',
    imgClass: 'object-center scale-[1.15]',
  },
];
