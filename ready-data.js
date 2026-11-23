export const checkedAt = "23 ноября 2026";
export const budget = 9_500_000;

export const developers = {
  astra: {
    name: "АСТРА",
    scope: "РСБУ ООО «Астра-Девелопмент», 2025",
    metrics: [
      "Выручка 73,37 млн ₽ (−52% год к году)",
      "Чистая прибыль 358,65 млн ₽",
      "Кредиторская задолженность 23,79 млн ₽",
      "Дебиторская задолженность 1,39 млрд ₽"
    ],
    conclusion: "Управляющее юрлицо прибыльно и имеет небольшую кредиторскую задолженность, но высокая дебиторская задолженность требует внимания. Это не консолидированная отчётность всей группы и не баланс проектных застройщиков.",
    source: "https://www.tbank.ru/business/contractor/legal/1146658003821/"
  },
  stroytek: {
    name: "Стройтэк",
    scope: "РСБУ АО СК «СТРОЙТЭК», 2025",
    metrics: [
      "Выручка 6,019 млрд ₽",
      "Чистая прибыль 0,439 млрд ₽",
      "Кредиторская задолженность 0,692 млрд ₽"
    ],
    conclusion: "Основное юрлицо прибыльно. Консолидированный процентный долг группы и проектных компаний публично не раскрыт, поэтому корректный Net debt / EBITDA рассчитать нельзя.",
    source: "https://companies.rbc.ru/id/1036603490109-ao-stroitelnaya-kompaniya-strojtek/"
  }
};

export const projects = [
  {
    id: "novyy-viz", name: "Новый ВИЗ", developer: "astra",
    address: "ул. Металлургов, 63/5", lat: 56.8262952, lng: 60.5247771,
    distance: 4.61, confirmed: true, commissioned: "Сдан",
    commissionSource: "https://astra-development.ru/projects/novyy-viz/2-s1-s2/flat/1193/"
  },
  {
    id: "dablhouse", name: "Даблхаус 1:1", developer: "astra",
    address: "ул. Татищева, 104", lat: 56.8376222, lng: 60.5398103,
    distance: 3.51, confirmed: true, commissioned: "Введён 30.12.2025",
    commissionSource: "https://astra-development.ru/company/news/khod-stroitelstva-dablkhaus-1-1-dekabr-2025/"
  },
  {
    id: "dinamika", name: "Динамика · башня 1С", developer: "stroytek",
    address: "ул. Малышева, 145/4", lat: 56.8427, lng: 60.6666,
    distance: 4.24, confirmed: true, commissioned: "Введена 17.09.2026",
    commissionSource: "https://new.stroytek-ek.ru/publications/news/297/"
  }
];

export const apartments = [
  {
    id: "viz-236", project: "novyy-viz", type: "1-комнатная", area: 39.0, floor: 3,
    finish: "Уточнить", price: 7_409_085, deadline: "Дом сдан", status: "confirmed",
    image: "assets/ready/novyy-viz-236.jpg",
    official: "https://astra-development.ru/projects/novyy-viz/2-s1-s2/flat/1193/",
    number: "№236", mortgage: "Семейная ипотека указана застройщиком", firstPayment: 1_481_817,
    note: "Самый дешёвый готовый вариант в подборке. Первоначальный взнос показан как расчёт 20%; точные условия и состав отделки нужно зафиксировать перед бронью."
  },
  {
    id: "viz-267", project: "novyy-viz", type: "1-комнатная", area: 39.0, floor: 7,
    finish: "Уточнить", price: 7_455_445, deadline: "Дом сдан", status: "confirmed",
    image: "assets/ready/novyy-viz-267.jpg",
    official: "https://astra-development.ru/projects/novyy-viz/2-s1-s2/flat/1174/",
    number: "№267", mortgage: "Семейная ипотека указана застройщиком", firstPayment: 1_491_089,
    note: "Та же площадь на более высоком этаже. Цена и статус «Сдан» подтверждены прямой карточкой."
  },
  {
    id: "viz-283", project: "novyy-viz", type: "1-комнатная", area: 39.5, floor: 9,
    finish: "Уточнить", price: 7_504_786, deadline: "Дом сдан", status: "confirmed",
    image: "assets/ready/novyy-viz-283.jpg",
    official: "https://astra-development.ru/projects/novyy-viz/2-s1-s2/flat/1140/",
    number: "№283", mortgage: "Семейная ипотека указана застройщиком", firstPayment: 1_500_957,
    note: "На 0,5 м² просторнее двух соседних вариантов; цена всё ещё заметно ниже потолка бюджета."
  },
  {
    id: "dablhouse-329", project: "dablhouse", type: "Евро-2", area: 43.0, floor: 21,
    finish: "Уточнить", price: 9_360_000, deadline: "Дом введён", status: "confirmed",
    image: "assets/ready/dablhouse-329.jpg",
    official: "https://astra-development.ru/projects/dablkhaus-1-1/dablkhaus-1-1/flat/5298/",
    number: "№329", mortgage: "Семейная ипотека указана застройщиком", firstPayment: 1_872_000,
    note: "Высокий этаж и отдельная жилая зона; до предельного бюджета остаётся 140 тыс. ₽."
  },
  {
    id: "dablhouse-57", project: "dablhouse", type: "1-комнатная", area: 45.1, floor: 8,
    finish: "Уточнить", price: 9_450_000, deadline: "Дом введён", status: "confirmed",
    image: "assets/ready/dablhouse-57.jpg",
    official: "https://astra-development.ru/projects/dablkhaus-1-1/dablkhaus-1-1/flat/709/",
    number: "№57", mortgage: "Семейная ипотека указана застройщиком", firstPayment: 1_890_000,
    note: "Самая большая площадь среди готовых вариантов АСТРЫ в бюджете; запас до лимита — 50 тыс. ₽."
  },
  {
    id: "dinamika-156", project: "dinamika", type: "Евро-2", area: 40.25, floor: 24,
    finish: "Комфорт+", price: 8_650_000, deadline: "Башня 1С введена", status: "confirmed",
    image: "assets/ready/dinamika-156.jpg", official: "https://stroytek-ek.ru/flat/2279/",
    number: "№156", mortgage: "Условия семейной ипотеки уточнить у застройщика", firstPayment: 1_730_000,
    note: "Готовая отделка «Комфорт+» — главное практическое преимущество. Первоначальный взнос рассчитан как 20%, а не как оферта банка."
  },
  {
    id: "dinamika-163", project: "dinamika", type: "Евро-2", area: 40.25, floor: 25,
    finish: "Комфорт+", price: 8_694_000, deadline: "Башня 1С введена", status: "confirmed",
    image: "assets/ready/dinamika-163.jpg", official: "https://stroytek-ek.ru/flat/1644/",
    number: "№163", mortgage: "Условия семейной ипотеки уточнить у застройщика", firstPayment: 1_738_800,
    note: "Аналогичная планировка этажом выше; отделка включена в карточку лота."
  },
  {
    id: "dinamika-177", project: "dinamika", type: "Евро-2", area: 40.25, floor: 27,
    finish: "Комфорт+", price: 8_734_250, deadline: "Башня 1С введена", status: "confirmed",
    image: "assets/ready/dinamika-177.jpg", official: "https://stroytek-ek.ru/flat/1645/",
    number: "№177", mortgage: "Условия семейной ипотеки уточнить у застройщика", firstPayment: 1_746_850,
    note: "Самый высокий этаж в подборке «Динамики»; готовая отделка снижает бюджет на ремонт после покупки."
  }
];
