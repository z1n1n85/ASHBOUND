import { amber, ice, red } from "../../engine/rendering/colors.js";
import { arsenal, ammo } from "../weapons/weapons.js";

const wardens = [
  {
    name: "Глухой звонарь",
    vow: "СКЛЕП  /  ХРАНИТЕЛЬ ВОСКА",
    tone: ice,
    intro: [
      "Слышишь, как в затопленном шурфе бьёт колокол?",
      "Я вырвал его язык ещё до того, как встала вода.",
    ],
    question: "КТО ЗВОНИТ?",
    answer: ["Твои сапоги по сланцу — я слышу их дважды.", "Второй за твоей спиной идёт налегке."],
    after: ["Когда медь ударит в третий раз,", "прикуси язык и не откликайся на имя."],
  },
  {
    name: "Рыцарь без ключа",
    vow: "ЗАСТАВА  /  СТРАЖ ПОРОГА",
    tone: red,
    intro: [
      "Такое клеймо уже проходило через мой порог.",
      "Тот, кто нёс его прежде, так и остался внутри.",
    ],
    question: "ЧТО ЗА ДВЕРЬЮ?",
    answer: ["Когда я задвигал засов, за ним шумел сухостой.", "Нынче оттуда скребутся моим же ключом."],
    after: ["На твоём плаще свежая зола с верхних бастионов,", "хотя ты ещё не ступил за створку."],
  },
  {
    name: "Сборщик пепла",
    vow: "ЗУБЦЫ  /  ПОСЛЕДНИЙ ДОЗОР",
    tone: amber,
    intro: ["На этом ветру истаивают даже кости и обеты.", "Лишь почерк на твоих коробах всё тот же."],
    question: "ЧЕЙ ЭТО ПОЧЕРК?",
    answer: ["Глянь на собственные пальцы —", "сурик и сажа ещё не сошли с кожи."],
    after: ["Когда скинешь последнюю поклажу,", "попробуй на вес пустой короб — он не станет легче."],
  },
];

export const medkit = { equip: "medkit", name: "АПТЕЧКА", price: 82, healing: 36 };
// Each merchant also carries three local equipment offers.
const weapon = (id) => arsenal.get(id).slot;
const pouch = (id) => arsenal.entries.length + weapon(id);
export const stock = [
  [weapon("piercer"), pouch("piercer"), weapon("shotgun"), medkit],
  [weapon("carbine"), pouch("carbine"), pouch("shotgun"), medkit],
  [weapon("shotgun"), pouch("piercer"), pouch("shotgun"), medkit],
];
export const costs = [...arsenal.entries, ...ammo].map((o) => o.price),
  ammoNames = ammo.map((o) => o.name);
export { wardens };
