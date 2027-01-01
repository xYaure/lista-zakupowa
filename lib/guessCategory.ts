// Dobiera kategorię użytkownika do produktu, np. "1 kg kurczaka" -> "Mięso".
// Słowa to początki wyrazów bez polskich znaków, więc łapią odmianę
// ("bulk" = bułka, bułki, bułek). "$" na końcu oznacza całe słowo.

type Group = {
  categories: string[]; // po czym poznać kategorię, od najlepszej
  products: string[];
  notFood?: boolean; // nie wrzucaj do "Jedzenie" ani "Spożywcze"
};

const list = (s: string) => s.trim().split(/\s+/);

const GROUPS: Group[] = [
  {
    categories: list("nabial mlecz mleko lodowk"),
    products:
      list(`mlek mleczk maslo$ masla$ maselk maslank ser$ sera$ sery$ serow$ serek serk
      jogurt smietan twarog kefir margaryn jajk jajek jaja$ jaj$ mozzarell feta$ fety$
      fete$ parmezan gouda goude goudy camembert skyr mascarpone ricott burrat`),
  },
  {
    categories: list("pieczyw piekarn chleb bulk"),
    products:
      list(`chleb bulk bulek bulecz bagiet rogal kajzerk tost ciabatt pit$ pita$ pity$
      tortill drozdzowk paczki$ paczkow$ croissant chalk grahamk precel precl`),
  },
  {
    categories: list("mies rzezni wedlin"),
    products:
      list(`mies kurcza indyk wolow wieprz schab karkow filet piers$ piersi$ udk udziec
      mielon zeber zeberk kaczk stek$ steki$ stekow$ watrobk skrzydel`),
  },
  {
    categories: list("wedlin mies"),
    products:
      list(`wedlin szynk kielbas parowk boczek boczk salami kabanos pasztet poledwic
      kaszank balero metk mortadel frankfurter salceson`),
  },
  {
    categories: list("ryb mies mrozon"),
    products: list(
      "ryb losos tunczyk sledz dorsz makrel pstrag krewetk mintaj",
    ),
  },
  {
    categories: list("warzyw ryneczek zielenin"),
    products:
      list(`warzyw ziemniak pomidor ogork ogorek cebul czosnek czosnk marchew papryk
      salat kapust brokul kalafior pieczark grzyb cukini szpinak rzodkiew pietruszk
      koperek koperk szczypior burak burac por$ pory$ pora$ selek seler baklazan dyni
      bazyli rukol imbir batat fasolk szparag awokado kielk kukurydz groszek groszk`),
  },
  {
    categories: list("owoc ryneczek"),
    products:
      list(`owoc jablk jablek banan pomarancz mandaryn cytryn limonk gruszk
      gruszek winogron truskaw malin borow arbuz sliw brzoskwin nektaryn kiwi$ mango$
      ananas czeresn wisni wisien melon porzecz jagod morel granat grejpfrut`),
  },
  {
    categories: list("sypk makaron kasz ryz maka sucha suche zboz"),
    products:
      list(`makaron spaghetti ryz$ ryzu$ ryze$ kasz maka$ maki$ make$ cukier cukr platk musli$
      granol owsian drozdze$ drozdzy$ budyn kisiel galaretk soczewic ciecierzyc fasol
      bulgur kuskus siemi`),
  },
  {
    categories: list("przypraw sos dodatk sypk"),
    products:
      list(`sol$ soli$ pieprz przypraw oregano curry$ cynamon ketchup majonez musztard
      sos$ sosu$ sosy$ sosow$ ocet$ octu$ olej oliw bulion kostk rosolow wanili
      pesto$ maggi$ koncentrat przecier`),
  },
  {
    categories: list("przetwor konserw puszk sloik suche dodatk warzyw"),
    products: list("konserw passat oliwki$ kiszon"),
  },
  {
    categories: list("napoj napoi picie pici woda kaw"),
    products:
      list(`woda$ wody$ wode$ sok$ soku$ soki$ sokow$ cola$ coli$ cole$ pepsi napoj
      napoi lemoniad nektar oranzad sprite$ fanta$ fanty$ fante$ syrop energetyk
      kaw herbat kakao$`),
  },
  {
    categories: list("alkohol piwo napoj napoi"),
    products: list(
      "piw wino$ wina$ win$ wodk whisky$ rum$ gin$ likier szampan prosecco$",
    ),
  },
  {
    categories: list("slodycz slodk przekask snack"),
    products:
      list(`czekolad ciast cukierk cukierek lizak baton wafel wafl herbatnik zelk guma$
      gumy$ gume$ delicj pralin dzem miod$ miodu$ nutell powidl`),
  },
  {
    categories: list("przekask snack slodycz slodk"),
    products:
      list(`chips czips paluszk orzech orzesz popcorn krakers chrupk nachos
      pestk migdal pistacj`),
  },
  {
    categories: list("gotow dani garmaz mrozon"),
    products:
      list(`salatk pierog golabk bigos zapiekank lazani sushi hummus zup nalesnik
      krokiet kanapk golabek burger hamburger kotlet krupnik zurek zurk rosol$ rosolu$`),
  },
  {
    categories: list("mrozon zamraz slodycz slodk"),
    products: list("mrozon pizz frytk lody$ lodow$ pyzy$ knedl"),
  },
  {
    notFood: true,
    categories: list("higien kosmet lazienk drogeri chemi"),
    products:
      list(`szampon mydl zel$ zelu$ zele$ dezodorant antyperspirant krem balsam odzywk
      szczoteczk nitk podpask tampon maszynk golark patyczk wacik chusteczk
      papier toaletow`),
  },
  {
    notFood: true,
    categories: list("chemi czysto sprzat srodk drogeri dom higien"),
    products:
      list(`plyn proszek proszk domestos kapsulk tabletk gabk worki$ workow$ recznik
      scierecz scierk odplamiacz wybielacz zmywak foli odswiezacz serwetk mop$
      mopa$ detergent odkamieniacz`),
  },
  {
    notFood: true,
    categories: list("dzieck dzieci niemowl bobas higien"),
    products: list("pieluch pampers smoczek smoczk kaszk"),
  },
  {
    notFood: true,
    categories: list("zwierz kot pies psa karma"),
    products: list("karm zwirek zwirk przysmak"),
  },
  {
    notFood: true,
    categories: list("dom gospodar agd inne"),
    products: list("bateri zarowk swieczk zapalk zapalniczk tasm sznurek"),
  },
];

