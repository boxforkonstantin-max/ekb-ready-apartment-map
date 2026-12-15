import { apartments, projects, developers, checkedAt, projectNotes } from "./finish-data.js?v=20261215";

const rub = new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB", maximumFractionDigits: 0 });
const integer = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 });
const byProject = new Map(projects.map(project => [project.id, project]));

const controls = {
  price: document.querySelector("#price-filter"),
  area: document.querySelector("#area-filter"),
  type: document.querySelector("#type-filter"),
  finish: document.querySelector("#finish-filter"),
  scope: document.querySelector("#scope-filter"),
  sort: document.querySelector("#sort-filter")
};
const list = document.querySelector("#apartment-list");
const count = document.querySelector("#result-count");
const empty = document.querySelector("#empty-state");
const details = document.querySelector("#details");
const detailsContent = document.querySelector("#details-content");
const detailsClose = document.querySelector("#details-close");
const backdrop = document.querySelector("#details-backdrop");

let map;
let markers = [];
let selectedApartmentId = null;
let lastFocused = null;
let lastFocusedId = null;

const statuses = {
  ready: "Дом сдан",
  excluded: "Вне основного списка",
  unlisted: "Наличие не подтверждено",
  building: "Строится",
  prefinish: "Строится · предчистовая"
};

document.querySelector("#checked-at").textContent = `Проверено ${checkedAt}`;
document.querySelector("#project-notes").innerHTML = projectNotes.map(item =>
  `<li><strong>${item.name}</strong>. ${item.note} <a href="${item.source}" target="_blank" rel="noopener">Источник</a></li>`
).join("");

function displayPrice(apartment) {
  return apartment.price ?? apartment.oldPrice;
}

function priceComparison(apartment) {
  const old = apartment.oldPrice == null ? "нет данных" : rub.format(apartment.oldPrice);
  const current = apartment.price == null ? "не подтверждена" : rub.format(apartment.price);
  const delta = apartment.price == null || apartment.oldPrice == null ? null : apartment.price - apartment.oldPrice;
  const change = delta == null ? "" : delta === 0 ? "Без изменений" : `${delta > 0 ? "+" : "−"}${rub.format(Math.abs(delta))}`;
  return `<span>Было: ${old}</span><strong class="current-price">Сейчас: ${current}</strong>${change ? `<span>${change}</span>` : ""}`;
}


function pricePerMeter(apartment) {
  return Math.round(displayPrice(apartment) / apartment.area);
}

function isSeparate(apartment) {
  return !apartment.type.toLowerCase().includes("студи");
}

function matches(apartment) {
  if (displayPrice(apartment) > Number(controls.price.value)) return false;
  if (apartment.area < Number(controls.area.value)) return false;
  if (controls.scope.value === "ready" && apartment.status !== "ready") return false;
  if (controls.scope.value === "history" && apartment.status === "ready") return false;
  if (controls.type.value === "studio" && isSeparate(apartment)) return false;
  if (controls.type.value === "separate" && !isSeparate(apartment)) return false;
  if (controls.finish.value === "ready" && (apartment.status === "prefinish" || apartment.project === "razum")) return false;
  if (controls.finish.value === "prefinish" && apartment.status !== "prefinish") return false;
  return true;
}

function sorted(items) {
  return [...items].sort((a, b) => {
    if (controls.sort.value === "area") return b.area - a.area || displayPrice(a) - displayPrice(b);
    if (controls.sort.value === "ppm") return pricePerMeter(a) - pricePerMeter(b);
    return displayPrice(a) - displayPrice(b) || b.area - a.area;
  });
}

function rowTemplate(apartment) {
  const project = byProject.get(apartment.project);
  const reserveClass = apartment.status === "ready" ? "" : " is-reserve";
  const selectedClass = apartment.id === selectedApartmentId ? " is-selected" : "";
  return `
    <button class="apartment-row${reserveClass}${selectedClass}" type="button" data-apartment="${apartment.id}" aria-label="${project.name}, ${apartment.area.toFixed(2)} квадратных метра, ${apartment.price == null ? "текущая цена не подтверждена" : rub.format(apartment.price)}">
      <span class="apartment-title">
        <strong>${project.name}</strong>
        <span>${apartment.type} · ${apartment.number}</span>
      </span>
      <span class="apartment-price">
        ${priceComparison(apartment)}
      </span>
      <span class="apartment-meta">
        <span>${apartment.area.toFixed(2)} м²</span>
        <span>${apartment.floor ? `${apartment.floor} этаж` : "этаж уточнить"}</span>
        <span>${apartment.finish}</span>
        <span>${apartment.deadline ?? project.commissioned}</span>
        <span class="status-pill">${statuses[apartment.status]}</span>
      </span>
    </button>`;
}

