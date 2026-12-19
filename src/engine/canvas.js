const el = document.querySelector("canvas"),
  g = el.getContext("2d", { alpha: false, willReadFrequently: true });
function canvas(w, h = w) {
  let a = document.createElement("canvas");
  a.width = w;
  a.height = h;
  return a;
}

export { canvas, el, g };
