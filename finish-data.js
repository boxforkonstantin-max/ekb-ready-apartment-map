import { apartments as novemberLots, projects as novemberProjects, developers as novemberDevelopers } from "./data.js";
import { apartments as readySnapshot, projects as readyProjects, developers as readyDevelopers } from "./ready-data.js";

export const checkedAt = "12.12.2026";

export const developers = {
  ...novemberDevelopers,
  ...readyDevelopers,
  grinvich: { name: "Гринвич — недвижимость для жизни" },
  atom: { name: "Атомстройкомплекс" },
  kortros: { name: "КОРТРОС" }
};

const project = (id, name, developer, address, lat, lng, commissioned, commissionSource) =>
  ({ id, name, developer, address, lat, lng, commissioned, commissionSource });

const dinamika = readyProjects.find(item => item.id === "dinamika");
const abrikos = "https://stroytek-ek.ru/projects/zhk-abrikos/";
const mojito = "https://stroytek-ek.ru/projects/zhk-mokhito/";
const baltic = "https://www.atomsk.ru/zhilaya_nedvizhimost/baltiyskiy-x-ochered";
const stones = "https://grinvich.ru/park_kamennye_palatki";
const river = "https://grinvich.ru/jiloy-kompleks-river-park";
const moscow = "https://grinvich.ru/moskovskiy_kvartal";
const akadem = "https://akademicheskiy.org/k4/block4/dom-3-6-1/";

export const projects = [
  { ...dinamika, commissionSource: "https://stroytek-ek.ru/publications/news/297/" },
  project("dinamika-build", "Динамика · дом 3", "stroytek", "ул. Малышева, 145", 56.84295, 60.6644, "Строится до III кв. 2028", "https://stroytek-ek.ru/flat/4559/"),
  project("abrikos", "Абрикос", "stroytek", "ул. Софьи Перовской, 104 и 106А", 56.86145, 60.56242, "Дома введены", abrikos),
  project("mojito", "Мохито · дом 3", "stroytek", "ул. Тенистая, 6/6", 56.80116, 60.49997, "Дом введён", "https://stroytek-ek.ru/publications/news/244/"),
  project("baltic", "Балтийский · X очередь", "atom", "б-р Академика Семихатова, 16", 56.78380, 60.54822, "Дом сдан", baltic),
  project("akadem", "Первый Академ · 3.6.1", "kortros", "ул. Вильгельма де Геннина, 25", 56.78574, 60.50001, "Корпус 3.6.1", akadem),
  project("stones", "Каменные Палатки", "grinvich", "ул. Владимира Высоцкого, 5", 56.842974, 60.67473, "Секции 13–15 сданы", stones),
  project("river", "River Park · IV очередь", "grinvich", "ул. Щербакова, Уктус", 56.767988, 60.675299, "IV очередь сдана", river),
  ...novemberProjects.filter(item => ["razum", "forum", "sinitsa", "south"].includes(item.id)).map(item => ({
    ...item,
    address: { razum: "ул. Вишнёвая, Втузгородок", forum: "ул. Амундсена", sinitsa: "ул. Куйбышева, 106Д", south: "Южные кварталы" }[item.id],
    commissioned: "Строится"
  }))
];

