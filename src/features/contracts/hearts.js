export const heartNames = ["Сердце Настоятеля", "Сердце Всадника", "Сердце Серафима"];

export function requestHearts(stops, seed) {
  for (const [heart, name] of heartNames.entries()) {
    const choices = stops.filter((s) => s.level === heart);
    if (!choices.length || stops.every(s => s.level === stops[0].level)) choices.splice(0, choices.length, ...stops.filter(s => !s.request));
    const recipient = choices[seed % choices.length];
    recipient.request = {
      ports: [{side:"left",color:"red"},{side:"top",color:"blue"}], affinity:{requires:{red:1,blue:1},effect:"shield"},
      name, heart, to: recipient.id, orderId: "heart-" + heart,
      w: 2, h: 2, kg: 5, hp: 100, fragile: true, x: 0, y: 0, right: true,
      effect: recipient.name + "  /  150 КР",
    };
  }
}
