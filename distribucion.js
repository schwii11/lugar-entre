(() => {
  const width = 2100;
  const height = 1400;
  const zones = {
    museo:[45,262,835,1290], ditella:[1260,262,2055,1290],
    proyecto:[840,440,1260,1075], puente:[835,1080,1265,1295]
  };
  const moments = {
    'Gestación de la utopía solidaria':[56,300,775,534],
    'Articulación de las redes de solidaridad':[95,575,788,929],
    'Materialización de la solidaridad':[60,962,430,1230],
    'Interrupción de la utopía':[466,954,798,1076],
    'Resistencia y continuidad':[485,1131,805,1295],
    'Gestación de la experimentación':[1300,310,2040,562],
    'Experimentación sensorial':[1370,633,2040,862],
    'Ruptura y transformación':[1305,941,2010,1145],
    'Reactivación de la memoria':[1420,1192,2020,1294],
    'Encuentro de ambas utopías':[857,480,1245,1045]
  };
  const labels = Object.entries(moments).map(([name,[x,y]])=>({name,x,y:y-18}));
  const pair = (a,b)=>a<b ? a+'|'+b : b+'|'+a;
  function mix(number,base) {
    let value=0;
    for (let factor=1/base;number>0;factor/=base) {
      value+=(number%base)*factor;
      number=Math.floor(number/base);
    }
    return value;
  }
  function arrange(model,ratios) {
    const byId = new Map(model.nodes.map(node=>[node.id,{...node,neighbors:new Set()}]));
    const bundles = new Map();
    for (const edge of model.edges) {
      const key=pair(edge.a,edge.b);
      if (!bundles.has(key)) bundles.set(key,[]);
      bundles.get(key).push(edge);
      byId.get(edge.a).neighbors.add(edge.b);
      byId.get(edge.b).neighbors.add(edge.a);
    }
    const maximum = Math.max(1,...[...byId.values()].map(node=>node.neighbors.size));
    const occupied = labels.map(label=>[label.x-5,label.y-14,label.x+label.name.length*8,label.y+9]);
    occupied.push([830,396,1285,444],[839,1050,1252,1078]);
    const order = [...byId.values()].sort((a,b)=>b.neighbors.size-a.neighbors.size||a.id.localeCompare(b.id));
    function available(box) {
      return !occupied.some(other=>box[0]<other[2] && box[2]>other[0] && box[1]<other[3] && box[3]>other[1]);
    }
    order.forEach((node,index)=>{
      node.area=1350+(6200-1350)*node.neighbors.size/maximum;
      const ratio = ratios[node.photo]||1.3;
      node.w=Math.sqrt(node.area*ratio);
      node.h=node.area/node.w;
      const primary = node.zone==='puente' ? zones.puente : moments[node.moment]||zones[node.zone];
      const fallback = zones[node.zone];
      const halfX = Math.max(29,node.w/2)+7;
      const halfY = node.h/2;
      const centerX=(primary[0]+primary[2])/2;
      const centerY=(primary[1]+primary[3])/2;
      const known = [...node.neighbors].map(id=>byId.get(id)).filter(other=>other.x!==undefined && other.zone===node.zone);
      for (const region of [primary,fallback,[45,262,2055,1295]]) {
        let best;
        if (region[2]-region[0]<2*halfX || region[3]-region[1]<2*halfY+28) continue;
        for(let k=1;k<=1050;k++){
          const x=region[0]+halfX+mix(k+index*37,2)*(region[2]-region[0]-2*halfX);
          const y=region[1]+halfY+6+mix(k+index*37,3)*(region[3]-region[1]-2*halfY-31);
          const box=[x-halfX,y-halfY-6,x+halfX,y+halfY+25];
          if (!available(box)) continue;
          const closeness=known.length ? known.reduce((sum,other)=>sum+Math.hypot(x-other.x,y-other.y),0)/known.length : 0;
          const score=.62*Math.hypot(x-centerX,y-centerY)+.38*closeness;
          if (!best||score<best.score) best={x,y,box,score};
        }
        if (best) {
          Object.assign(node,{x:best.x,y:best.y});
          occupied.push(best.box);
          break;
        }
      }
      if (node.x===undefined) throw Error('Sin espacio para '+node.id);
    });
    return {width,height,labels,nodes:byId,bundles,pair};
  }
  window.arrangeProjection=arrange;
})();
