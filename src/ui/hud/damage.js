import { playState } from "../../features/player/play.js";
import { g } from "../../engine/rendering/canvas.js";
import { label } from "../../engine/rendering/font.js";
import { red, gold, milk } from "../../engine/rendering/draw.js";
import { projection } from "../components/hologram.js";

export function damageNotices() {
  const list = playState.run.damageNotices;
  if (!list?.length) return;
  const now = playState.time;
  const live = (playState.run.damageNotices = list.filter((n) => n.until > now));
  g.save();
  live.slice(-12).forEach(({ item, loss, until }, i) => {
    const y = 204 + i * 30,
      life = until - now,
      x = 24 - Math.round(Math.max(0, life - 2.8) * 90);
    g.globalAlpha = Math.min(1, life * 3);
    projection(x, y, 312, 27, item.hp > 40 ? gold : red);
    label(item.name.toUpperCase(), x + 12, y + 14, 16, milk, "left", "", g, 168);
    label(
      item.hp ? "−" + loss + "   /   " + item.hp + "%" : item.equip ? "УТРАЧЕНО" : "РАЗБИТО",
      x + 300,
      y + 14,
      16,
      item.hp > 40 ? gold : red,
      "right",
    );
  });
  g.restore();
}
