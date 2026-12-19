import { art, black, bone, dust, fire, steel } from "./drawing.js";
import { amber, gold, ice, ink, red, white } from "../engine/draw.js";
import { TAU } from "../engine/math.js";
import { seal } from "../ui/frames.js";

function weapon(auto) {
  return art(
    224,
    128,
    (b, p, k, m, c) => {
      // shoulder and reinforced gauntlet
      p([0, 128, 35, 95, 58, 82, 81, 101, 91, 128], black);
      p([6, 128, 36, 100, 65, 87, 79, 128], "#85411c");
      for (let j = 0; j < 4; j++)
        p(
          [9 + j * 9, 128, 37 + j * 6, 104, 43 + j * 6, 109, 20 + j * 9, 128],
          j % 2 ? steel : "#cd6024",
        );
      k(45, 81, 49, 31, steel);
      for (let j = 0; j < 4; j++) {
        k(49 + j * 2, 73 + j * 8, 25, 13, "#453736", dust);
        b(52 + j * 2, 76 + j * 8, 14, 2, "#8c6c4f");
      }
      p([103, 128, 129, 78, 153, 80, 198, 128], black);
      k(140, 99, 31, 31, steel);
      let a = auto ? 6 : 0;
      m((i) => {
        let x = auto ? 105 : 93;
        p([x, 11, x + 4, 6, 112, 6, 112, 91, 64 + a, 91], black);
        p([x + 1, 15, x + 5, 9, 112, 9, 112, 75, 69 + a, 82], "#555055");
        p([x + 6, 10, x + 10, 10, 95 + a, 68, 79 + a, 75], "#9d9080");
        p([x + 6, 10, x + 8, 10, 86 + a, 64, 81 + a, 65], bone);
        p([x + 12, 10, 112, 10, 112, 62, 96, 69], "#25262b");
        for (let j = 0; j < 4; j++) {
          let y = 17 + j * 7;
          k(x - 3 - j * 4, y, 112 - x + 5 + j * 4, 4 + j, "#323337", dust);
        }
        p([82 + a, 36, 112, 36, 112, 100, 58 + a, 106, 60 + a, 78], black);
        p([84 + a, 39, 112, 39, 112, 89, 63 + a, 96, 64 + a, 76], auto ? "#495154" : "#9d421e");
        for (let j = 0; j < 6; j++) {
          let y = 40 + j * 8,
            x = 85 + a - j * 4;
          b(x, y, 113 - x, 3, "#201d21");
          b(x + 2, y + 3, 5, 3, auto ? "#84837b" : "#ee8e37");
        }
        p([90, 46, 112, 46, 112, 128, 56 + a, 128, 61 + a, 89], black);
        p([91, 49, 112, 49, 112, 128, 61 + a, 128, 65 + a, 90], i > 0 ? "#615f5d" : "#383639");
        p(
          [92, 51, 98, 51, 81 + a, 93, 81 + a, 124, 68 + a, 124, 68 + a, 90],
          i > 0 ? "#b7aa92" : "#766e63",
        );
        p([96, 50, 112, 50, 112, 103, 78 + a, 103], black);
        for (let j = 0; j < 5; j++) {
          let y = 54 + j * 7;
          k(97 - j * 3, y, 16 + j * 3, 6 + j, "#49464a", dust);
        }
        k(64 + a, 93, 15, 35, steel);
        b(66 + a, 98, 4, 19, auto ? ice : amber);
      });
      k(109, 2, 6, 14, steel);
      b(111, 3, 2, 6, fire);
      k(77 + a, 86, 70 - 2 * a, 46, steel);
      k(82 + a, 91, 60 - 2 * a, 37, "#24252a");
      k(87 + a, 96, 50 - 2 * a, 30, auto ? "#394246" : "#774127");
      for (let j = 0; j < 5; j++) b(96, 103 + j * 4, 32, 2, black);
      k(91, 71, 42, 21, "#393638");
      b(102, 70, 20, 13, black);
      b(106, 69, 12, 9, steel);
      b(108, 66, 8, 10, black);
      for (let x of [96, 124]) b(x, 74, 4, 4, auto ? ice : gold);
      if (auto) {
        k(94, 28, 36, 32, steel);
        b(99, 32, 26, 21, "#152b2d");
        b(110, 41, 4, 4, ice);
        b(103, 56, 18, 2, ice);
      }
    },
    26,
  );
}
const guns = [weapon(false), weapon(true)];

