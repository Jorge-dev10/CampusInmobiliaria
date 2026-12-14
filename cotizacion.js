(() => {
  const units = {
    a: { title: "Tipo A · 1 dormitorio", specs: "48 m² · 1 baño", price: 315000, photo: "sala-comedor", alt: "Sala y comedor de referencia" },
    b: { title: "Tipo B · 2 dormitorios", specs: "66 m² · 2 baños", price: 419000, photo: "dormitorio", alt: "Dormitorio principal de referencia" },
    c: { title: "Tipo C · 3 dormitorios", specs: "86 m² · 2 baños", price: 539000, photo: "balcon-privado", alt: "Balcón privado de referencia" }
  };
  const get = id => document.getElementById("quote-" + id);
  const unitSelect = get("unit");
  const down = get("down");
  const downValue = get("down-value");
  const term = get("term");
  const rate = get("rate");
  const whatsapp = get("whatsapp");
  const currency = new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN", maximumFractionDigits: 0 });
  const phone = "51920970929";

  function monthlyPayment(balance, annualRate, years) {
    const monthlyRate = Math.pow(1 + annualRate / 100, 1 / 12) - 1;
    const months = years * 12;
    if (monthlyRate === 0) return balance / months;
    return balance * monthlyRate / (1 - Math.pow(1 + monthlyRate, -months));
  }

  function calculate() {
    const unit = units[unitSelect.value];
    const percent = down.valueAsNumber;
    const years = Number(term.value);
    const rateValid = rate.validity.valid && rate.value !== "";
    rate.setAttribute("aria-invalid", String(!rateValid));

    const initial = Math.round(unit.price * percent / 100);
    const balance = unit.price - initial;
    const monthly = rateValid ? monthlyPayment(balance, rate.valueAsNumber, years) : NaN;

    downValue.textContent = percent + " %";
    down.setAttribute("aria-valuetext", `${percent} %, ${currency.format(initial)}`);
    down.style.setProperty("--fill", ((percent - down.min) / (down.max - down.min) * 100) + "%");
    get("price").textContent = currency.format(unit.price);
    get("initial").textContent = currency.format(initial);
    get("balance").textContent = currency.format(balance);
    get("monthly").textContent = rateValid ? currency.format(Math.round(monthly)) : "—";

    const message = [
      "Hola, simulé una cotización en la web del Proyecto Artemisa:",
      `• ${unit.title} (${unit.specs})`,
      `• Precio de ejemplo: ${currency.format(unit.price)}`,
      `• Inicial: ${percent} % (${currency.format(initial)})`,
      `• Plazo: ${years} años${rateValid ? ` · Cuota estimada: ${currency.format(Math.round(monthly))}` : ""}`,
      "Me gustaría que un asesor me contacte."
    ].join("\n");
    whatsapp.href = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }

  function selectUnit() {
    const unit = units[unitSelect.value];
    const image = get("image");
    image.src = "assets/galeria/" + unit.photo + ".webp";
    image.alt = unit.alt;
    get("type").textContent = unit.title;
    get("specs").textContent = unit.specs;
    calculate();
  }

  unitSelect.addEventListener("change", selectUnit);
  [down, term, rate].forEach(control => control.addEventListener("input", calculate));
  term.addEventListener("change", calculate);
  selectUnit();
})();
