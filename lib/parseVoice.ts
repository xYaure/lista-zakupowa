// Zamienia podyktowany tekst na listę produktów.
// "mleko, dwa chleby i kilogram jabłek" ->
//   mleko ×1, chleby ×2, "1 kg jabłek" ×1

import { belongsTo, isAdjective, isProduct } from "./guessCategory";

export type VoiceItem = { name: string; quantity: number };

const NUMBERS: Record<string, number> = {
  jeden: 1,
  jedna: 1,
  jedno: 1,
  jedną: 1,
  dwa: 2,
  dwie: 2,
  trzy: 3,
  cztery: 4,
  pięć: 5,
  sześć: 6,
  siedem: 7,
  osiem: 8,
  dziewięć: 9,
  dziesięć: 10,
  jedenaście: 11,
  dwanaście: 12,
  trzynaście: 13,
  czternaście: 14,
  piętnaście: 15,
  szesnaście: 16,
  siedemnaście: 17,
  osiemnaście: 18,
  dziewiętnaście: 19,
  dwadzieścia: 20,
  trzydzieści: 30,
  czterdzieści: 40,
  pięćdziesiąt: 50,
  sto: 100,
  dwieście: 200,
  trzysta: 300,
  czterysta: 400,
  pięćset: 500,
  pół: 0.5,
  półtora: 1.5,
  półtorej: 1.5,
};

// Waga i objętość: zostają w nazwie, bo ilość w bazie to liczba sztuk.
const MEASURES: Record<string, string> = {
  kg: "kg",
  kilo: "kg",
  kilogram: "kg",
  kilogramy: "kg",
  kilogramów: "kg",
  kilograma: "kg",
  g: "g",
  gram: "g",
  gramy: "g",
  gramów: "g",
  dag: "dag",
  deko: "dag",
  deka: "dag",
  l: "l",
  litr: "l",
  litry: "l",
  litrów: "l",
  litra: "l",
  ml: "ml",
  mililitrów: "ml",
};

const PIECES = new Set(["sztuka", "sztuki", "sztuk", "sztukę", "szt"]);

// Po opakowaniu zawsze następuje nazwa produktu: "dwie paczki makaronu".
const CONTAINERS =
  /^(opakowa(nie|nia|ń)|pacz(ka|ki|kę|ek)|butel(ka|ki|kę|ek)|pusz(ka|ki|kę|ek)|słoik(i|ów)?|karton(y|ów)?|zgrzew(ka|ki|kę|ek)|pęcz(ek|ki|ków)|głów(ka|ki|kę|ek)|kost(ka|ki|kę|ek)|wor(ek|ki|ków)|toreb(ka|ki|kę|ek)|tabliczk(a|i|ę)|tabliczek|rol(ka|ki|kę|ek))$/;

const SEPARATORS = new Set([
  "i",
  "oraz",
  "plus",
  "potem",
  "jeszcze",
  "też",
  "także",
  "również",
  "a",
]);

const FILLERS = new Set([
  "dodaj",
  "dopisz",
  "zapisz",
  "kup",
  "kupić",
  "kupię",
  "potrzebuję",
  "potrzeba",
  "trzeba",
  "muszę",
  "musimy",
  "proszę",
  "poproszę",
  "chcę",
  "eee",
  "yyy",
  "no",
  "to",
  "będzie",
]);

// Częste produkty. Telefon często nie wstawia przecinków, więc po tych
// słowach poznajemy, że w "mleko chleb masło" zaczął się kolejny produkt.
const PRODUCTS = new Set(
  `mleko chleb chleby bułka bułki bułkę masło ser sery jajka jajko jogurt jogurty
  śmietana śmietanę śmietanka twaróg kefir maślanka margaryna
  szynka szynkę kiełbasa kiełbasę parówki boczek kurczak kurczaka łosoś ryba tuńczyk
  ziemniaki ziemniaków pomidor pomidory pomidorów ogórek ogórki ogórków cebula cebulę
  cebule czosnek marchew marchewka marchewki papryka paprykę sałata sałatę kapusta
  kapustę brokuł brokuły kalafior pieczarki cukinia cukinię szpinak rzodkiewka
  rzodkiewki pietruszka koperek
  jabłko jabłka jabłek banan banany bananów pomarańcze pomarańcza mandarynki
  cytryna cytryny cytrynę gruszka gruszki winogrona truskawki maliny borówki
  arbuz awokado śliwki
  makaron ryż kasza kaszę mąka mąkę cukier sól pieprz olej oliwa oliwę ocet
  ketchup majonez musztarda musztardę sos dżem miód nutella płatki musli
  kawa kawę herbata herbatę kakao woda wodę sok soki cola piwo wino
  czekolada czekoladę ciastka chipsy lody cukierki orzechy drożdże budyń
  papier ręczniki chusteczki mydło szampon proszek płyn pasta pastę worki
  gąbki żel dezodorant pieluchy karma karmę żwirek baterie`.split(/\s+/),
);

