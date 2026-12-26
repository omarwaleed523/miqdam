// Edit this file to change the brand, products, prices and delivery fees.
export type L = { en: string; ar: string };
export type Family = "fresh" | "floral" | "woody" | "oriental" | "gourmand";
export type Occasion = "office" | "evening" | "daily" | "occasion";

export const BRAND = { name: "MIQDAM", ar: "مقدام" };

export type Product = {
  slug: string; name: L; family: Family; gender: "women" | "men" | "unisex"; occasions: Occasion[];
  /** 1 (quiet) to 10 (loudest). One perfume per number: it picks the lettering, the gold disc and the pictures in public/b. */
  bold: number;
  top: L; heart: L; base: L; story: L; inStock: boolean;
  /** Printed on the label as "inspired by …". */
  like?: string;
};

const p = (bold: number, slug: string, en: string, ar: string, family: Family, gender: Product["gender"], occasions: Occasion[],
  notes: [string, string, string], notesAr: [string, string, string], story: L, like?: string): Product => ({
  slug, bold, name: { en, ar }, family, gender, occasions,
  top: { en: notes[0], ar: notesAr[0] }, heart: { en: notes[1], ar: notesAr[1] }, base: { en: notes[2], ar: notesAr[2] },
  story, inStock: true, like,
});

// PLACEHOLDER products, except Wild Dates: replace the names, notes and texts with the real line. Keep them in order of boldness.
export const PRODUCTS: Product[] = [
  p(1, "nada", "Nada", "ندى", "fresh", "unisex", ["daily", "office"],
    ["Bergamot, cucumber", "Lotus, green tea", "White musk"], ["برغموت، خيار", "لوتس، شاي أخضر", "مسك أبيض"],
    { en: "Clean skin, clean shirt. Only people close to you will know.", ar: "ريحة نضافة وقميص لسه مكوي. اللي قريب منك بس هيعرف." }),
  p(2, "fajr", "Fajr", "فجر", "fresh", "men", ["daily", "office"],
    ["Grapefruit, mint", "Sea salt, lavender", "Driftwood"], ["جريب فروت، نعناع", "ملح البحر، لافندر", "خشب البحر"],
    { en: "Cold air at dawn, before the city wakes up.", ar: "هوا الفجر البارد قبل ما البلد تصحى." }),
  p(3, "yasmina", "Yasmina", "ياسمينا", "floral", "women", ["daily", "evening"],
    ["Pear, neroli", "Jasmine, tuberose", "Cashmere wood"], ["كمثرى، نيرولي", "ياسمين، مسك الروم", "خشب الكشمير"],
    { en: "Jasmine garlands through a car window at a red light.", ar: "عقد فل وياسمين من شباك العربية في الإشارة." }),
  p(4, "nazra", "Nazra", "نظرة", "floral", "women", ["office", "occasion"],
    ["Pink pepper", "Damask rose, peony", "Patchouli"], ["فلفل وردي", "ورد دمشقي، فاوانيا", "باتشولي"],
    { en: "One look across the room, and no need to say hello first.", ar: "نظرة واحدة من آخر القاعة، ومش محتاجة تسلّمي الأول." }),
  p(5, "athar", "Athar", "أثر", "woody", "unisex", ["office", "daily"],
    ["Cardamom, bergamot", "Cedar, iris", "Vetiver"], ["هيل، برغموت", "أرز، سوسن", "نجيل الهند"],
    { en: "You left the meeting. Your scent stayed for the vote.", ar: "إنت خرجت من الاجتماع، وريحتك لسه قاعدة." }),
  p(6, "layl", "Layl", "ليل", "gourmand", "women", ["evening", "occasion"],
    ["Almond, mandarin", "Vanilla orchid", "Tonka, sandalwood"], ["لوز، يوسفي", "أوركيد الفانيليا", "تونكا، صندل"],
    { en: "Sweet at first. Then the night gets going.", ar: "حلو في الأول، وبعدين الليلة تبدأ بجد." }),
  p(7, "faris", "Faris", "فارس", "woody", "men", ["evening", "occasion"],
    ["Black pepper", "Leather, vetiver", "Oakmoss"], ["فلفل أسود", "جلد، نجيل الهند", "طحلب البلوط"],
    { en: "Leather and pepper. Stands straight and speaks last.", ar: "جلد وفلفل. واقف مفرود وبيتكلم في الآخر." }),
  // The real one so far. The name, "inspired by Khamrah", extrait de parfum and 80ml are from the printed label; the notes and text are not confirmed.
  p(8, "wild-dates", "Wild Dates", "تمر برّي", "gourmand", "unisex", ["evening", "occasion"],
    ["Cinnamon, nutmeg", "Dates, praline", "Vanilla, tonka"], ["قرفة، جوزة الطيب", "تمر، برالين", "فانيليا، تونكا"],
    { en: "Dates and cinnamon over a slow fire. Sweet first, then the whole evening is yours.", ar: "تمر وقرفة على نار هادية. حلو في الأول، وبعدين السهرة كلها ليك." }, "Khamrah"),
  p(9, "hayba", "Hayba", "هيبة", "oriental", "unisex", ["occasion"],
    ["Saffron, cinnamon", "Oud, incense", "Labdanum, amber"], ["زعفران، قرفة", "عود، بخور", "لادن، عنبر"],
    { en: "People make space for it before they know why.", ar: "الناس بتوسّع له الطريق قبل ما تعرف ليه." }),
  p(10, "miqdam", "Miqdam", "مقدام", "oriental", "unisex", ["evening", "occasion"],
    ["Black pepper, rose", "Oud, roasted coffee", "Smoked leather, amber"], ["فلفل أسود، ورد", "عود، بن محمص", "جلد مدخّن، عنبر"],
    { en: "The one with our name on it. It walks in first.", ar: "اللي شايل اسمنا. بيدخل قبلك." }),
];

export const SIZES = { "10ml": 190, "80ml": 750 } as const; // EGP
export type Size = keyof typeof SIZES;
export const FULL: Size = "80ml";                       // the full bottle, the one offers are about
export const ML = parseInt(FULL);
export const SET = { count: 5, ml: 5, price: 450 };        // tester set
export const TRIO = { count: 3, price: 1950 };             // any three full bottles
export const TRIO_SAVING = TRIO.count * SIZES[FULL] - TRIO.price;
export const FREE_SHIPPING_FROM = 1500;
export const ZONES = {
  cairo: { fee: 60, en: "Cairo & Giza", ar: "القاهرة والجيزة" },
  delta: { fee: 75, en: "Alexandria & Delta", ar: "الإسكندرية والدلتا" },
  upper: { fee: 95, en: "Upper Egypt & other", ar: "الصعيد ومحافظات أخرى" },
} as const;
export type Zone = keyof typeof ZONES;
/** The order people browse in: the brightest pictures first. */
export const BOLDEST = PRODUCTS.toReversed();
export const bySlug = (s: string) => PRODUCTS.find((x) => x.slug === s);
