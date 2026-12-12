import { initShaderWorld } from "./scene3d.js";

const PROJECTS = [
  {
    id: "specifica-pine",
    title: "Бутик Specifica",
    sub: "Хвойная арка с кристаллами",
    price: "75 000 ₽",
    preset: "facade",
    img: "./assets/orig/specifica_pine.jpg",
    desc: "Асимметричная хвойная гирлянда по арочному проёму с каскадом жемчужных нитей и кристаллов на бетонном фасаде бутика."
  },
  {
    id: "the-ceno",
    title: "The Ceno",
    sub: "Входная группа с голубыми маками",
    price: "150 000 ₽",
    preset: "facade",
    img: "./assets/orig/the_ceno.jpg",
    desc: "Каскадная цветочная арка из голубых маков, дельфиниума и ниспадающего амаранта на историческом кирпичном крыльце в Челябинске."
  },
  {
    id: "banquet-tent",
    title: "Стеклянный шатёр",
    sub: "Банкет с бордовым бархатом",
    price: "по смете зала",
    preset: "wedding",
    img: "./assets/orig/banquet_tent.png",
    desc: "Полное оформление банкетного шатра: бордовый бархат на фотозоне и столах, цветочные композиции и камерные настольные лампы."
  },
  {
    id: "pearls-drapery",
    title: "Драпировка и жемчуг",
    sub: "Свадебная и банкетная фотозона",
    price: "39 000 ₽",
    preset: "wedding",
    img: "./assets/orig/pearls_drapery.jpg",
    desc: "Атласные складки оттенка шампань, многослойные жемчужные нити, винтажные канделябры и живые розы с монтажом и демонтажом."
  },
  {
    id: "specifica-bow",
    title: "Specifica · Шёлковый бант",
    sub: "Фасад и живая флористика",
    price: "75 000 ₽",
    preset: "facade",
    img: "./assets/orig/specifica_bow.jpg",
    desc: "Скульптурный атласный бант цвета шампань с вплетённой живой флористикой на тёмном каменном фасаде."
  },
  {
    id: "sketch-facade",
    title: "Ресторан Sketch",
    sub: "Хвоя и алые плетёные косы",
    price: "85 000 ₽",
    preset: "facade",
    img: "./assets/orig/sketch_facade.jpg",
    desc: "Пышная хвойная арка с крупными алыми текстильными косами и композициями в кашпо для семейного ресторана."
  },
  {
    id: "hot-beef",
    title: "Гриль-бар Hot beef",
    sub: "Зимняя арка и бархатный бант",
    price: "85 000 ₽",
    preset: "facade",
    img: "./assets/orig/hot_beef.jpg",
    desc: "Новогоднее оформление входной группы с тёплыми огнями и скульптурным чёрным бархатным бантом (от 80 000 ₽)."
  },
  {
    id: "lujo-florals",
    title: "LUJO × LOTI",
    sub: "Настольная флористика",
    price: "от 25 000 ₽",
    preset: "interior",
    img: "./assets/orig/lujo_florals.jpg",
    desc: "Живые цветочные композиции с карамельными розами, белой гвоздикой и злаками в брендированных кашпо для бизнес-завтрака."
  }
];

/* 1. Start Living WebGL2 ShaderGradient + 3D Liquid-Chrome Hero */
initShaderWorld();

/* 2. Pinned Horizontal Cinema Gallery with Silky Lerp Inertia & Internal Frame Parallax */
const cinemaSection = document.getElementById("gallery");
const cinemaSticky = cinemaSection ? cinemaSection.querySelector(".cinema-sticky") : null;
const cinemaViewport = cinemaSection ? cinemaSection.querySelector(".cinema-viewport") : null;
const cinemaTrack = document.getElementById("cinema-track");
const cinemaFill = document.getElementById("cinema-fill");
const cinemaCounter = document.getElementById("cinema-counter");
const cinemaCards = Array.from(document.querySelectorAll(".cinema-card"));
const cinemaImgs = cinemaCards.map((c) => c.querySelector(".cinema-card__img"));
const btnPrevSlide = document.getElementById("cinema-prev");
const btnNextSlide = document.getElementById("cinema-next");

let targetP = 0;
let currentP = 0;
let lastCounterIdx = 1;
let lastMobileY = -1;
let cachedMobileTop = 0;
let cachedMobileScrollable = 1;
let cachedMobileMaxShift = 0;