// Po tych słowach rzeczownik należy jeszcze do tego samego produktu
// ("ser do pizzy", "chusteczki dla dzieci").
const JOINERS = new Set([
  "z",
  "ze",
  "do",
  "dla",
  "bez",
  "na",
  "w",
  "we",
  "o",
  "od",
  "typu",
  "smak",
]);

const known = (word: string) => PRODUCTS.has(word) || isProduct(word);

// Po nich zawsze zaczyna się coś nowego, nawet po "pizza" czy "ser".
const STARTERS = new Set(["mleko", "chleb", "bułki", "masło", "jajka", "woda"]);

const LOOKS_LIKE_ADJECTIVE =
  /(ż|n|ł|t|w|sk|ck|k|d|st|rn|z|ch|sz|ż|bi|pi|gi)(y|a|e|ie)$/;

const DIGITS = /^\d+(?:[.,]\d+)?$/;

function toNumber(word: string): number | null {
  if (DIGITS.test(word)) return Number(word.replace(",", "."));
  return Object.hasOwn(NUMBERS, word) ? NUMBERS[word] : null;
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

type Draft = {
  amount: number | null;
  measure: string;
  measureLast?: boolean; // "mleko 2 litry", nie "2 litry mleka"
  words: string[];
};
const emptyDraft = (): Draft => ({ amount: null, measure: "", words: [] });

function finish(d: Draft): VoiceItem | null {
  const name = lowerFirst(d.words.join(" ")).slice(0, 100);
  if (!name) return null;
  const amount = d.amount ?? 1;

  if (d.measure) {
    const size = `${String(amount).replace(".", ",")} ${d.measure}`;
    return {
      name: d.measureLast ? `${name} ${size}` : `${size} ${name}`,
      quantity: 1,
    };
  }
  if (!Number.isInteger(amount))
    return { name: `${String(amount).replace(".", ",")} ${name}`, quantity: 1 };
  return { name, quantity: Math.min(Math.max(amount, 1), 999) };
}

function parsePhrase(phrase: string): VoiceItem[] {
  const tokens = phrase
    .replace(/(\d)\s+%/g, "$1%")
    .replace(/(\d)(kg|dag|g|ml|l)(?=\s|$)/gi, "$1 $2")
    .replace(/(^|\s)(?:x|×)\s*(\d+)(?=\s|$)/gi, "$1razy $2")
    .split(/\s+/)
    .filter(Boolean);

  const items: VoiceItem[] = [];
  let d = emptyDraft();
  const flush = () => {
    const item = finish(d);
    if (item) items.push(item);
    d = emptyDraft();
  };

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const word = token.toLowerCase();
    const next = tokens[i + 1]?.toLowerCase();

    // "dwa i pół"
    if (
      word === "i" &&
      next === "pół" &&
      d.amount !== null &&
      !d.words.length
    ) {
      d.amount += 0.5;
      i++;
      continue;
    }
    if (SEPARATORS.has(word)) {
      flush();
      continue;
    }
    if (!d.words.length && d.amount === null && FILLERS.has(word)) continue;

    // "mleko razy dwa"
    if (word === "razy" && d.words.length && next && toNumber(next) !== null) {
      d.amount = toNumber(next);
      i++;
      flush();
      continue;
    }

    // "cztery bułki kilogram kurczaka": miara zaczyna kolejny produkt,
    // a na końcu frazy dotyczy poprzedniego ("mleko litr")
    if (d.words.length && !d.measure && Object.hasOwn(MEASURES, word)) {
      if (next === undefined && d.amount === null) {
        d.amount = 1;
        d.measure = MEASURES[word];
        d.measureLast = true;
        continue;
      }
      if (next !== undefined) {
        flush();
        d.amount = 1;
        d.measure = MEASURES[word];
        continue;
      }
    }

    const number = toNumber(word);
    if (number !== null) {
      if (d.words.length) {
        // liczba na końcu albo przed "sztuki" dotyczy poprzedniego produktu
        const last = next === undefined;
        const pieces = next !== undefined && PIECES.has(next);
        if (d.amount === null && (last || pieces)) {
          d.amount = number;
          if (pieces) i++;
          flush();
          continue;
        }
        // "mleko 2 litry" na końcu frazy
        if (
          d.amount === null &&
          next &&
          Object.hasOwn(MEASURES, next) &&
          i + 2 >= tokens.length
        ) {
          d.amount = number;
          d.measure = MEASURES[next];
          d.measureLast = true;
          i++;
          flush();
          continue;
        }
        flush();
      }
      // "dwadzieścia pięć" -> 25
      d.amount =
        d.amount !== null && d.amount >= 20 && number < 10 && !DIGITS.test(word)
          ? d.amount + number
          : number;
      continue;
    }

    if (!d.words.length && !d.measure) {
      if (Object.hasOwn(MEASURES, word)) {
        d.amount ??= 1;
        d.measure = MEASURES[word];
        continue;
      }
      if (d.amount !== null && PIECES.has(word)) continue;
    }

    const previous = d.words.at(-1)?.toLowerCase();
    if (
      previous &&
      !JOINERS.has(previous) &&
      !CONTAINERS.test(previous) &&
      (CONTAINERS.test(word) ||
        (known(word) &&
          !(
            belongsTo(previous, word) &&
            !STARTERS.has(word) &&
            !JOINERS.has(d.words.at(-2)?.toLowerCase() ?? "")
          ) &&
          // "czerwona papryka" to jeden produkt
          (d.words.some((w) => known(w.toLowerCase())) ||
            !LOOKS_LIKE_ADJECTIVE.test(previous))))
    )
      flush();

    d.words.push(token);
  }
  flush();
  return items;
}

