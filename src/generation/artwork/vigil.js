import { castMetal } from "./cast-metal.js";

import { canvas } from "../../engine/rendering/canvas.js";
import { palette } from "../../engine/rendering/palette.js";

// Preserve the relief of the original enemy art, but remove flesh and muzzle colours.
export function patina(source, x, y, w, h, level) {
  const tile = canvas(96, 96);
  const ctx = tile.getContext("2d");
  ctx.drawImage(
    source,
    x * source.width,
    y * source.height,
    w * source.width,
    h * source.height,
    0,
    0,
    96,
    96,
  );
  const img = ctx.getImageData(0, 0, 96, 96);
  const ramp = level === 1 ? [0, 1, 3, 5, 6, 8, 9] : [0, 1, 2, 4, 7, 8, 9];
  const colors = ramp.map((index) => parseInt(palette[index].slice(1), 16));
  for (let i = 0; i < img.data.length; i += 4) {
    const l = img.data[i] * 0.32 + img.data[i + 1] * 0.55 + img.data[i + 2] * 0.13;
    const col = colors[Math.min(6, Math.floor(l / 32))];
    img.data[i] = col >> 16;
    img.data[i + 1] = (col >> 8) & 255;
    img.data[i + 2] = col & 255;
  }
  ctx.putImageData(img, 0, 0);
  return tile;
}

