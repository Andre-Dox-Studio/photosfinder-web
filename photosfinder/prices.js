import { currencyCatalogue, currencyCode, preferredCurrency } from "./currencies.mjs?v=20261210";
const picker = document.querySelector("[data-currency-picker]");
if (picker) {
  const select = picker.querySelector("select");
  const cards = [...document.querySelectorAll("[data-plan]")];
  const locale = document.documentElement.lang;
  const preference = "photosfinder-payment-currency";
  let saved;
  try { saved = currencyCode(localStorage.getItem(preference)); } catch {}
  const selected = currencyCode(new URL(location.href).searchParams.get("currency"));
  select.value = (selected ?? saved ?? preferredCurrency(navigator.languages ?? [], locale)).toUpperCase();

  function update() {
    const code = currencyCode(select.value) ?? "czk";
    const prices = currencyCatalogue[code];
    const format = new Intl.NumberFormat(locale, { style: "currency", currency: code.toUpperCase(),
      currencyDisplay: "code", maximumFractionDigits: code === "czk" ? 0 : 2 });
    const reduction = Math.round(100 * (12 * prices.monthly - prices.yearly) / (12 * prices.monthly));
    for (const card of cards) {
      card.querySelector(".price").textContent = format.format(prices[card.dataset.plan] / 100);
      const savings = card.querySelector("[data-savings]");
      if (savings) savings.textContent = savings.dataset.savings.replace("{savings}", reduction);
    }
    for (const link of document.querySelectorAll("a[href]")) {
      const url = new URL(link.href, location.href);
      if (url.hostname !== "shop.photosfinder.eu" || !/\/(ucet|account)$/.test(url.pathname)) continue;
      url.searchParams.set("currency", code.toUpperCase());
      link.href = url.href;
    }
  }

  update();
  picker.hidden = false;
  select.addEventListener("change", () => {
    try { localStorage.setItem(preference, select.value); } catch {}
    const url = new URL(location.href);
    url.searchParams.set("currency", select.value);
    history.replaceState(history.state, "", url);
    update();
  });
}
