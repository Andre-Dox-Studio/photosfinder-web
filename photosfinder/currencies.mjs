export const currencyCatalogue = Object.freeze({
  czk: Object.freeze({ monthly: 12900, yearly: 79000, lifetime: 229000 }),
  eur: Object.freeze({ monthly: 599, yearly: 3499, lifetime: 9999 }),
  usd: Object.freeze({ monthly: 499, yearly: 2999, lifetime: 8999 }),
});

export function currencyCode(value) {
  const key = typeof value === "string" ? value.toLowerCase() : "";
  return Object.hasOwn(currencyCatalogue, key) ? key : null;
}

// Approximate market from regional language settings, not physical location.
const europe = new Set("AD AL AT BA BE BG CH CY DE DK EE ES FI FO FR GB GI GR HR HU IE IS IT LI LT LU LV MC MD ME MK MT NL NO PL PT RO RS SE SI SK SM TR UA VA XK".split(" "));
const europeanLanguages = new Set("de fr sk pl it nl fi sv da nb nn el hr hu ro bg et lv lt sl is sq uk".split(" "));
export function preferredCurrency(tags, fallback = "en") {
  const tag = tags.find(Boolean) || fallback;
  let language, region;
  try { ({language, region} = new Intl.Locale(tag)); } catch {}
  if (region) return region === "CZ" ? "czk" : europe.has(region) ? "eur" : "usd";
  if (language === "cs") return "czk";
  if (europeanLanguages.has(language)) return "eur";
  return "usd";
}

export function headerCurrencies(header = "") {
  return header.split(",").slice(0, 20).map(value => {
    const [tag, ...params] = value.trim().split(";");
    const weight = params.find(param => /^\s*q=/.test(param));
    return { tag, quality: weight ? Number(weight.split("=")[1]) : 1 };
  }).filter(({ tag, quality }) => tag && tag !== "*" && quality > 0 && quality <= 1)
    .sort((a, b) => b.quality - a.quality).map(({ tag }) => tag);
}