const cases = [
  ...readySnapshot.filter(item => item.project === "dinamika").map(item => ({
    ...item, oldPrice: item.price, oldDate: "23.11.2026", status: "excluded",
    note: "Башня 1С введена, «Комфорт+» входит в карточку. Вне основного списка из-за промзоны и железнодорожной ветки поблизости."
  })),
  ...[
    [191, 29, 8_814_750, 1646],
    [205, 31, 8_895_250, 2283]
  ].map(([number, floor, price, id]) => ({
    id: `dinamika-${number}`, project: "dinamika", number: `№${number}`, type: "Евро-2", area: 40.25, floor,
    finish: "Готовая «Комфорт+»", oldPrice: price, price, status: "excluded",
    official: `https://stroytek-ek.ru/flat/${id}/`,
    image: "https://stroytek-ek.ru/proxy/insecure/w:800/q:80/plain/https://storage.yandexcloud.net/stroytek-media/media/p/p/13a8e30565047a30f13b0985a540fc568b7c6172.jpg@webp",
    note: "Башня 1С введена. Вне основного списка из-за промзоны и железнодорожной ветки поблизости."
  })),
  {
    id: "abrikos-527", project: "abrikos", number: "№527", type: "1-комнатная", area: 38.68,
    finish: "Чистовая под ключ", oldPrice: 5_900_000, status: "unlisted", official: abrikos,
    sourceLabel: "Каталог ЖК «Абрикос»", note: "Прямая карточка №527 вернула 404. Цена и наличие этой квартиры не подтверждены."
  },
  ...[
    [272, 36.71, 6_350_000],
    [253, 45.80, 7_410_000]
  ].map(([number, area, oldPrice]) => ({
    id: `mojito-${number}`, project: "mojito", number: `№${number}`, type: "1-комнатная", area,
    finish: "Чистовая под ключ", oldPrice, status: "unlisted", official: mojito,
    sourceLabel: "Каталог ЖК «Мохито»", note: "Прямая карточка вернула 404. Цена и наличие этой квартиры не подтверждены. ЖК рядом с Академическим."
  })),
  {
    id: "baltic-37", project: "baltic", number: "№37", type: "Евро-2", area: 41.9, floor: 5,
    finish: "Чистовая · базовая комплектация", oldPrice: 7_600_000, price: 7_600_000,
    status: "ready", official: "https://www.atomsk.ru/kvartira/18262",
    image: "https://api-realty.atomsk.ru/upload/8d5e0250e6dfba6e9c31693f571fa69d",
    note: "Базовая цена — 7 600 000 ₽. При полной единовременной оплате сайт показывает 7 144 000 ₽. Цену по семейной ипотеке уточнить у застройщика."
  },
  ...[
    [360, 30.4, 5_968_000, 7_460_000, "2bcf3447", "n9"],
    [352, 31.8, 6_072_000, 7_590_000, "1bcf3447", "n1"]
  ].map(([number, area, price, listPrice, slug, plan]) => ({
    id: `akadem-${number}`, project: "akadem", number: `№${number}`, type: "Студия", area, floor: 2,
    finish: "Готовая отделка + кухня", oldPrice: price, price, status: "excluded",
    official: `https://ekb.kortros.ru/projects/1-akadem/flat/${slug}-dbaa-ee11-8119-0050560102d2`,
    image: `https://feeds.kortros.ru/uploads/kortros_plan/ekaterinburgkv3_svg/q1_h0361_s3_f2_${plan}.svg`,
    note: `Акционная цена при 100% оплате. Базовая цена ${new Intl.NumberFormat("ru-RU").format(listPrice)} ₽. Академический исключён из основного списка.`
  })),
  {
    id: "stones-248", project: "stones", number: "№248 · секция 13", type: "1-комнатная", area: 46.09, floor: 22,
    finish: "Чистовая", oldPrice: 7_927_100, oldDate: "06.11.2026", price: 7_927_100, status: "ready",
    official: "https://grinvich.ru/park_kamennye_palatki#/catalog/projects/houses?propertyId=12696306&floorNumber=22&sectionNumber=1&filter=project:12813&filter=property.status:AVAILABLE", sourceLabel: "Квартира у Гринвича",
    image: "rental/plans/stones-248.webp",
    note: "Сданная секция 13. 15.12.2026 в каталоге «Гринвича» указано 7 927 100 ₽. Зачёркнутая цена 9 628 168 ₽ — прайс для сравнения, в истории предложения с 06.11 указано 7 927 100 ₽."
  },
  ...[
    [718, 34.3, 15, 3, 5_455_220, "https://grinvich.ru/jiloy-kompleks-river-park#/catalog/projects/houses?propertyId=16931411&floorNumber=15&sectionNumber=1&filter=project:23989&filter=property.status:AVAILABLE"],
    [392, 39.5, 13, 2, 6_098_676, "https://grinvich.ru/jiloy-kompleks-river-park#/catalog/projects/houses?propertyId=16931085&floorNumber=13&sectionNumber=1&filter=project:23989&filter=property.status:AVAILABLE"]
  ].map(([number, area, floor, house, price, source]) => ({
    id: `river-${number}`, project: "river", number: `№${number} · дом ${house}`, type: "1-комнатная", area, floor,
    finish: "Чистовая", oldPrice: price, oldDate: "18.11.2026", price, status: "ready",
    official: source, sourceLabel: "Квартира у Гринвича",
    image: `rental/plans/river-${number}.webp`,
    note: "Сданная IV очередь. 15.12.2026 «Гринвич» указывает квартиру как свободную. В каталоге дома указана чистовая отделка."
  }))
];

