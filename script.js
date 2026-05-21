const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");
const quoteForm = document.querySelector("#quoteForm");
const calculator = document.querySelector("#steelCalculator");
const steelTypeSelect = document.querySelector("#steelType");
const materialTable = document.querySelector("#materialTable");

const steelTypes = [
  {
    name: "Профиль труба 40x40x2",
    weight: 2.35,
    use: "Хашаа, хаалга, хөнгөн саравч",
    note: "Хөнгөн хийцэд тохиромжтой."
  },
  {
    name: "Профиль труба 60x40x2",
    weight: 3.1,
    use: "Саравч, хаалга, тавцангийн хүрээ",
    note: "Дунд зэргийн ачаалалд өргөн хэрэглэдэг."
  },
  {
    name: "Профиль труба 80x80x3",
    weight: 7.1,
    use: "Баганан хийц, каркас",
    note: "Илүү бат бөх хийцэд сонгоно."
  },
  {
    name: "Булан төмөр 50x50x5",
    weight: 3.77,
    use: "Холбоос, хүрээ, тавиур",
    note: "Ирмэг болон бэхэлгээний ажилд тохиромжтой."
  },
  {
    name: "Швеллер 10",
    weight: 8.59,
    use: "Дам нуруу, суурь хүрээ",
    note: "Ачаалал авах хэсэгт ашиглана."
  },
  {
    name: "Двутавр 12",
    weight: 11.5,
    use: "Каркас, том алгасалтай дам нуруу",
    note: "Мэргэжлийн зураг, тооцоотой хэрэглэх нь зөв."
  },
  {
    name: "Арматур 12 мм",
    weight: 0.888,
    use: "Бэхэлгээ, туслах төмөр",
    note: "Үндсэн каркас биш, туслах хийцэд тохиромжтой."
  },
  {
    name: "Дугуй труба 76x3",
    weight: 5.4,
    use: "Багана, саравч, хамгаалалтын хийц",
    note: "Гоёлын болон даацын дунд хийцэд ашиглаж болно."
  }
];

