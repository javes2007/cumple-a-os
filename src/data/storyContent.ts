export interface StorySection {
  id: string;
  chapterLabel: string;
  pinSymbol: string;
  coordinates: string;
  title: string;
  narration: string;
  lines: string[];
  accentHue: "plum" | "rose" | "gold" | "violet" | "celebration";
  defaultPhoto?: string;
  photoCaption?: string;
  tiltDeg?: number;
  // Normalized coordinates (0-100) for the desktop map canvas
  mapPos: { x: number; y: number };
  isCelebration?: boolean;
}

export const INTRO_CONTENT = {
  eyebrow: "Un mapa secreto pensado para ti",
  message:
    "Hay personas que llegan a nuestras vidas y se convierten en algo especial...",
  cta: "Descubre tu sorpresa",
};

export const STORY_SECTIONS: StorySection[] = [
  {
    id: "section-1",
    chapterLabel: "Parada I",
    pinSymbol: "I",
    coordinates: "10°14' N · 75°30' O",
    title: "Una persona especial",
    narration:
      "Hoy es un día especial, porque celebramos la vida de alguien que merece muchas cosas bonitas. Yeribeth, esta pequeña sorpresa es para ti.",
    lines: [
      "Hoy es un día especial, porque celebramos la vida de alguien que merece muchas cosas bonitas.",
      "Yeribeth, esta pequeña sorpresa es para ti.",
    ],
    accentHue: "plum",
    defaultPhoto: "/src/assets/images/map_memory_special_1796497155016.jpg",
    photoCaption: "El comienzo del recorrido",
    tiltDeg: -2.5,
    mapPos: { x: 18, y: 74 },
  },
  {
    id: "section-2",
    chapterLabel: "Parada II",
    pinSymbol: "II",
    coordinates: "14°08' N · 71°19' O",
    title: "El valor de tu amistad",
    narration:
      "A veces no hacen falta grandes palabras para expresar lo importante que puede llegar a ser alguien. Quiero que sepas que valoro muchísimo tu amistad y que me alegra tenerte en mi vida.",
    lines: [
      "A veces no hacen falta grandes palabras para expresar lo importante que puede llegar a ser alguien.",
      "Quiero que sepas que valoro muchísimo tu amistad y que me alegra tenerte en mi vida.",
    ],
    accentHue: "rose",
    defaultPhoto: "/src/assets/images/map_memory_friendship_1796497156643.jpg",
    photoCaption: "Momentos que se guardan",
    tiltDeg: 2,
    mapPos: { x: 35, y: 34 },
  },
  {
    id: "section-3",
    chapterLabel: "Parada III",
    pinSymbol: "III",
    coordinates: "18°42' N · 68°05' O",
    title: "Algo que quiero que sepas",
    narration:
      "Quiero que nunca olvides que eres una persona especial. Te quiero mucho, Yeribeth, y espero que la vida te regale momentos hermosos, personas sinceras y muchísimas razones para sonreír.",
    lines: [
      "Quiero que nunca olvides que eres una persona especial.",
      "Te quiero mucho, Yeribeth, y espero que la vida te regale momentos hermosos, personas sinceras y muchísimas razones para sonreír.",
    ],
    accentHue: "gold",
    defaultPhoto: "/src/assets/images/map_memory_cherish_1796497154921.jpg",
    photoCaption: "Razones para sonreír",
    tiltDeg: -1.8,
    mapPos: { x: 60, y: 68 },
  },
  {
    id: "section-4",
    chapterLabel: "Parada IV",
    pinSymbol: "IV",
    coordinates: "22°55' N · 64°12' O",
    title: "Un deseo para ti",
    narration:
      "Le pido a Dios que te cuide siempre, que ilumine tus caminos y que te permita cumplir cada uno de tus sueños. Que nunca pierdas esa esencia que te hace especial.",
    lines: [
      "Le pido a Dios que te cuide siempre, que ilumine tus caminos y que te permita cumplir cada uno de tus sueños.",
      "Que nunca pierdas esa esencia que te hace especial.",
    ],
    accentHue: "violet",
    defaultPhoto: "/src/assets/images/map_memory_wish_1796497156602.jpg",
    photoCaption: "Luz en cada camino",
    tiltDeg: 2.4,
    mapPos: { x: 76, y: 26 },
  },
  {
    id: "celebration",
    chapterLabel: "Destino Final",
    pinSymbol: "★",
    coordinates: "25°00' N · 60°00' O",
    title: "¡FELIZ CUMPLEAÑOS, YERIBETH!",
    narration:
      "Y bueno... esta pequeña sorpresa llega a su final, pero quiero que te quedes con algo: te quiero mucho y tu amistad significa muchísimo para mí. Espero que disfrutes cada instante de tu día. Nunca dejes de sonreír. ¡Feliz cumpleaños!",
    lines: [
      "Y bueno... esta pequeña sorpresa llega a su final, pero quiero que te quedes con algo: te quiero mucho y tu amistad significa muchísimo para mí.",
      "Espero que disfrutes cada instante de tu día. Nunca dejes de sonreír. ¡Feliz cumpleaños!",
    ],
    accentHue: "celebration",
    photoCaption: "El tesoro del recorrido",
    mapPos: { x: 86, y: 72 },
    isCelebration: true,
  },
];
