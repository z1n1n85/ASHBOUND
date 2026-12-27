import { tokens, arms, cartridges, lootArt } from "../../generation/artwork/load.js";
import { medkit } from "../../content/stations/merchants.js";
import { g } from "../../engine/rendering/canvas.js";
import { gold, milk } from "../../engine/rendering/draw.js";
import { label } from "../../engine/rendering/font.js";
import { PI, min, round } from "../../shared/math.js";
import { playState } from "../../features/player/play.js";
import { tradeState } from "../../features/trading/trade.state.js";

function iconFor(q) {
  if (q === medkit) return lootArt[1];
  if (q.equip === "relic") return tokens[q.relic];
  return q.equip === "ammo" ? cartridges[q.slot] : arms[q.slot];
}
function equipBox(i, x, y, w, h) {
  let ammo = i.equip === "ammo",
    img = iconFor(i),
    count = ammo
      ? tradeState.purchase?.q.slot === i.slot && tradeState.purchase.q.equip === "ammo"
        ? tradeState.purchase.amount
        : playState.player.ammo[i.slot]
      : 0;
  let narrow = w < 100 && h > 90;
  g.save();
  g.imageSmoothingEnabled = false;
  if (i.equip === "relic") {
    g.drawImage(img, x + 10, y + 9, 52, 52);
    g.restore();
  } else if (narrow && !ammo) {
    g.translate(x + w / 2, y + h / 2);
    g.rotate(-PI / 2);
    g.drawImage(img, -49, -20, 98, 40);
    g.restore();
  } else {
    let iw = ammo ? 40 : min(w - 12, 112);
    g.drawImage(img, x + round((w - iw) / 2), y + 7, iw, ammo ? 30 : 35);
    g.restore();
  }
  label(
    ammo ? "×" + count : narrow ? "" : i.name,
    x + w / 2,
    y + h - 16,
    15,
    ammo ? gold : milk,
    "center",
  );
}
export { equipBox, iconFor };