const structurePresets = {
  frame: {
    label: "Каркас",
    hint: "Урт, өргөн, өндөр, баганын зайгаар багана, дээд/доод дам нуруу, диагональ холбоосын уртыг тооцно.",
    defaults: { length: 12, width: 6, height: 3.2, spacing: 3, waste: 8 },
    calculate({ length, width, height, spacing }) {
      const baysLength = Math.max(1, Math.ceil(length / spacing));
      const baysWidth = Math.max(1, Math.ceil(width / spacing));
      const columns = (baysLength + 1) * 2 + Math.max(0, baysWidth - 1) * 2;
      const columnLength = columns * height;
      const perimeter = 2 * (length + width);
      const beams = perimeter * 2 + length * Math.max(1, baysWidth - 1);
      const braces = Math.sqrt(height ** 2 + spacing ** 2) * Math.max(4, baysLength * 2);
      return {
        baseLength: columnLength + beams + braces,
        parts: `${columns} багана, дам нуруу, диагональ холбоос`
      };
    }
  },
  canopy: {
    label: "Саравч",
    hint: "Урт, өргөн, өндөр, баганын зайгаар багана, хүрээ, нуруу, хөндлөвчийг тооцно.",
    defaults: { length: 8, width: 4, height: 2.8, spacing: 2, waste: 7 },
    calculate({ length, width, height, spacing }) {
      const frames = Math.max(2, Math.ceil(length / spacing) + 1);
      const columns = frames * 2;
      const rafters = frames * width;
      const purlins = Math.max(2, Math.ceil(width / 0.8) + 1) * length;
      const perimeter = 2 * (length + width);
      return {
        baseLength: columns * height + rafters + purlins + perimeter,
        parts: `${columns} багана, ${frames} үндсэн рам, дээврийн хөндлөвч`
      };
    }
  },
  fence: {
    label: "Хашаа",
    hint: "Урт нь хашааны нийт урт, өндөр нь хашааны өндөр, зай нь шон хоорондын зайгаар тооцогдоно.",
    defaults: { length: 30, width: 1, height: 1.8, spacing: 2.5, waste: 5 },
    calculate({ length, height, spacing }) {
      const posts = Math.ceil(length / spacing) + 1;
      const rails = length * 3;
      const postsLength = posts * height;
      return {
        baseLength: postsLength + rails,
        parts: `${posts} шон, 3 эгнээ хэвтээ холбоос`
      };
    }
  },
  gate: {
    label: "Хаалга",
    hint: "Урт нь хаалганы нийт өргөн, өндөр нь хаалганы өндөр. Давхар хүрээ, босоо/диагональ холбоос нэмэгдэнэ.",
    defaults: { length: 4, width: 1, height: 2, spacing: 1, waste: 6 },
    calculate({ length, height, spacing }) {
      const leaves = length > 3 ? 2 : 1;
      const frame = 2 * (length + height) * 1.35;
      const verticals = (Math.ceil(length / spacing) + 1) * height;
      const diagonals = Math.sqrt((length / leaves) ** 2 + height ** 2) * leaves;
      return {
        baseLength: frame + verticals + diagonals,
        parts: `${leaves} далавч, хүрээ, босоо болон диагональ холбоос`
      };
    }
  },
  stairs: {
    label: "Шат",
    hint: "Урт нь шатны хэвтээ урт, өндөр нь нийт өндөр. Хажуу нуруу, гишгүүр, бариулыг тооцно.",
    defaults: { length: 4, width: 1.1, height: 2.4, spacing: 0.3, waste: 8 },
    calculate({ length, width, height, spacing }) {
      const stairSide = Math.sqrt(length ** 2 + height ** 2);
      const steps = Math.max(3, Math.ceil(length / spacing));
      const handrail = stairSide * 2 + height * 2;
      return {
        baseLength: stairSide * 2 + steps * width + handrail,
        parts: `${steps} гишгүүр, 2 хажуу нуруу, бариул`
      };
    }
  },
  platform: {
    label: "Тавцан",
    hint: "Урт, өргөн, өндөр, баганын зайгаар багана, хүрээ, шалны хөндлөвч, хамгаалалтын бариулыг тооцно.",
    defaults: { length: 5, width: 3, height: 1.2, spacing: 1, waste: 7 },
    calculate({ length, width, height, spacing }) {
      const posts = (Math.ceil(length / spacing) + 1) * 2 + (Math.ceil(width / spacing) + 1) * 2;
      const frame = 2 * (length + width) * 2;
      const joists = Math.max(2, Math.ceil(width / spacing) + 1) * length;
      const railing = 2 * (length + width);
      return {
        baseLength: posts * height + frame + joists + railing,
        parts: `${posts} тулгуур, хүрээ, шалны хөндлөвч, бариул`
      };
    }
  }
};

const moneyFormatter = new Intl.NumberFormat("mn-MN", {
  maximumFractionDigits: 0
});

function formatMoney(value) {
  return `${moneyFormatter.format(Math.round(value))} ₮`;
}

function formatNumber(value, suffix) {
  return `${moneyFormatter.format(Number(value.toFixed(1)))} ${suffix}`;
}

function fillSteelOptions() {
  steelTypeSelect.innerHTML = steelTypes
    .map((item, index) => `<option value="${index}">${item.name} - ${item.weight} кг/м</option>`)
    .join("");
}

function fillMaterialTable() {
  materialTable.innerHTML = steelTypes
    .map((item) => `
      <tr>
        <td><strong>${item.name}</strong></td>
        <td>${item.weight} кг/м</td>
        <td>${item.use}</td>
        <td>${item.note}</td>
      </tr>
    `)
    .join("");
}

