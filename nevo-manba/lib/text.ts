/**
 * Matnni bir xillashtirish — qidiruv shu yerdan boshlanadi.
 *
 * Mijoz "труба 75", "75 lik truba", "TRUBA 75mm" deb yozishi mumkin.
 * Hammasi bir xil tokenlarga aylanishi kerak.
 */

/** Kirill -> lotin. Ruscha yozilgan so'rov ham topilsin. */
const CYRILLIC: Array<[RegExp, string]> = [
  [/щ/g, "sh"], [/ш/g, "sh"], [/ч/g, "ch"], [/ц/g, "ts"], [/ю/g, "yu"],
  [/я/g, "ya"], [/ё/g, "yo"], [/ж/g, "j"], [/х/g, "x"], [/ъ/g, ""],
  [/ь/g, ""], [/ы/g, "i"], [/э/g, "e"], [/а/g, "a"], [/б/g, "b"],
  [/в/g, "v"], [/г/g, "g"], [/д/g, "d"], [/е/g, "e"], [/з/g, "z"],
  [/и/g, "i"], [/й/g, "y"], [/к/g, "k"], [/л/g, "l"], [/м/g, "m"],
  [/н/g, "n"], [/о/g, "o"], [/п/g, "p"], [/р/g, "r"], [/с/g, "s"],
  [/т/g, "t"], [/у/g, "u"], [/ф/g, "f"], [/ў/g, "o"], [/қ/g, "q"],
  [/ғ/g, "g"], [/ҳ/g, "h"],
];

