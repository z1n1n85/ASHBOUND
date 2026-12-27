import { art } from "./drawing.js";
import { portrait } from "./keepers.js";
import { canvas } from "../../engine/rendering/canvas.js";
import { palette as p } from "../../engine/rendering/palette.js";
import { stations } from "../../content/stations/keepers.js";
import { rib, sensor } from "../../ui/components/carapace.js";

// Shared glass position keeps the live signal aligned across the three housings.
const W = 144,
  H = 168,
  X = W / 2,
  Y = 68;
const [black, shadow, oxide, slate, iron, steel, silver, brass, bone, white, rust, ember, gold, blue] =
  p;
const cache = [];
export function housing(style = 0) {
  return (cache[style] ??= art(
    W,
    H,
    (b, poly, panel, mirror, c) => {
      function ring(x, y, r, col, w = 1) {
        c.strokeStyle = col;
        c.lineWidth = w;
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.stroke();
      }
      function disk(r, col) {
        c.fillStyle = col;
        c.beginPath();
        c.arc(X, Y, r, 0, Math.PI * 2);
        c.fill();
      }
      function cable(x, y, a, d, u, v, j, k, r = 5, metal = false) {
        const colors = metal ? [black, shadow, slate, steel, silver] : [black, oxide, iron, brass, bone];
        c.save();
        for (let i = 0; i < 5; i++) {
          c.beginPath();
          c.moveTo(x, y - i * 0.3);
          c.bezierCurveTo(a, d - i * 0.3, u, v - i * 0.3, j, k - i * 0.3);
          c.strokeStyle = colors[i];
          c.lineWidth = [r + 3, r, r * 0.65, 1.5, 1][i];
          if (i === 4) c.setLineDash([2, 4]);
          c.stroke();
        }
        c.restore();
      }
      function rim(r, n, col) {
        c.save();
        c.translate(X, Y);
        for (let i = 0; i < n; i++) {
          c.rotate((Math.PI * 2) / n);
          b(-1, r, i % 6 === 0 ? 2 : 1, i % 6 === 0 ? 5 : 2, i % 6 === 0 ? bone : col);
        }
        c.restore();
      }
      function plinth(y, w) {
        panel(X - w, y, w * 2, 9, slate, brass);
        panel(X - w - 5, y + 7, w * 2 + 10, 7, iron, bone);
        for (let x = X - w + 5; x < X + w - 2; x += 4) b(x, y + 2, 2, 4, black);
        mirror(() => {
          b(X - w - 2, y + 10, 12, 1, blue);
          sensor(c, X - w + 2, y + 3, 4, brass);
        });
      }
      function column(x, y, length) {
        panel(x - 5, y, 11, length, slate, iron);
        b(x - 2, y + 3, 3, length - 6, black);
        b(x - 1, y + 4, 1, length - 8, blue);
        for (const offset of [2, length - 12]) {
          panel(x - 7, y + offset, 15, 9, iron, bone);
          b(x - 4, y + offset + 3, 7, 1, black);
        }
      }
      function console(y) {
        poly([38, y, 106, y, 115, y + 14, 29, y + 14], black);
        poly([41, y + 1, 103, y + 1, 110, y + 11, 34, y + 11], brass);
        poly([42, y + 2, 102, y + 2, 107, y + 10, 37, y + 10], shadow);
        for (let i = 0; i < 16; i++) {
          b(41 + 4 * i, y + 4, 2, 2, i % 5 === 0 ? blue : steel);
          b(40 + 4 * i, y + 7, 3, 2, i === 11 ? gold : iron);
        }
      }
      if (style === 0) {
        // Reliquary: a lancet vault, pipe organ towers, twin brass incense burners.
        mirror(() => {
          cable(45, 76, 2, 110, 52, 155, 4, 161, 5, true);
          cable(45, 93, 26, 125, 18, 119, 14, 153, 4);
          for (let i = 0; i < 4; i++) {
            const x = 18 + 7 * i,
              top = 14 + i * 9;
            poly([x, top - 12, x - 4, top + 16, x - 4, 115, x + 4, 115, x + 4, top + 16], black);
            poly([x, top - 10, x - 3, top + 14, x, top + 15, x + 2, top + 13], brass);
            b(x - 2, top + 15, 4, 74, slate);
            b(x - 2, top + 15, 1, 73, silver);
            b(x, top + 17, 1, 68, black);
            b(x - 3, top + 12, 6, 2, bone);
            b(x - 1, top + 21, 2, 9, blue);
          }
          column(25, 70, 69);
          poly([72, 2, 33, 42, 30, 133, 44, 154, 73, 154], black);
          for (let i = 0; i < 4; i++) {
            let x = 33 + 3 * i;
            cable(x, 118, x, 31, x, 52, 72, 5 + i * 5, 4, i % 2 === 0);
          }
          for (let i = 0; i < 7; i++)
            rib(c, 36, 49 + i * 9, 33, 62 + i * 9, 25, 66 + i * 9, 4, i % 2 === 0);
          for (let i = 0; i < 6; i++) b(49, 104 + i * 7, 3, 4, i % 3 ? steel : blue);
          column(41, 104, 47);
          sensor(c, 34, 53, 6, blue);
          sensor(c, 24, 111, 8, gold);
          for (let j = 0; j < 8; j++) {
            ring(20, 119 + j * 3, 1.5, brass);
            b(26, 118 + j * 3, 1, 2, silver);
          }
          poly([20, 137, 24, 142, 20, 149, 16, 142], brass);
          poly([20, 138, 20, 147, 17, 142], bone);
          b(20, 141, 1, 3, black);
          for (let i = 0; i < 4; i++) rib(c, 68, 131 + i * 5, 56, 128 + i * 4, 50, 123 + i * 4, 3);
        });
        panel(47, 39, 50, 59, slate, bone);
        panel(49, 41, 46, 55, black, blue);
        sensor(c, 72, 31, 9, gold);
        sensor(c, 72, 135, 9, blue);
        console(100);
        plinth(151, 47);
      } else if (style === 1) {
        // Eclipse: a suspended astrolabe inside a forked electromagnetic yoke.
        mirror(() => {
          cable(54, 133, 16, 146, 49, 163, 8, 161, 4, true);
          cable(65, 148, 5, 150, 22, 121, 7, 90, 6);
          poly([2, 51, 13, 85, 40, 114, 62, 132, 52, 158, 29, 148, 9, 105], black);
          poly([4, 64, 15, 94, 58, 136, 51, 152, 29, 143, 12, 107], slate);
          poly([5, 70, 17, 100, 47, 135, 30, 130, 13, 105], steel);
          poly([7, 82, 17, 103, 43, 134, 14, 105], blue);
          sensor(c, 17, 105, 6, blue);
          column(44, 125, 31);
        });
        disk(55, black);
        for (const [r, t, w] of [
          [54, brass, 2],
          [51, iron, 4],
          [47, blue, 1],
          [42, slate, 6],
          [39, silver, 1],
          [34, rust, 3],
          [32, gold, 1],
        ])
          ring(X, Y, r, t, w);
        rim(48, 96, silver);
        rim(39, 72, brass);
        for (let i = 0; i < 24; i++) {
          c.save();
          c.translate(X, Y);
          c.rotate((i * Math.PI) / 12);
          b(-1, 34, 2, 4, black);
          b(0, 35, 1, 3, i % 3 === 0 ? gold : brass);
          b(-2, 35 + (i % 3), 4, 1, i % 3 === 0 ? bone : brass);
          c.restore();
        }
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI) / 6;
          c.save();
          c.translate(X, Y);
          c.rotate(a);
          poly([-4, 49, 0, i % 3 === 0 ? 67 : 58, 4, 49], brass);
          b(0, 51, 1, i % 3 === 0 ? 13 : 6, bone);
          c.restore();
          sensor(
            c,
            X + Math.cos(a) * 46,
            Y + Math.sin(a) * 46,
            i % 3 === 0 ? 7 : 4,
            i % 3 === 0 ? gold : blue,
          );
        }
        panel(51, 131, 42, 22, slate, bone);
        console(135);
        plinth(151, 38);
      } else {
        // The molt: vertebrae, spurs and a living cable bundle instead of a pedestal.
        mirror(() => {
          for (let i = 0; i < 6; i++) {
            cable(
              67 - i * 4,
              96,
              79 - i * 8,
              150,
              46 - i * 6,
              127 + i * 5,
              65 - i * 12,
              166 - (i % 3) * 3,
              7,
              i % 3 === 1,
            );
          }
          poly([73, 11, 45, 19, 29, 41, 26, 75, 46, 110, 73, 135], black);
          for (let i = 0; i < 7; i++) {
            rib(
              c,
              60 - i * 3,
              37 + i * 7,
              18 - i,
              49 + i * 8,
              25 - i * 2,
              3 + i * 8,
              9 - i * 0.65,
              i % 3 === 1,
            );
          }
          cable(51, 106, 14, 72, 32, 14, 72, 16, 8);
          cable(52, 101, 28, 69, 34, 32, 72, 23, 4, true);
          for (let i = 0; i < 10; i++) {
            const x = 27 + i * 2.7;
            rib(c, x, 77 + 6 * i, x + 6, 97 + 6 * i, 71, 107 + 4 * i, 5.3, i % 4 === 0);
            b(x + 1, 76 + 6 * i, 2, 3, i % 3 ? brass : blue);
          }
          for (let i = 0; i < 3; i++) sensor(c, 34 + i * 6, 50 - i * 9, 6 - i, blue);
          cable(40, 84, 11, 90, 59, 136, 19, 155, 4, true);
          for (let i = 0; i < 5; i++) rib(c, 50, 44 + i * 12, 35, 50 + i * 12, 43, 63 + i * 12, 4);
          rib(c, 48, 98, 57, 105, 62, 80, 5);
        });
        sensor(c, 72, 21, 12, ember);
        for (let i = 0; i < 6; i++) {
          panel(65 + i, 110 + i * 7, 15 - 2 * i, 9, iron, brass);
          b(71, 112 + i * 7, 2, 3, i % 2 ? blue : gold);
        }
        sensor(c, 72, 103, 8, blue);
      }
      b(51, 43, 42, 50, black);
      b(58, 66, 28, 2, blue);
      b(71, 54, 2, 28, blue);
    },
    19,
  ));
}

// Keep the physical frame immutable. Composite only eight times per second, near the player.
const feed = canvas(W, H),
  pen = feed.getContext("2d");
let lastStation, lastTick;
export function terminalFrame(station, time) {
  const tick = Math.floor(time * 8);
  if (lastStation === station && lastTick === tick) return feed;
  lastStation = station;
  lastTick = tick;
  pen.clearRect(0, 0, W, H);
  pen.imageSmoothingEnabled = false;
  pen.drawImage(station.art, 0, 0);
  pen.drawImage(portrait(stations.get(station.contentId).face, tick / 8 + 4, 0, true), 51, 43);
  pen.fillStyle = "#78c2d145";
  pen.fillRect(51, 43 + (tick % 49), 42, 2);
  return feed;
}
