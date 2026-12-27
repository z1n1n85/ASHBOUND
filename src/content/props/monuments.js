import { register } from "../registry.js";

export const monuments = register(
  "monument",
  [
    { id: "statue", prompt: "КОСНУТЬСЯ ИЗВАЯНИЯ", size: 2 },
    { id: "fountain", prompt: "ИСПИТЬ ИЗ ЧАШИ", size: 2, healing: 25 },
    { id: "wreck", prompt: "ОБЫСКАТЬ ОСТОВ", size: 2 },
  ],
  (p) => p.size > 0 && !!p.prompt,
);