function getNumber(id, fallback) {
  const value = Number(document.querySelector(id).value);
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

function setValue(id, value) {
  document.querySelector(id).value = value;
}

function applyStructureDefaults() {
  const preset = structurePresets[document.querySelector("#structureType").value];
  if (!preset) return;

  setValue("#projectLength", preset.defaults.length);
  setValue("#projectWidth", preset.defaults.width);
  setValue("#projectHeight", preset.defaults.height);
  setValue("#spacing", preset.defaults.spacing);
  setValue("#waste", preset.defaults.waste);
  document.querySelector("#structureHint").textContent = preset.hint;
  calculateSteel();
}

function calculateSteel() {
  const selectedSteel = steelTypes[Number(steelTypeSelect.value)] || steelTypes[0];
  const preset = structurePresets[document.querySelector("#structureType").value] || structurePresets.frame;
  const dimensions = {
    length: Math.max(0.1, getNumber("#projectLength", preset.defaults.length)),
    width: Math.max(0.1, getNumber("#projectWidth", preset.defaults.width)),
    height: Math.max(0.1, getNumber("#projectHeight", preset.defaults.height)),
    spacing: Math.max(0.1, getNumber("#spacing", preset.defaults.spacing))
  };
  const extraLength = getNumber("#extraLength", 0);
  const wastePercent = Math.max(0, Number(document.querySelector("#waste").value) || 0);
  const pricePerKg = getNumber("#pricePerKg", 0);
  const complexity = Number(document.querySelector("#complexity").value) || 1;
  const hasWelding = document.querySelector("#welding").checked;
  const hasPainting = document.querySelector("#painting").checked;
  const hasInstallation = document.querySelector("#installation").checked;

  const estimate = preset.calculate(dimensions);
  const baseLength = estimate.baseLength + extraLength;
  const totalLength = baseLength * (1 + wastePercent / 100);
  const totalWeight = totalLength * selectedSteel.weight;
  const materialCost = totalWeight * pricePerKg;
  const weldingCost = hasWelding ? totalLength * 6500 * complexity : 0;
  const paintingCost = hasPainting ? totalLength * 4200 : 0;
  const installationCost = hasInstallation ? totalWeight * 1800 * complexity : 0;
  const laborCost = weldingCost + paintingCost + installationCost;
  const totalCost = materialCost + laborCost;

  document.querySelector("#baseLength").textContent = formatNumber(baseLength, "м");
  document.querySelector("#totalLength").textContent = formatNumber(totalLength, "м");
  document.querySelector("#totalWeight").textContent = formatNumber(totalWeight, "кг");
  document.querySelector("#materialCost").textContent = formatMoney(materialCost);
  document.querySelector("#laborCost").textContent = formatMoney(laborCost);
  document.querySelector("#totalPrice").textContent = formatMoney(totalCost);
  document.querySelector("#structureHint").textContent = preset.hint;

  document.querySelector("#recommendation").textContent =
    `${preset.label} хийхэд ${estimate.parts} тооцогдлоо. ` +
    `${selectedSteel.name} сонгосон тул 1 метр тутамд ${selectedSteel.weight} кг-аар жин бодогдож, ` +
    `${formatNumber(totalWeight, "кг")} орчим төмөр шаардлагатай. ` +
    `Даацын үндсэн хийц бол инженерийн зураг, газар дээрх хэмжилтээр баталгаажуулна.`;
}

navToggle?.addEventListener("click", () => {
  const isOpen = siteNav.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

siteNav?.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    siteNav.classList.remove("is-open");
    navToggle?.setAttribute("aria-expanded", "false");
  }
});

document.querySelector("#structureType")?.addEventListener("change", applyStructureDefaults);

calculator?.addEventListener("submit", (event) => {
  event.preventDefault();
  calculateSteel();
});

calculator?.addEventListener("input", calculateSteel);
calculator?.addEventListener("change", calculateSteel);

quoteForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const status = quoteForm.querySelector(".form-status");
  quoteForm.reset();
  status.textContent = "Баярлалаа. Таны хүсэлтийг хүлээн авлаа.";
});

fillSteelOptions();
fillMaterialTable();
applyStructureDefaults();
