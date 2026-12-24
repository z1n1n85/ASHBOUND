import { castMetal } from "./cast-metal.js";

export function pool(frame) {
  return castMetal(176, 160, ({ plate, oval, line, glow, paint, hose, joint, studs, mirror }) => {
    const lead = [6, 5, 3, 1, 0];
    const water = [9, 13, 5, 3, 1];
    // Buried pump and concentric stone footing.
    oval(88, 146, 78, 13, 0);
    for (let i = 0; i < 3; i++) {
      const y = 142 - 7 * i,
        r = 70 - 12 * i;
      oval(88, y + 3, r, 11, 1, 0, 2);
      oval(88, y, r, 10, glow(60, y, 76, lead), 7);
      oval(88, y - 2, r - 6, 9, 2, 0);
    }
    mirror(() => {
      for (let j = 0; j < 3; j++) hose(`M${35 + j * 6} 116Q${24 + j * 7} 146 78 143`, 6, 4, 7);
      joint(57, 134, 8);
      plate("M85 114L60 128 46 145 84 150Z", 61, 132, 27);
    });
    function bowl(y, r, depth) {
      plate(
        `M${88 - r} ${y}q5 ${depth + 4} ${r} ${depth}q${r - 8} 4 ${r} -${depth}Z`,
        88 - r * 0.42,
        y,
        1.34 * r,
      );
      for (let j = -5; j <= 5; j++) {
        const a = j / 6,
          x = 88 + a * r;
        line(`M${x} ${y + 2}q${-a * 4} 9 ${-a * 16} ${depth * (1 - a * a * 0.52) - 2}`, 2, 4);
        line(`M${x - 2} ${y + 2}q${-a * 4} 9 ${-a * 16} ${depth * (1 - a * a * 0.52) - 2}`, 7, 1);
      }
      oval(88, y, r, 10, 1, 0, 3);
      oval(88, y - 2, r, 10, glow(65, y - 10, r * 1.6), 7);
      oval(88, y - 2, r - 5, 7, glow(81, y - 4, r * 1.2, water), 0, 2);
    }
    bowl(101, 83, 31);
    mirror(() => {
      hose("M80 96Q50 91 70 62L77 50", 8);
      hose("M78 93Q61 87 76 63", 4, 3, 6);
      plate("M88 46L71 53 79 74 68 94 88 100Z", 77, 66, 34);
      joint(77, 71, 6);
    });
    hose("M88 53V95", 7, 1, 5);
    line("M88 65V89", 13, 2);
    bowl(36, 48, 25);
    mirror(() => {
      plate("M88 4L76 12Q58 22 71 34L88 38Z", 73, 17, 26);
      hose("M65 32Q53 16 72 9Q62 20 79 24", 4);
      studs([75, 18], [72, 28]);
      joint(30, 117, 6);
    });
    paint("M88 1L98 21 88 35 78 21Z", 0, 8, 2);
    paint("M88 8L94 21 88 30 82 21Z", 13);
    line("M88 13L86 21", 9, 2);
    // Each outlet has its own phase. Reflections follow the falling drops.
    mirror((side) => {
      for (let i = 0; i < 3; i++) {
        const x = 45 + i * 6,
          end = x - 17 + i * 3;
        const path = `M${x} 37Q${end} 38 ${end} 99`;
        line(path, 3, 6);
        line(path, 13, 3);
        const phase = (frame + i * 3 + (side < 0 ? 2 : 0)) % 8;
        for (let j = 0; j < 3; j++) {
          const t = (phase / 8 + j) / 3;
          const u = end + (x - end) * (1 - t) ** 2,
            v = 38 + 60 * t * t;
          line(`M${u} ${v}l${-2 * (1 - t)} ${2 + 5 * t}`, 9, 1.5);
        }
        oval(end, 99, 3 + phase, 1 + phase * 0.18, null, phase < 4 ? 9 : 13);
        oval(end - 3, 97 - (phase % 5), 1, 1.5, 9);
      }
      for (let i = 0; i < 2; i++) {
        const x = 42 + i * 9;
        line(`M${x} 106v31`, 5, 3);
        line(`M${x} 107v${10 + ((frame * 3 + i * 8) % 20)}`, 13, 2);
        oval(x, 139, 4, 1, 13);
      }
    });
    plate("M68 109L88 102 108 109 100 134 88 145 76 134Z", 78, 110, 35);
    joint(88, 120, 13);
    paint("M88 110Q75 128 88 128Q101 128 88 110Z", 13, 0);
    line("M85 121v3", 9, 2);
  });
}