function measureMobileCinema() {
  if (!cinemaSection || !cinemaTrack) return;
  const stickyH = cinemaSticky ? cinemaSticky.offsetHeight : window.innerHeight;
  const viewW = cinemaViewport ? cinemaViewport.clientWidth : window.innerWidth;
  cachedMobileTop = cinemaSection.getBoundingClientRect().top + window.scrollY;
  cachedMobileScrollable = Math.max(1, cinemaSection.offsetHeight - stickyH);
  cachedMobileMaxShift = Math.max(0, cinemaTrack.scrollWidth - viewW);
  lastMobileY = -1;
}

function getCinemaScrollable() {
  if (!cinemaSection) return 1;
  if (window.innerWidth <= 768) return cachedMobileScrollable;
  return Math.max(1, cinemaSection.offsetHeight - window.innerHeight);
}

function getCinemaProgress() {
  if (!cinemaSection) return 0;
  if (window.innerWidth <= 768) {
    const raw = (window.scrollY - cachedMobileTop) / cachedMobileScrollable;
    return Math.min(1, Math.max(0, raw / 0.94));
  }
  const rect = cinemaSection.getBoundingClientRect();
  const scrollable = getCinemaScrollable();
  return Math.min(1, Math.max(0, -rect.top / scrollable));
}

function syncMobileCinema(force = false) {
  if (!cinemaSection || !cinemaTrack || window.innerWidth > 768) return;
  const sy = window.scrollY;
  if (!force && sy === lastMobileY) return;
  lastMobileY = sy;

  const p = getCinemaProgress();
  currentP = p;
  targetP = p;

  const tx = -p * cachedMobileMaxShift;
  cinemaTrack.style.transform = `translate3d(${tx.toFixed(1)}px, 0, 0)`;

  if (cinemaFill) {
    cinemaFill.style.transform = `scaleX(${Math.max(0.05, p).toFixed(4)})`;
  }

  if (cinemaCounter) {
    const idx = Math.min(PROJECTS.length, Math.max(1, Math.round(p * (PROJECTS.length - 1)) + 1));
    if (idx !== lastCounterIdx) {
      lastCounterIdx = idx;
      cinemaCounter.textContent = `0${idx} / 0${PROJECTS.length}`;
    }
  }
}