function getVisible() {
  return sorted(apartments.filter(matches));
}

function render() {
  const visible = getVisible();
  count.textContent = `${visible.length} ${plural(visible.length, "вариант", "варианта", "вариантов")}`;
  list.innerHTML = visible.map(rowTemplate).join("");
  empty.hidden = visible.length !== 0;
  list.hidden = visible.length === 0;
  list.querySelectorAll("[data-apartment]").forEach(button => {
    button.addEventListener("click", () => openDetails(button.dataset.apartment, button));
  });
  renderMarkers(visible);
}

function plural(number, one, few, many) {
  const mod10 = number % 10;
  const mod100 = number % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

function createPriceIcon(price, confirmed, selected) {
  const classes = ["price-marker", confirmed ? "" : "reserve", selected ? "selected" : ""].filter(Boolean).join(" ");
  return L.divIcon({
    className: classes,
    html: price == null ? "<span>Архив</span>" : `<span>${(price / 1_000_000).toFixed(price % 1_000_000 ? 2 : 0).replace(".", ",")} млн</span>`,
    iconSize: [76, 32],
    iconAnchor: [38, 16]
  });
}

function renderMarkers(visible) {
  if (!map) return;
  markers.forEach(marker => marker.remove());
  markers = [];
  const grouped = Map.groupBy ? Map.groupBy(visible, item => item.project) : visible.reduce((acc, item) => {
    if (!acc.has(item.project)) acc.set(item.project, []);
    acc.get(item.project).push(item);
    return acc;
  }, new Map());

  grouped.forEach((items, projectId) => {
    const project = byProject.get(projectId);
    const priced = items.filter(item => item.price != null).sort((a, b) => a.price - b.price);
    const cheapest = priced[0] ?? items[0];
    const selected = items.some(item => item.id === selectedApartmentId);
    const marker = L.marker([project.lat, project.lng], {
      icon: createPriceIcon(cheapest.price, cheapest.status === "ready", selected),
      title: cheapest.price == null ? project.name : `${project.name}: от ${rub.format(cheapest.price)}`,
      keyboard: true
    }).addTo(map);
    marker.bindTooltip(`<strong>${project.name}</strong><br>${items.length} ${plural(items.length, "вариант", "варианта", "вариантов")}`, { direction: "top", offset: [0, -12] });
    marker.on("click", () => openDetails(cheapest.id));
    markers.push(marker);
  });
}

function detailTemplate(apartment) {
  const project = byProject.get(apartment.project);
  const developer = developers[project.developer];
  const plan = apartment.image
    ? `<img src="${apartment.image}" alt="Планировка ${project.name}, ${apartment.area.toFixed(2)} м²" data-plan-image>`
    : `<p class="plan-placeholder">Изображение точной планировки не опубликовано в исходных данных. Откройте официальную карточку и перепроверьте лот.</p>`;
  return `
    <div class="details-body">
      <p class="details-kicker">${developer.name} · ${project.address} · ${apartment.number}</p>
      <h2 id="details-title">${project.name}, ${apartment.area.toFixed(2)} м²</h2>
      <div class="details-price price-history">${priceComparison(apartment)}</div>
      <p class="detail-note">${apartment.oldDate ? `Первая проверка ${apartment.oldDate}. ` : ""}Последняя сверка ${apartment.checkedAt ?? checkedAt}.${apartment.price == null ? "" : ` ${integer.format(pricePerMeter(apartment))} ₽/м².`}</p>
      <div class="plan-frame">${plan}</div>
      <div class="facts">
        <div class="fact"><span>Планировка</span><strong>${apartment.type}</strong></div>
        <div class="fact"><span>Этаж</span><strong>${apartment.floor ?? "Уточнить"}</strong></div>
        <div class="fact"><span>Отделка</span><strong>${apartment.finish}</strong></div>
        <div class="fact"><span>Статус дома</span><strong>${apartment.deadline ?? project.commissioned}</strong></div>
        <div class="fact"><span>Первый взнос 20%</span><strong>${apartment.price == null ? "—" : rub.format(Math.round(apartment.price * .20))}</strong></div>
        <div class="fact"><span>Ипотека</span><strong>${apartment.mortgage ?? "Условия уточнить у застройщика"}</strong></div>
      </div>
      <p class="detail-note">${apartment.note}</p>
      ${developer.scope ? `<section class="finance-block" aria-labelledby="finance-title">
        <h3 id="finance-title">Финансовый контур: ${developer.name}</h3>
        <p class="finance-scope">${developer.scope}</p>
        <ul class="metric-list">${developer.metrics.map(metric => `<li>${metric}</li>`).join("")}</ul>
        <p>${developer.conclusion}</p>
      </section>` : ""}
      <div class="details-actions">
        <a class="primary-link" href="${apartment.official}" target="_blank" rel="noopener">${apartment.sourceLabel ?? "Карточка застройщика"}</a>
        ${project.commissionSource && project.commissionSource !== apartment.official ? `<a class="secondary-link" href="${project.commissionSource}" target="_blank" rel="noopener">Страница дома</a>` : ""}
        ${developer.source ? `<a class="secondary-link" href="${developer.source}" target="_blank" rel="noopener">Финансовый источник</a>` : ""}
      </div>
    </div>`;
}

function openDetails(apartmentId, trigger = null) {
  const apartment = apartments.find(item => item.id === apartmentId);
  if (!apartment) return;
  selectedApartmentId = apartmentId;
  lastFocused = trigger || document.activeElement;
  lastFocusedId = trigger?.dataset.apartment ?? null;
  detailsContent.innerHTML = detailTemplate(apartment);
  const image = detailsContent.querySelector("[data-plan-image]");
  image?.addEventListener("error", () => {
    image.replaceWith(Object.assign(document.createElement("p"), {
      className: "plan-placeholder",
      textContent: "Планировка временно не загрузилась. Откройте официальный источник квартиры."
    }));
  });
  details.classList.add("is-open");
  details.setAttribute("aria-hidden", "false");
  backdrop.hidden = false;
  detailsClose.focus();
  const project = byProject.get(apartment.project);
  map?.flyTo([project.lat, project.lng], Math.max(map.getZoom(), 14), { duration: .35 });
  render();
}

function closeDetails() {
  selectedApartmentId = null;
  details.classList.remove("is-open");
  details.setAttribute("aria-hidden", "true");
  backdrop.hidden = true;
  render();
  const target = lastFocusedId ? list.querySelector(`[data-apartment="${lastFocusedId}"]`) : lastFocused;
  if (target instanceof HTMLElement) target.focus();
}

function resetFilters() {
  controls.price.value = "9500000";
  controls.area.value = "30";
  controls.type.value = "all";
  controls.finish.value = "all";
  controls.scope.value = "ready";
  controls.sort.value = "price";
  render();
  fitMap();
}

function initMap() {
  const mapElement = document.querySelector("#map");
  if (!window.L) {
    mapElement.innerHTML = '<p class="plan-placeholder">Карта не загрузилась. Список квартир и фильтры остаются доступны.</p>';
    return;
  }
  map = L.map("map", { zoomControl: true, attributionControl: true, preferCanvas: true }).setView([56.833, 60.604], 12);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap"
  }).addTo(map);
  fitMap();
}

function fitMap() {
  if (!map) return;
  const points = [...new Set(getVisible().map(item => item.project))].map(id => byProject.get(id));
  if (points.length) map.fitBounds(L.latLngBounds(points.map(project => [project.lat, project.lng])).pad(.14), { maxZoom: 13 });
}

Object.values(controls).forEach(control => control.addEventListener("change", render));
controls.scope.addEventListener("change", fitMap);
document.querySelector("#reset-filters").addEventListener("click", resetFilters);
document.querySelector("[data-reset]").addEventListener("click", resetFilters);
document.querySelector("#fit-map").addEventListener("click", fitMap);
detailsClose.addEventListener("click", closeDetails);
backdrop.addEventListener("click", closeDetails);
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && details.classList.contains("is-open")) closeDetails();
});

initMap();
render();

