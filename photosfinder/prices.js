(() => {
  const picker = document.querySelector("[data-currency-picker]");
  if (!picker) return;

  const select = picker.querySelector("select");
  const prices = [...document.querySelectorAll("[data-price-czk]")];
  const rateDate = picker.querySelector("[data-rate-date]");
  const date = rateDate.querySelector("time");
  const rateError = picker.querySelector("[data-rate-error]");
  const locale = document.documentElement.lang;
  const preference = "photosfinder-display-currency";
  const currencies = [...select.options].map(option => option.value);
  const quotes = currencies.filter(code => code !== "CZK");
  const ratesUrl = "https://api.frankfurter.dev/v2/rates?base=CZK&providers=ECB&quotes=" + quotes.join(",");
  let rates;
  let revision = 0;

  async function loadRates() {
    const response = await fetch(ratesUrl, { credentials: "omit", signal: AbortSignal.timeout(7000) });
    if (!response.ok) throw new Error("Reference rates unavailable");
    return await response.json();
  }

  async function showPrices() {
    const currentRevision = ++revision;
    const currency = select.value;
    for (const price of prices) price.hidden = true;
    rateDate.hidden = true;
    rateError.hidden = true;
    if (currency === "CZK") return;

    try {
      rates ??= loadRates().catch(error => {
        rates = undefined;
        throw error;
      });
      const values = await rates;
      if (currentRevision !== revision) return;
      const reference = values.find(row => row.base === "CZK" && row.quote === currency);
      const effective = Date.parse(reference?.date + "T00:00:00Z");
      if (!Number.isFinite(reference?.rate) || reference.rate <= 0 ||
          !Number.isFinite(effective) || effective > Date.now() ||
          Date.now() - effective > 7 * 86400000) throw new Error("Reference rate missing or outdated");

      const format = new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "code" });
      for (const price of prices) {
        price.textContent = "≈ " + format.format(Number(price.dataset.priceCzk) * reference.rate);
        price.hidden = false;
      }
      date.dateTime = reference.date;
      date.textContent = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(effective);
      rateDate.hidden = false;
    } catch {
      if (currentRevision === revision) rateError.hidden = false;
    }
  }

  let saved;
  try { saved = sessionStorage.getItem(preference); } catch {}
  select.value = currencies.includes(saved) ? saved : picker.dataset.default;
  select.addEventListener("change", () => {
    try { sessionStorage.setItem(preference, select.value); } catch {}
    void showPrices();
  });
  picker.hidden = false;
  void showPrices();
})();