function tickCinema() {
  window.requestAnimationFrame(tickCinema);
  if (!cinemaSection || !cinemaTrack) return;

  if (window.innerWidth <= 768) {
    syncMobileCinema(false);
    return;
  }

  targetP = getCinemaProgress();
  currentP += (targetP - currentP) * 0.09;

  const vw = window.innerWidth;
  const maxShift = Math.max(0, cinemaTrack.scrollWidth - vw);
  const tx = -currentP * maxShift;
  cinemaTrack.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0)`;

  if (cinemaFill) {
    cinemaFill.style.transform = `scaleX(${Math.max(0.05, currentP).toFixed(4)})`;
  }

  // Smooth internal depth parallax inside each crisp native <img> (desktop only)
  cinemaCards.forEach((card, i) => {
    const img = cinemaImgs[i];
    if (!img) return;
    const r = card.getBoundingClientRect();
    const centerNorm = (r.left + r.width * 0.5 - vw * 0.5) / Math.max(1, vw); // -0.8 .. +0.8
    const shiftPct = -4 + Math.max(-1, Math.min(1, centerNorm)) * 3.5;
    img.style.transform = `translate3d(${shiftPct.toFixed(2)}%, 0, 0)`;
  });

  if (cinemaCounter) {
    const idx = Math.min(PROJECTS.length, Math.max(1, Math.round(currentP * (PROJECTS.length - 1)) + 1));
    if (idx !== lastCounterIdx) {
      lastCounterIdx = idx;
      cinemaCounter.textContent = `0${idx} / 0${PROJECTS.length}`;
    }
  }
}

function scrollCinemaBy(deltaFrac) {
  if (!cinemaSection) return;
  const scrollable = getCinemaScrollable();
  const nextP = Math.min(1, Math.max(0, getCinemaProgress() + deltaFrac));
  const top = cinemaSection.getBoundingClientRect().top + window.scrollY + nextP * scrollable;
  window.scrollTo({ top, behavior: "smooth" });
}

if (btnPrevSlide) btnPrevSlide.addEventListener("click", () => scrollCinemaBy(-0.16));
if (btnNextSlide) btnNextSlide.addEventListener("click", () => scrollCinemaBy(0.16));

measureMobileCinema();
syncMobileCinema(true);
window.addEventListener("scroll", () => syncMobileCinema(false), { passive: true });
window.addEventListener("touchmove", () => syncMobileCinema(false), { passive: true });
window.addEventListener("resize", () => {
  measureMobileCinema();
  syncMobileCinema(true);
});
window.addEventListener("orientationchange", () => {
  window.setTimeout(() => {
    measureMobileCinema();
    syncMobileCinema(true);
  }, 200);
});
window.addEventListener("load", () => {
  measureMobileCinema();
  syncMobileCinema(true);
});
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    measureMobileCinema();
    syncMobileCinema(true);
  });
}
tickCinema();

/* 3. Interactive Hover-Preview Price Index */
const priceRows = Array.from(document.querySelectorAll(".price-row"));
const previewWrap = document.getElementById("index-preview");
const previewImg = document.getElementById("index-preview-img");
let activePreviewSrc = previewImg ? previewImg.getAttribute("src") : "";

function swapPreview(row) {
  const src = row.dataset.img;
  priceRows.forEach((r) => r.classList.toggle("is-active", r === row));
  if (!src || src === activePreviewSrc || !previewImg || !previewWrap) return;
  activePreviewSrc = src;
  previewWrap.classList.add("is-swapping");
  window.setTimeout(() => {
    previewImg.src = src;
    previewImg.alt = row.dataset.alt || "";
    previewWrap.classList.remove("is-swapping");
  }, 130);
}

priceRows.forEach((row) => {
  row.addEventListener("mouseenter", () => swapPreview(row));
  row.addEventListener("focus", () => swapPreview(row));
  row.addEventListener("click", () => {
    const preset = row.dataset.preset;
    if (preset) {
      setPreset(preset);
      document.getElementById("estimator").scrollIntoView({ behavior: "smooth" });
    }
  });
});

/* 4. Fullscreen Liquid-Glass Project Modal */
const modal = document.getElementById("project-modal");
const mImg = document.getElementById("m-img");
const mTitle = document.getElementById("m-title");
const mPrice = document.getElementById("m-price");
const mDesc = document.getElementById("m-desc");
const mCounter = document.getElementById("m-counter");
const mClose = document.getElementById("m-close");
const mPrev = document.getElementById("m-prev");
const mNext = document.getElementById("m-next");
const mCalc = document.getElementById("m-calc");
let modalIdx = 0;

function showModal(idx) {
  modalIdx = (idx + PROJECTS.length) % PROJECTS.length;
  const p = PROJECTS[modalIdx];
  mImg.src = p.img;
  mImg.alt = p.title;
  mTitle.textContent = p.title;
  mPrice.textContent = p.price;
  mDesc.textContent = p.desc;
  mCounter.textContent = `${modalIdx + 1} / ${PROJECTS.length}`;
  mCalc.dataset.preset = p.preset;
}

function openModal(id) {
  const idx = PROJECTS.findIndex((p) => p.id === id);
  showModal(idx >= 0 ? idx : 0);
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

cinemaCards.forEach((card) => {
  card.addEventListener("click", () => openModal(card.dataset.id));
});

if (mClose) mClose.addEventListener("click", closeModal);
if (mPrev) mPrev.addEventListener("click", () => showModal(modalIdx - 1));
if (mNext) mNext.addEventListener("click", () => showModal(modalIdx + 1));
if (modal) {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
}

window.addEventListener("keydown", (e) => {
  if (!modal || !modal.classList.contains("is-open")) return;
  if (e.key === "Escape") closeModal();
  if (e.key === "ArrowLeft") showModal(modalIdx - 1);
  if (e.key === "ArrowRight") showModal(modalIdx + 1);
});

/* 5. Live Liquid-Glass Budget Estimator */
const PRESETS = {
  facade: { label: "Входная группа / фасад", base: 45000, perM: 8000, min: 3, max: 12, def: 5 },
  wedding: { label: "Свадьба или банкет", base: 39000, perM: 9000, min: 3, max: 12, def: 5 },
  photozone: { label: "Фотозона на событие", base: 24000, perM: 5500, min: 2, max: 8, def: 3 },
  interior: { label: "Интерьер и флористика", base: 25000, perM: 4500, min: 2, max: 8, def: 3 }
};

let currentPreset = "facade";
const activeAddons = new Set();

const presetBtns = Array.from(document.querySelectorAll(".preset-btn"));
const widthSlider = document.getElementById("est-width");
const widthLabel = document.getElementById("est-width-val");
const addonChips = Array.from(document.querySelectorAll(".chip"));
const dateInput = document.getElementById("est-date");
const contactInput = document.getElementById("est-contact");
const outTotal = document.getElementById("out-total");
const outType = document.getElementById("out-type");
const outWidth = document.getElementById("out-width");
const outAddons = document.getElementById("out-addons");
const btnWa = document.getElementById("btn-wa");
const btnCopy = document.getElementById("btn-copy");
const estNote = document.getElementById("est-note");

function spaced(n) {
  return (Math.round(n / 1000) * 1000).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
}

function buildBrief() {
  const p = PRESETS[currentPreset];
  const m = Number(widthSlider.value);
  const adds = addonChips.filter((c) => activeAddons.has(c.dataset.id)).map((c) => c.dataset.label);
  const lines = [
    "Здравствуйте! Рассчитал проект на сайте SharDecor:",
    `Направление: ${p.label}`,
    `Ширина / масштаб: ${m} м`,
    `Опции: ${adds.length ? adds.join(", ") : "базовая комплектация"}`,
    `Ориентир по калькулятору: ${outTotal.textContent}`
  ];
  if (dateInput.value.trim()) lines.push(`Дата: ${dateInput.value.trim()}`);
  if (contactInput.value.trim()) lines.push(`Контакт / площадка: ${contactInput.value.trim()}`);
  return lines.join("\n");
}

function refreshEstimator() {
  const p = PRESETS[currentPreset];
  const m = Number(widthSlider.value);
  let extra = 0;
  addonChips.forEach((c) => {
    if (activeAddons.has(c.dataset.id)) extra += Number(c.dataset.cost || 0);
  });
  const low = p.base + Math.max(0, m - p.min) * p.perM + extra;
  const high = low * 1.18;

  widthLabel.textContent = `${m}\u00A0м`;
  outTotal.textContent = `${spaced(low)} – ${spaced(high)}\u00A0₽`;
  outType.textContent = p.label;
  outWidth.textContent = `${m}\u00A0м (монтаж и демонтаж включены)`;

  const adds = addonChips.filter((c) => activeAddons.has(c.dataset.id)).map((c) => c.dataset.label);
  outAddons.textContent = adds.length ? adds.join(", ") : "Базовая комплектация";

  btnWa.href = "https://wa.me/79191150286?text=" + encodeURIComponent(buildBrief());
}

function setPreset(key) {
  if (!PRESETS[key]) return;
  currentPreset = key;
  const p = PRESETS[key];
  presetBtns.forEach((b) => {
    const on = b.dataset.preset === key;
    b.classList.toggle("is-active", on);
    b.setAttribute("aria-pressed", String(on));
  });
  widthSlider.min = String(p.min);
  widthSlider.max = String(p.max);
  widthSlider.value = String(p.def);
  refreshEstimator();
}

presetBtns.forEach((b) => b.addEventListener("click", () => setPreset(b.dataset.preset)));
widthSlider.addEventListener("input", refreshEstimator);
dateInput.addEventListener("input", refreshEstimator);
contactInput.addEventListener("input", refreshEstimator);

addonChips.forEach((c) => {
  c.addEventListener("click", () => {
    const id = c.dataset.id;
    if (activeAddons.has(id)) {
      activeAddons.delete(id);
      c.classList.remove("is-active");
      c.setAttribute("aria-pressed", "false");
    } else {
      activeAddons.add(id);
      c.classList.add("is-active");
      c.setAttribute("aria-pressed", "true");
    }
    refreshEstimator();
  });
});

if (mCalc) {
  mCalc.addEventListener("click", () => {
    const pr = mCalc.dataset.preset || "facade";
    closeModal();
    setPreset(pr);
    document.getElementById("estimator").scrollIntoView({ behavior: "smooth" });
  });
}

if (btnCopy) {
  btnCopy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(buildBrief());
      estNote.textContent = "Расчёт скопирован — можно сразу вставить в сообщения vk.com/shardecor174.";
    } catch {
      estNote.textContent = "Не удалось скопировать автоматически — нажмите кнопку WhatsApp выше.";
    }
  });
}

refreshEstimator();
