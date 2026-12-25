export const FAMILIES = { fresh: ["Fresh", "منعش"], floral: ["Floral", "زهري"], woody: ["Woody", "خشبي"], oriental: ["Oriental", "شرقي"], gourmand: ["Gourmand", "حلو"] } as const;
export const GENDERS = { women: ["Women", "نسائي"], men: ["Men", "رجالي"], unisex: ["Unisex", "للجنسين"] } as const;
export const OCCASIONS = { daily: ["Every day", "يومي"], office: ["Office", "العمل"], evening: ["Evening", "السهرة"], occasion: ["Special occasion", "مناسبة"] } as const;
/** How far a boldness reaches: 0 = close to skin, 1 = a conversation, 2 = the room. */
export const reach = (bold: number) => (bold < 4 ? 0 : bold < 8 ? 1 : 2);
export const REACH = [["Whoever hugs you", "اللي يسلّم عليك بالحضن"], ["Whoever talks to you", "اللي بيتكلم معاك"], ["The whole room", "المكان كله"]] as const;