const DESCRIPTION =
  /^(żółt|biał|czerwon|zielon|czarn|duż|mał|śwież|gazowan|niegazowan|naturaln|słodk|ostr|kwaśn|pełnoziarnist|razow|tost|toaletow)\S*$/;

function continues(phrase: string) {
  const words = phrase.toLowerCase().split(/\s+/);
  return (
    JOINERS.has(words[0]) ||
    (words.length === 1 &&
      (isAdjective(words[0]) || DESCRIPTION.test(words[0])))
  );
}

/**
 * Zapamiętuje pauzy w mówieniu. Telefon oddaje tekst, który ciągle rośnie,
 * więc nowe słowa po przerwie oznaczają kolejny produkt.
 */
export function createPauseSplitter(pauseMs = 1000) {
  let last: string[] = [];
  let changedAt = 0;
  let breaks: { at: number; word: string }[] = [];

  return (transcript: string, now: number): string[] => {
    const words = transcript.split(/\s+/).filter(Boolean);
    const clean = (w: string | undefined) =>
      (w ?? "").toLowerCase().replace(/[.,;!?]+$/, "");

    if (words.length > last.length) {
      if (last.length > 0 && now - changedAt >= pauseMs)
        breaks.push({ at: last.length, word: clean(last.at(-1)) });
      changedAt = now;
    } else if (words.join(" ") !== last.join(" ")) changedAt = now;
    last = words;

    // telefon czasem poprawia wcześniejsze słowa; wtedy pauza przepada
    breaks = breaks.filter(
      (b) => b.at < words.length && clean(words[b.at - 1]) === b.word,
    );
    const cuts = [0, ...breaks.map((b) => b.at), words.length];
    return cuts
      .slice(1)
      .map((end, i) => words.slice(cuts[i], end).join(" "))
      .filter(Boolean);
  };
}

const isOnlyAmount = (phrase: string) =>
  phrase
    .toLowerCase()
    .split(/\s+/)
    .every((w) => toNumber(w) !== null || Object.hasOwn(MEASURES, w));

export function parseVoice(phrases: string[]): VoiceItem[] {
  const parts = phrases
    // przecinek w "3,2%" nie rozdziela produktów
    .flatMap((p) => p.split(/,(?!\d)|[;\n!?]|\.(?!\d)/))
    .map((p) => p.trim())
    .filter(Boolean);

  // "dwa" (pauza) "chleby" to jeden produkt
  for (let i = parts.length - 2; i >= 0; i--)
    if (isOnlyAmount(parts[i]))
      parts.splice(i, 2, `${parts[i]} ${parts[i + 1]}`);

  // "ser" (pauza) "żółty" albo "ser" (pauza) "do pizzy" też
  for (let i = parts.length - 1; i > 0; i--)
    if (continues(parts[i]))
      parts.splice(i - 1, 2, `${parts[i - 1]} ${parts[i]}`);

  const items = parts.flatMap(parsePhrase);

  // ten sam produkt powiedziany dwa razy = większa ilość
  const merged = new Map<string, VoiceItem>();
  for (const item of items) {
    const key = item.name.toLowerCase();
    const same = merged.get(key);
    if (same) same.quantity = Math.min(same.quantity + item.quantity, 999);
    else merged.set(key, { ...item });
  }
  return [...merged.values()].slice(0, 50);
}
