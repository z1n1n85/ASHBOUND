import { amber, gold, ice, milk } from "../engine/draw.js";

const ammoPack = [10, 40, 8, 5],
  ammoCaps = [40, 150, 30, 20],
  lootNames = ["БОЕПРИПАСЫ", "АПТЕЧКА", "БРОНЯ"];

const weapons = ["ДРОБОВИК", "КАРАБИН", "ИГЛОМЁТ", "ПУЛЬСАР", "СЕРП"],
  gunCol = [gold, ice, amber, ice, milk];

export { ammoCaps, ammoPack, gunCol, lootNames, weapons };
