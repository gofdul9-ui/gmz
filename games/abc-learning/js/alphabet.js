export const LETTER_NAMES = [
  "a",
  "be",
  "ce",
  "de",
  "e",
  "ef",
  "ge",
  "ha",
  "i",
  "je",
  "ka",
  "el",
  "em",
  "en",
  "o",
  "pe",
  "ki",
  "er",
  "es",
  "te",
  "u",
  "ve",
  "we",
  "eks",
  "ye",
  "zet",
];

export const VOWELS = ["A", "I", "U", "E", "O"];

export const SYLLABLE_ROWS = ["B", "M", "P", "K", "S"];
export const VOWEL_COLUMNS = ["A", "I", "U", "E", "O"];

export const PHONEMES = [
  { letter: "B", name: "be", sound: "/b/", file: "b.wav" },
  { letter: "M", name: "em", sound: "/m/", file: "m.wav" },
  { letter: "S", name: "es", sound: "/s/", file: "s.wav" },
  { letter: "K", name: "ka", sound: "/k/", file: "k.wav" },
];

export const SONGS = {
  alphabet: {
    title: "A–Z",
    label: "Lagu Alfabet",
    music: "abc-background.mp3",
    lyrics: [
      "A, be, ce, de, e, ef, ge",
      "Ha, i, je, ka, el, em, en, o, pe",
      "Ki, er, es, te, u, ve",
      "We, eks, ye, zet",
      "Huruf semua, asyik sekali!",
    ],
  },
  vowels: {
    title: "AIUEO",
    label: "Lagu Vokal",
    music: "vowel-background.mp3",
    lyrics: [
      "Ayo teman belajar bersama",
      "Ada lima huruf istimewa",
      "A, I, U, E, O",
      "Mari kenali bunyinya",
      "A untuk apel",
      "I untuk ikan",
      "U untuk ular",
      "E untuk ember",
      "O untuk obor",
      "A, I, U, E, O",
      "Yuk bermain bersama Phoebe!",
    ],
  },
};

export function syllableExample(syllable) {
  const examples = {
    BA: ["Bola", "⚽"],
    BI: ["Bintang", "⭐"],
    BU: ["Buku", "📚"],
    BE: ["Bebek", "🦆"],
    BO: ["Boneka", "🧸"],
    MA: ["Mama", "💗"],
    MI: ["Mimi", "🐱"],
    MU: ["Musik", "🎵"],
    ME: ["Meja", "🪑"],
    MO: ["Mobil", "🚗"],
    PA: ["Padi", "🌾"],
    PI: ["Pisang", "🍌"],
    PU: ["Puding", "🍮"],
    PE: ["Pelangi", "🌈"],
    PO: ["Pohon", "🌳"],
    KA: ["Kapal", "⛵"],
    KI: ["Kijang", "🦌"],
    KU: ["Kue", "🧁"],
    KE: ["Kelinci", "🐰"],
    KO: ["Kolam", "🪷"],
    SA: ["Sapi", "🐄"],
    SI: ["Singa", "🦁"],
    SU: ["Susu", "🥛"],
    SE: ["Semut", "🐜"],
    SO: ["Soto", "🍲"],
  };
  return examples[syllable] || null;
}