export function vigil(level, face, armor) {
  return castMetal(160, 208, ({ c, oval, glow, plate, line, paint, joint, studs, hose, mirror }) => {
    const iron = [9, 6, 5, 3, 1, 0];
    const stone = [8, 7, 4, 2, 1, 0];
    // An astrolabe with a missing arc and alternating brass teeth.
    oval(80, 68, 61, 61, null, 0, 6);
    oval(80, 68, 61, 61, null, 7, 3);
    oval(80, 68, 55, 55, null, 8);
    for (let i = 0; i < 48; i++) {
      if (i > 6 && i < 10) continue;
      c.save();
      c.translate(80, 68);
      c.rotate((i * Math.PI) / 24);
      if (i % 6 === 0) {
        plate("M0 -68L5 -60 0 -49 -5 -60Z", -2, -63, 12);
        oval(0, -60, 1.5, 2, 13);
      } else line("M0 -63v5", i % 2 ? 4 : 8, 2);
      c.restore();
    }
    line("M126 27l-6 7 6 1 -2 9M128 50l9 2", 0, 3);
    oval(80, 194, 79, 12, 0);
    paint("M25 181L60 66H100L135 181Z", 0);
    mirror((side) => {
      const lit = side === 1;
      // Fluted stone mantle around a ribbed metal spine.
      plate("M80 53L40 73 Q47 127 17 177 L65 185 80 165Z", 45, 99, 85, stone);
      for (let j = 0; j < 5; j++) {
        const x = 25 + j * 10;
        plate(`M${49 + j * 5} 92 Q${x + 16} 148 ${x} 176 l10 -3 8 -40Z`, x + 7, 155, lit ? 37 : 30, stone);
      }
      for (let i = 0; i < 4; i++)
        hose(`M${33 + i * 4} 83Q${11 + i * 3} ${151 + i * 6} 58 154`, 4, 2, i % 2 ? 5 : 7);
      plate("M80 63L56 54 Q37 62 48 92 L69 129 80 138Z", 57, 64, 55, iron);
      for (let i = 0; i < 6; i++) hose(`M52 ${70 + i * 8} q7 1 27 16`, 5, 3, lit ? 6 : 5);
      plate("M78 53 Q54 55 56 74 L69 67 80 76Z", 63, 58, 21);
    });
    // Each face is a stone relief taken from the high-resolution bestiary.
    // The mask excludes the creature's weapons, body and attack effects.
    const masks = [
      "M0 0H64V22L51 32 46 50 32 56 13 47 10 30 0 23Z",
      "M0 0H64V43L47 53 32 58 16 53 0 43Z",
      "M11 0H53V16L64 25 51 35 44 55 31 58 19 54 12 35 0 25 11 15Z",
    ];
    const accent = [12, 13, 11][level];
    mirror((side) => {
      // Layered pauldrons, fluted knuckles and votive chains.
      if (level === 2) {
        for (let i = 0; i < 3; i++) {
          const x = 18 + 12 * i,
            y = 50 - 8 * i;
          plate(`M${x + 4} 77L${x - 13} ${y - 22}l22 18 10 32Z`, x, y, 33, stone);
          hose(`M${x - 1} ${y + 4}l10 -4`, 3);
        }
      } else if (level === 0) {
        plate("M40 77Q2 73 9 29Q15 54 44 52Z", 15, 49, 32, stone);
        line("M15 50Q18 61 39 62", 7, 1.5);
      } else {
        for (let j = 0; j < 3; j++)
          plate(
            `M44 ${58 + j * 9}L${4 + j * 4} ${33 + j * 16}Q6 ${69 + j * 9} 38 ${83 + j * 9}Z`,
            22,
            57 + j * 9,
            33,
            iron,
          );
      }
      plate("M18 94Q12 50 43 46Q61 45 67 72L47 92Z", 30, 52, 49, stone);
      c.save();
      c.clip(new Path2D("M19 93Q13 51 43 47Q60 46 66 71L47 91Z"));
      c.drawImage(armor, 10, 40, 67, 66);
      c.restore();
      hose("M17 92Q31 75 55 81L63 70", 5, 2, 7);
      for (let j = 0; j < 3; j++) {
        const x = 22 + 10 * j;
        studs([x, 80 - 3 * j]);
      }
      for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 13; j++) {
          const x = 22 + i * 6 + Math.sin(j * 0.38 + i) * 4 + j * j * 0.11;
          const y = 95 + j * 5;
          oval(x, y, j % 2 ? 1 : 2.4, 3.8, 0, 0, 2);
          oval(x, y, j % 2 ? 1 : 2.4, 3.8, null, j % 2 ? 4 : 7, 1.3);
        }
      }
      joint(21, 91, 7);
      plate("M26 104Q31 82 61 80L69 100 44 116 31 113Z", 41, 87, 36, stone);
      for (let j = 0; j < 5; j++) {
        const x = 34 + 5 * j,
          y = 93 - j * 2;
        hose(`M${x} ${y}q4 2 7 15`, 4, 3, side === 1 ? 6 : 5);
      }
      line("M37 110L59 100M39 113L60 103", 7);
      for (let j = 0; j < 5; j++) {
        const x = 46 + j * 3;
        hose(`M${x} 116Q${x - 3} ${136 + 3 * j} ${x + 9} ${149 + j * 3}`, 3, 2, 4);
      }
      hose("M53 109Q40 144 62 170", 4, 2, 7);
      // Carved knee guards.
      plate("M28 129L40 119 52 128 46 153 38 161 30 148Z", 34, 126, 31, stone);
      joint(40, 134, 8);
      line("M34 144L40 152 45 144", 1, 2);
      studs([39, 124], [41, 145]);
    });
    c.save();
    c.translate(48, level === 1 ? 14 : 20);
    const mask = new Path2D(masks[level]);
    c.clip(mask);
    c.drawImage(face, 0, 0, 64, 58);
    c.restore();
    if (level === 0) {
      oval(80, 50, 3, 1.5, 10);
      oval(80, 50, 1, 1, accent);
    }
    if (level === 2) {
      line("M67 47l5 2M93 47l-5 2", accent, 1.5);
    }
    // Fractures crossing the relief break up the bilateral silhouette.
    line("M36 49l5 8 -4 5 6 1 -2 9M92 124l7 8 -3 9 6 1 -3 5M121 126l6 8 -4 6", 0, 1.5);
    line("M38 61l7 1 -2 8 M100 131l-3 9", 7);
    // Blade, crossguard and articulated fingers.
    plate("M72 102H88L85 160 80 180 74 160Z", 76, 112, 74, iron);
    paint("M74 107H80V174L76 158Z", 6);
    line("M77 112v44", 9);
    line("M82 116v34", accent);
    for (let i = 0; i < 5; i++) {
      const y = 118 + i * 7;
      line(`M77 ${y}l3 2 -3 2`, 3);
    }
    hose("M80 78V106", 8, 4, 8);
    joint(80, 78, 6);
    mirror(() => {
      for (let j = 0; j < 4; j++) {
        const y = 83 + j * 4;
        hose(`M64 ${y + 2}q7 -4 15 -2`, 4, 5, 8);
      }
      plate("M80 100L58 102 46 115 59 110 80 111Z", 61, 103, 23);
      studs([60, 106], [68, 105]);
    });
    joint(80, 106, 9);
    oval(80, 106, 2, 4, accent);
    // Recessed plinth.
    for (let j = 0; j < 3; j++) {
      const x = 22 - j * 8,
        y = 174 + j * 9;
      paint(`M${x} ${y}h${160 - 2 * x}v10H${x}Z`, glow(49, y - 3, 93, stone), 0, 2);
      line(`M${x + 1} ${y + 1}H${158 - x}`, 7, 1.5);
      for (let i = x + 4; i < 157 - x; i += 7) line(`M${i} ${y + 4}v4`, 1, 3);
    }
    plate("M65 171H95L92 197 80 205 68 197Z", 70, 174, 31);
    paint("M70 176H90L88 194 80 199 72 194Z", 1);
    line("M80 179V195M75 186H85", accent, 2);
  });
}