/** Kichik harf, apostroflarni bir xillashtirish, kirillni lotinga o'tkazish. */
export function normalize(value: string): string {
  let s = (value ?? "").toLowerCase();
  s = s.replace(/[’‘ʻʼ`´']/g, "'");
  for (const [re, to] of CYRILLIC) s = s.replace(re, to);
  return s.replace(/\s+/g, " ").trim();
}

/**
 * Qidiruvda ma'no bermaydigan qo'shimchalar.
 * "75 lik truba" -> ["75", "truba"]
 */
const NOISE = new Set([
  "lik", "li", "ta", "ta.", "dona", "dona.", "uchun", "va", "bilan",
  "ning", "dan", "ga", "da", "ni", "gi", "ular", "bor", "yoq",
  "the", "and", "for", "of", "dlya", "sht", "pcs",
]);

/** O'lchov birliklari — raqamga yopishgan bo'lsa ajratiladi. */
const UNIT_SUFFIX = /^(\d+(?:[.,]\d+)?)(mm|sm|cm|m|dm|d|du|kg|gr|g|l|mkm|kvt|vt|bar|atm)$/;

/**
 * Matnni qidiruv tokenlariga ajratadi.
 * "Vero 90 daraja burilish dm75" ->
 *   ["vero", "90", "daraja", "burilish", "dm", "75"]
 */
export function tokenize(value: string): string[] {
  const s = normalize(value);
  const out: string[] = [];

  for (const part of s.split(/[^a-z0-9'/.,]+/)) {
    if (!part) continue;

    // "1/2" kabi o'lchamni butun saqlaymiz
    if (/^\d+\/\d+$/.test(part)) {
      out.push(part);
      continue;
    }

    const clean = part.replace(/^[.,']+|[.,']+$/g, "");
    if (!clean || NOISE.has(clean)) continue;

    // "75mm" -> "75" + "mm"
    const m = clean.match(UNIT_SUFFIX);
    if (m) {
      out.push(m[1].replace(",", "."));
      out.push(m[2]);
      continue;
    }
    // "dm75", "pn16", "truba75" -> harf qismi + raqam qismi
    const m2 = clean.match(/^([a-z]+)(\d+(?:[.,]\d+)?)$/);
    if (m2) {
      out.push(m2[1]);
      out.push(m2[2].replace(",", "."));
      continue;
    }

    // "20x1.5" kabi -> ikkala son
    if (/^\d+(?:[.,]\d+)?x\d+(?:[.,]\d+)?$/.test(clean)) {
      for (const n of clean.split("x")) out.push(n.replace(",", "."));
      continue;
    }

    out.push(clean);
  }
  return out;
}

/**
 * Sinonimlar — bir tushunchaning turli aytilishi.
 * Kalit: kanonik shakl. Qiymat: shu tushunchaga olib keladigan so'zlar.
 */
const SYNONYM_GROUPS: string[][] = [
  ["truba", "trubka", "quvur", "quvuri", "pipe", "труба"],
  /*
    DIQQAT: zadvijka va kran BIR GURUHGA qo'shilmaydi.
    Ular santexnikada boshqa-boshqa mahsulot: zadvijka — shiberli,
    kran — sharli/ventilli. Bitta guruhga qo'shilganda "zadvijka"
    deb qidirilganda yong'in krani va sharli kran birinchi chiqib
    ketardi, chunki hammasi bir kanonik so'zga aylanardi.
  */
  ["kran", "ventil", "valve"],
  ["zadvijka", "zadvishka", "zadvijkalar", "shiber", "задвижка"],
  ["zatvor", "затвор", "diskli", "butterfly"],
  ["sharkran", "sharli", "sharovoy", "sharoviy", "ball"],
  ["burchak", "otvod", "burilish", "elbow", "ugol", "ugolnik"],
  ["troynik", "trojnik", "tee", "uchlik"],
  ["mufta", "coupling", "ulagich", "bogla", "boglash"],
  ["zaglushka", "tiqin", "yopqich", "qopqoq", "plug"],
  ["adapter", "perexod", "otish", "otishlar", "perehodnik"],
  ["nipel", "nippel", "soska"],
  ["smesitel", "aralashtirgich", "mikser", "mixer", "kranbuksa"],
  ["radiator", "batareya", "isitgich", "sekstiya", "seksiya"],
  ["kotyol", "kotel", "boyler", "qozon"],
  ["kollektor", "manifold", "grebenka", "taroq"],
  ["nasos", "pompa", "pump", "nasosi"],
  ["filtr", "filter", "suzgich", "grjazevik"],
  ["shlang", "podvodka", "moslashuvchan", "gibkaya"],
  ["germetik", "silikon", "hermetik", "zichlagich"],
  ["kopik", "pena", "penka", "montaj"],
  ["lenta", "fum", "ptfe", "tasma"],
  ["unitaz", "hojatxona", "tualet"],
  ["rakovina", "umivalnik", "moyka", "chignoq"],
  ["vanna", "vannaxona"],
  ["kabina", "dushkabina", "dush"],
  ["sement", "tsement", "cement"],
  ["krestovina", "krest", "xoch"],
  ["klapan", "qaytargich", "obratniy", "obratka"],
  ["klipsa", "xomut", "qisqich", "skoba"],
];

const SYNONYM: Map<string, string> = (() => {
  const map = new Map<string, string>();
  for (const group of SYNONYM_GROUPS) {
    const canonical = group[0];
    for (const word of group) map.set(word, canonical);
  }
  return map;
})();

/**
 * O'zbekcha egalik/ko'plik qo'shimchalari.
 * "trubasi" -> "truba", "kranlar" -> "kran", "mahsulotning" -> "mahsulot".
 * Faqat o'zak 4 harfdan uzun qolsa kesiladi.
 */
const SUFFIXES = ["laridan", "larida", "larini", "larning", "lari", "lar",
                  "ning", "dan", "ga", "da", "ni", "si", "cha", "i"];

function stem(token: string): string {
  if (/\d/.test(token) || token.length < 5) return token;
  for (const suffix of SUFFIXES) {
    if (token.endsWith(suffix)) {
      const root = token.slice(0, -suffix.length);
      if (root.length >= 4) return root;
    }
  }
  return token;
}

/** So'zni kanonik shaklga keltiradi ("sharovoy" -> "sharkran"). */
export function canonical(token: string): string {
  const direct = SYNONYM.get(token);
  if (direct) return direct;
  const root = stem(token);
  return SYNONYM.get(root) ?? root;
}

/** Tokenlarni kanonik shaklda qaytaradi (takrorlanmagan). */
export function canonicalTokens(value: string): string[] {
  return [...new Set(tokenize(value).map(canonical))];
}

/**
 * Bir harf xatosiga chidamli taqqoslash (Levenshtein <= 1).
 * Faqat 4 harfdan uzun so'zlarga qo'llanadi — aks holda noto'g'ri
 * natija ko'payadi ("kran" va "kron" boshqa narsa bo'lishi mumkin).
 */
export function closeEnough(a: string, b: string): boolean {
  if (a === b) return true;
  if (a.length < 4 || b.length < 4) return false;
  if (Math.abs(a.length - b.length) > 1) return false;

  let i = 0;
  let j = 0;
  let diff = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++diff > 1) return false;
    if (a.length > b.length) i++;
    else if (a.length < b.length) j++;
    else {
      i++;
      j++;
    }
  }
  return diff + (a.length - i) + (b.length - j) <= 1;
}