// Całe zwroty, w których pierwsze słowo myli.
const PHRASES: [RegExp, string][] = [
  [/past\w* do zeb/, "szampon"],
  [/plyn\w* (do kapieli|micelarn)|zel\w* pod/, "szampon"],
  [/prosz\w* do pieczeni|sod\w* oczyszczon/, "maka"],
  [/bulk\w* tart/, "maka"],
  [/platk\w* kosmet/, "wacik"],
  [/papier\w* do pieczeni/, "folia"],
  [/mrozon/, "mrozonka"],
  [/mas\w* orzechow/, "nutella"],
  [/(mieso|miesa) mielon/, "mieso"],
  [/rybn/, "ryba"],
  [/papryk\w* (slodk|ostr|mielon|wedzon)/, "przyprawa"],
];

const GENERAL = list("spozyw jedzeni zywnos");
const MEASURES = new Set(
  list(
    "kg g dag l ml opakowanie opakowania paczka paczki butelka butelki puszka puszki sloik sloiki karton kartony zgrzewka peczek glowka worek torebka kostka kostki",
  ),
);

const plain = (s: string) =>
  s
    .toLowerCase()
    .replaceAll("ł", "l")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const wordsOf = (s: string) => plain(s).match(/[a-z]+/g) ?? [];

const fits = (word: string, stem: string) =>
  stem.endsWith("$") ? word === stem.slice(0, -1) : word.startsWith(stem);

function groupOfWord(word: string): Group | undefined {
  let best: Group | undefined;
  let length = 0;
  for (const group of GROUPS)
    for (const stem of group.products)
      if (stem.length > length && fits(word, stem)) {
        best = group;
        length = stem.length;
      }
  return best;
}

function groupOf(name: string): Group | undefined {
  const text = plain(name);
  const phrase = PHRASES.find(([pattern]) => pattern.test(text));
  const words = phrase
    ? [phrase[1]]
    : wordsOf(name).filter((w) => !MEASURES.has(w));

  // liczy się pierwsze znane słowo: "sok jabłkowy" to sok
  for (const word of words) {
    const group = groupOfWord(word);
    if (group) return group;
  }
}

// Przymiotniki opisują poprzednie słowo: "masło orzechowe", "sok jabłkowy".
const ADJECTIVE =
  /(ow(y|a|e|ego|ej)|sk(i|a|ie)|[ij]an(y|a|e)|(kiszon|mielon|wedzon|mrozon|rybn|miesn|mleczn)\w*)$/;

export const isAdjective = (word: string) => ADJECTIVE.test(plain(word));

// "ser gouda", "pierś kurczaka": drugie słowo doprecyzowuje pierwsze.
const HEADS =
  /^(ser|sera|sery|serek|piers|piersi|filet|filety|udk\w*|udziec|skrzydel\w*|mies\w*|watrobk\w*|stek|steki|kielbas\w*)$/;
const FLAVOURED = /^(pizz|zup|kanapk|salatk|sos$|sosy$)/;

/** Czy to słowo samo w sobie nazywa produkt? */
export const isProduct = (word: string) => {
  const w = plain(word);
  return !ADJECTIVE.test(w) && groupOfWord(w) !== undefined;
};

/** Czy `word` należy jeszcze do produktu, który kończy się na `previous`? */
export function belongsTo(previous: string, word: string): boolean {
  const p = plain(previous);
  const w = plain(word);
  if (FLAVOURED.test(p)) return true;
  return HEADS.test(p) && groupOfWord(p) === groupOfWord(w);
}

export function guessCategory(
  name: string,
  categories: { id: number; name: string }[],
): number | null {
  const named = categories.map((c) => ({ id: c.id, words: wordsOf(c.name) }));
  const find = (stem: string) =>
    named.find((c) => c.words.some((w) => fits(w, stem)))?.id;

  const group = groupOf(name);
  const stems = group?.categories ?? [];
  for (const stem of group && !group.notFood ? [...stems, ...GENERAL] : stems) {
    const id = find(stem);
    if (id !== undefined) return id;
  }
  // kategoria nazwana tak jak produkt, np. "Kwiaty"
  for (const word of wordsOf(name)) {
    if (word.length < 4) continue;
    const id = find(word.slice(0, Math.max(4, word.length - 2)));
    if (id !== undefined) return id;
  }
  return null;
}
