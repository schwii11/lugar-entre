(() => {
  // Asignar categoryId en modelo.js cuando el grupo confirme cada relación.
  const categories = ['1', '2', '3'].map(number => ({
    id: 'categoria-' + number, name: null, definition: null, color: null, dash: null
  }));

  function border(node, x, y) {
    const dx = x - node.x, dy = y - node.y;
    const factor = Math.min(node.w / (2 * Math.abs(dx)), node.h / (2 * Math.abs(dy)));
    return [node.x + dx * factor, node.y + dy * factor];
  }

  function route(a, b, obstacles) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const length = Math.hypot(dx, dy);
    const limit = Math.min(280, length * .31);
    let best;
    for (const offset of [0, limit * .34, -limit * .34, limit * .68, -limit * .68, limit, -limit]) {
      const x = (a.x + b.x) / 2 - dy / length * offset;
      const y = (a.y + b.y) / 2 + dx / length * offset;
      const [ax, ay] = border(a, x, y);
      const [bx, by] = border(b, x, y);
      let cost = Math.abs(offset) * .003;
      for (let t = .04; t < 1; t += .04) {
        const px = (1 - t) ** 2 * ax + 2 * (1 - t) * t * x + t ** 2 * bx;
        const py = (1 - t) ** 2 * ay + 2 * (1 - t) * t * y + t ** 2 * by;
        if (obstacles.some(box => box.id !== a.id && box.id !== b.id &&
          px > box.x && px < box.x + box.width && py > box.y && py < box.y + box.height)) cost++;
      }
      if (!best || cost < best.cost) best = {cost, path: `M ${ax} ${ay} Q ${x} ${y} ${bx} ${by}`};
    }
    return best.path;
  }

  window.relacionesLugarEntre = {categories, route};
})();