function special(id) {
  return art(
    224,
    128,
    (b, p, k, m, c) => {
      let tint = ["", "", "#aeff79", "#dc92ff", "#91ffdc"][id],
        dark = "#0b1021",
        mid = "#314057";
      if (id === 4) {
        p([179, 128, 157, 76, 150, 51, 162, 43, 196, 128], dark);
        p([184, 128, 155, 52, 160, 50, 189, 128], dust);
        p(
          [
            156, 61, 163, 42, 151, 23, 125, 14, 97, 17, 71, 35, 94, 12, 119, 4, 149, 7, 168, 18, 177, 42,
            169, 61,
          ],
          dark,
        );
        p([157, 52, 166, 42, 153, 19, 122, 10, 89, 22, 107, 9, 142, 8, 165, 18, 174, 42, 165, 58], tint);
        p([70, 35, 96, 14, 125, 7, 152, 11, 165, 21, 144, 14, 121, 13, 98, 19], white);
        k(150, 47, 24, 17, mid, tint);
        for (let i = 0; i < 4; i++) k(161 + 3 * i, 79 + 9 * i, 29, 13, mid, dust);
        k(173, 112, 37, 22, "#604339");
        return;
      }
      c.drawImage(guns[id - 2], 0, 0);
      m((i) => {
        let x = id === 2 ? 87 : 69;
        p([x + 10, 7, x + 19, 23, 108, 66, 103, 127, 50, 127, x, 33], dark);
        p([x + 12, 14, x + 17, 28, 101, 70, 83, 98, 61, 105, x + 4, 33], mid);
        p([x + 11, 10, x + 12, 34, 81, 98, 68, 98, x + 6, 33], tint);
        if (id === 3) {
          for (let j = 0; j < 4; j++) k(47 + j * 6, 110 - 14 * j, 23, 14, "#5d426e", tint);
        } else for (let j = 0; j < 7; j++) k(87 - 3 * j, 36 + j * 10, 19, 7, mid, dust);
      });
      k(88, 82, 48, 53, dark);
      k(94, 90, 36, 39, mid, tint);
      seal(112, 108, 14, tint, c);
      if (id === 3) {
        for (let r = 23; r > 0; r -= 3) {
          c.beginPath();
          c.arc(112, 52, r, 0, TAU);
          c.fillStyle = r > 20 ? dark : r > 14 ? "#6c388d" : r > 8 ? tint : white;
          c.fill();
        }
      } else {
        k(107, 8, 10, 70, dark);
        b(111, 11, 2, 58, tint);
      }
    },
    22,
  );
}
guns.push(special(2), special(3), special(4));

const cartridges = Array.from({ length: 4 }, (_, j) =>
  art(
    36,
    32,
    (b, p, k) => {
      if (!j)
        for (let i of [3, 14, 25]) {
          k(i, 5, 9, 22, "#a34832");
          k(i, 22, 9, 6, amber);
          b(i + 2, 7, 2, 14, red);
        }
      if (j === 1)
        for (let i of [4, 18]) {
          k(i, 6, 13, 24, "#48556a");
          for (let l = 0; l < 3; l++) b(i + 2 + l * 3, 10, 2, 16, ink);
          k(i + 2, 2, 9, 5, amber);
        }
      if (j === 2)
        for (let i of [5, 12, 19, 26]) {
          p([i, 11, i + 2, 0, i + 5, 11], white);
          k(i, 10, 6, 19, ice);
        }
      if (j === 3) {
        k(3, 6, 30, 21, "#342d2e");
        k(7, 2, 22, 28, "#604f44");
        k(10, 6, 16, 20, gold);
        b(16, 9, 4, 14, white);
      }
    },
    4,
  ),
);

export { cartridges, guns };
