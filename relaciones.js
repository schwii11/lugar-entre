(() => {
  const categories = [
    {id:'entre-manos',name:'Entre manos',definition:'Personas, cartas, territorios y mediaciones que sostienen los vínculos.',color:'#68765e'},
    {id:'a-la-vista',name:'A la vista',definition:'Preparación y presentación pública de exposiciones, obras y experiencias.',color:'#bd543e'},
    {id:'puertas-adentro',name:'Puertas adentro',definition:'Acceso a los espacios y posición del público frente a las obras.',color:'#af8a50'}
  ];

  const legacy = {
    'Territorios':'entre-manos',
    'Mediaciones e instituciones':'entre-manos',
    'Referencias políticas':'a-la-vista',
    'Artistas':'entre-manos'
  };
  const visible=/a la vista|p[uú]blico|exhibici[oó]n|exposici[oó]n|presentaci[oó]n|presentaci[oó]n p[uú]blica|evento|experiencia|muestra|censur|golpe de estado|interrupci[oó]n|resistencia|ruptura|retiro de las obras|reactivaci[oó]n|continuidad|memoria/i;
  const inside=/puertas adentro|acceso|acceder|entrar|visitante|participaci[oó]n|espectador|posici[oó]n del p[uú]blico|sala|espacio|instalaci[oó]n/i;
  const network=/entre manos|correspondencia|cartas?|red(es)?|donaci[oó]n|gesti[oó]n|mediaci[oó]n|embajada|env[ií]o|circulaci[oó]n|territorio|articulaci[oó]n|instituci[oó]n|artistas?/i;

  function assignCategories(model) {
    const nodes=new Map(model.nodes.map(node=>[node.id,node]));
    for(const edge of model.edges){
      const ids=new Set();
      const note=edge.note||'';
      if(legacy[edge.label])ids.add(legacy[edge.label]);
      if(network.test(note))ids.add('entre-manos');
      if(visible.test(note))ids.add('a-la-vista');
      if(inside.test(note))ids.add('puertas-adentro');
      if(!ids.size){
        const a=nodes.get(edge.a),b=nodes.get(edge.b);
        const moment=[a?.moment,b?.moment].join(' ');
        const types=[a?.type,b?.type].join(' ');
        if(/ruptura|interrupci[oó]n|resistencia|continuidad|reactivaci[oó]n|memoria|evento|exposici[oó]n|experiencia/i.test(moment+' '+types))ids.add('a-la-vista');
        else if(/espacio|sala|instalaci[oó]n|acceso/i.test(types+' '+moment))ids.add('puertas-adentro');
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
    const limit = Math.min(510, length * .42);
    const pair=[a.id,b.id].sort().join('|');
    let hash=2166136261;
    for(const character of pair)hash=Math.imul(hash^character.charCodeAt(0),16777619);
    const lanes=[-1,-.72,-.44,-.16,.16,.44,.72,1];
    const target=lanes[(hash>>>0)%lanes.length]*limit;
    let best;
    for (const offset of [...new Set([target,0,limit*.34,-limit*.34,limit*.68,-limit*.68,limit,-limit])]) {
      const x = (a.x + b.x) / 2 - dy / length * offset;
      const y = (a.y + b.y) / 2 + dx / length * offset;
      const [ax, ay] = border(a, x, y);
      const [bx, by] = border(b, x, y);
      let cost = Math.abs(offset-target) * .001;
      for (let t = .04; t < 1; t += .04) {
        const px = (1 - t) ** 2 * ax + 2 * (1 - t) * t * x + t ** 2 * bx;
        const py = (1 - t) ** 2 * ay + 2 * (1 - t) * t * y + t ** 2 * by;
        if (obstacles.some(box => box.id !== a.id && box.id !== b.id &&
          px > box.x && px < box.x + box.width && py > box.y && py < box.y + box.height)) cost+=.025;
      }
      if (!best || cost < best.cost) best = {cost, path: `M ${ax} ${ay} Q ${x} ${y} ${bx} ${by}`};
    }
    return best.path;
  }

  window.relacionesLugarEntre = {categories, route, assignCategories};
})();

