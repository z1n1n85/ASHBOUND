import { castMetal } from "./cast-metal.js";

export function vigil() {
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
      plate("M57 55 Q33 48 25 77 L19 94 32 91 40 95 59 72Z", 35, 62, lit ? 39 : 28);
      line("M23 87Q42 85 51 64 M28 75Q36 61 46 61", 4, 2);
      studs([31, 80], [37, 75], [42, 68]);
      joint(38, 99, 11);
      plate("M31 101Q36 87 64 82L71 96Q50 112 39 110Z", 45, 91, 28, iron);
      hose("M55 85l6 15", 4);
      plate("M78 53 Q54 55 56 74 L69 67 80 76Z", 63, 58, 21);
    });
    // Closed funeral helm with a recessed visor.
    plate("M80 17L95 37 97 51 89 66 80 73 66 62 62 42Z", 72, 30, 44, iron);
    paint("M64 45L80 49 95 44 91 55 80 60 68 55Z", 0);
    line("M68 49l8 3M85 52l7 -3", 13, 2);
    mirror(() => {
      plate("M80 45L64 42Q65 31 80 17Z", 73, 32, 21);
      plate("M80 49L69 56 72 64 80 72Z", 75, 54, 17, iron);
      line("M73 58l2 5M76 56l2 9", 0, 1.4);
      joint(63, 49, 5);
    });
    line("M80 19V48", 8, 2);
    // Blade, crossguard and articulated fingers.
    plate("M72 102H88L85 160 80 180 74 160Z", 76, 112, 74, iron);
    paint("M74 107H80V174L76 158Z", 6);
    line("M77 112v44", 9);
    line("M82 116v34", 13);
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
    oval(80, 106, 2, 4, 13);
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
    line("M80 179V195M75 186H85", 13, 2);
  });
}