const publishedPrices = {
  "razum-269": 9_300_000,
  "razum-2413": 7_870_000,
  "forum-3109": 5_610_771,
  "forum-3280": 7_324_527,
  "dinamika-25": 7_234_905,
  "south-35": 7_710_000,
  "sinitsa-140": 7_070_300,
  "sinitsa-37": 8_032_750,
  "sinitsa-840": 8_380_250
};

const sinitsaIds = { "sinitsa-140": 9196349, "sinitsa-37": 9196244, "sinitsa-840": 9197058 };

const history = novemberLots.filter(item =>
  /^(razum|forum|sinitsa|south)-/.test(item.id) || ["dinamika-25", "dinamika-23"].includes(item.id)
).map(item => ({
  ...item,
  oldPrice: item.price,
  oldDate: "18.11.2026",
  price: publishedPrices[item.id] ?? null,
  project: item.id === "dinamika-25" ? "dinamika-build" : item.project,
  status: item.id === "south-35" ? "prefinish" : item.id === "dinamika-23" ? "unlisted" : "building",
  finish: item.project === "razum" ? "«Чистовая» на сайте · состав уточнить" : item.finish,
  official: item.id === "dinamika-23" ? "https://stroytek-ek.ru/publications/news/297/" : sinitsaIds[item.id] ? `https://sinitca.com/kvartiry-s-chistovoj-otdelkoj#flat-${sinitsaIds[item.id]}` : item.official,
  sourceLabel: item.project === "sinitsa" ? "Лот в каталоге «Синицы»" : item.id === "dinamika-23" ? "Страница застройщика о вводе башни" : undefined,
  image: item.id === "razum-269"
    ? "https://razum.life/proxy/insecure/w:800/q:80/plain/https://storage.yandexcloud.net/razum-media/media/b/f/p/8eedc4201d98a90e16d36089764323c8d8c6b76d.jpg@webp"
    : item.image,
  note: item.project === "razum"
    ? "В прошлой проверке действовала скидка. Сейчас сайт показывает цену без прежней акции и описывает «чистовую» словами «всё готово к ремонту». Состав готового ремонта не подтверждён."
    : item.project === "sinitsa"
      ? `${item.note} Текущая цена включает ту же доплату по каталогу застройщика.`
      : item.id === "south-35"
        ? "По карточке 7 710 000 ₽ со скидкой, 8 290 000 ₽ без неё. Предчистовая требует финишного ремонта."
        : item.id === "dinamika-23"
          ? "Ранее смотрели как похожее предложение. Прямая карточка теперь возвращает 404."
          : item.note
}));

export const apartments = [...cases, ...history];

export const projectNotes = [
  { name: "Московский квартал · Гринвич", note: "По генплану застройщика дома 1–9 сданы и распроданы. Цена конкретной готовой квартиры с отделкой не подтверждена.", source: moscow },
  { name: "Новый ВИЗ и Даблхаус 1:1 · АСТРА", note: "Пять ранее просмотренных квартир в сданных домах. Готовая чистовая отделка для этих лотов не подтверждена.", source: "https://astra-development.ru/" },
  { name: "Тихий центр и Азина, 16", note: "Ранее были ценовые ориентиры по проектам. Цены конкретных квартир с готовой отделкой не подтверждены.", source: "https://sinara-development.ru/objects/residential-complexes/tikhiy-tsentr/" }
];
