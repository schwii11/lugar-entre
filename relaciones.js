(() => {
  const categories = [
    {id:'entre-manos',name:'Entre manos',definition:'Personas, cartas, territorios y mediaciones que sostienen los vínculos.',color:'#247047'},
    {id:'puertas-adentro',name:'Puertas adentro',definition:'Obras, eventos, espacios y formas de encuentro con el público.',color:'#966600'},
    {id:'despues-del-corte',name:'Después del corte',definition:'Poder, interrupciones, exilios y memorias que mantienen vivo cada proyecto.',color:'#b94e20'}
  ];

  const legacy = {
    'Territorios':'entre-manos',
    'Mediaciones e instituciones':'entre-manos',
    'Referencias políticas':'despues-del-corte',
    'Artistas':'puertas-adentro'
  };
  const after=/despu[eé]s del corte|punto de quiebre|censur|golpe de estado|interrupci[oó]n|exilio|resistencia|ruptura|reconstrucci[oó]n|reactivaci[oó]n|continuidad|memoria|cierre institucional/i;
  const inside=/puertas adentro|a la vista|p[uú]blico|espectador|participaci[oó]n|exhibici[oó]n|exposici[oó]n|experiencia|instalaci[oó]n|muestra|obra donada|la familia obrera|la menesunda|recorrido del visitante|sala experimental|sala patrimonial/i;
  const network=/entre manos|correspondencia|cartas?|red(es)?|donaci[oó]n|gesti[oó]n|mediaci[oó]n|embajada|env[ií]o|circulaci[oó]n|territorio|articulaci[oó]n|instituci[oó]n/i;

  function assignCategories(model) {
    const nodes=new Map(model.nodes.map(node=>[node.id,node]));
    for(const edge of model.edges){
      const ids=new Set();
      const note=edge.note||'';
      if(legacy[edge.label])ids.add(legacy[edge.label]);
      if(after.test(note))ids.add('despues-del-corte');
      if(inside.test(note))ids.add('puertas-adentro');
      if(network.test(note))ids.add('entre-manos');
      if(!ids.size){
        const a=nodes.get(edge.a),b=nodes.get(edge.b);
        const moment=[a?.moment,b?.moment].join(' ');
        if(/ruptura|interrupci[oó]n|resistencia|continuidad|reactivaci[oó]n|memoria/i.test(moment))ids.add('despues-del-corte');
        else if(/evento|hecho/i.test([a?.type,b?.type].join(' ')))ids.add('puertas-adentro');
        else ids.add('entre-manos');
      }
      edge.categoryIds=[...ids];
      edge.categoryId=edge.categoryIds[0];
    }
    return model;
  }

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

  window.relacionesLugarEntre = {categories, route, assignCategories};
})();
