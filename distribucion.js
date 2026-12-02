(() => {
  const width = 6000;
  const height = 2000;
  const zones = {
    museo:[75,125,2620,1890], ditella:[3590,100,5925,1890],
    proyecto:[2410,390,4060,1520], puente:[2300,1510,4310,1890]
  };
  const moments = {
    'Gestación de la utopía solidaria':[80,390,1410,1050],
    'Articulación de las redes de solidaridad':[1260,645,2450,1470],
    'Materialización de la solidaridad':[70,1135,1210,1515],
    'Interrupción de la utopía':[1060,1530,1740,1830],
    'Resistencia y continuidad':[150,1560,1050,1875],
    'Gestación de la experimentación':[4140,280,5880,760],
    'Experimentación sensorial':[4470,820,5910,1375],
    'Ruptura y transformación':[4070,1255,5170,1880],
    'Reactivación de la memoria':[5180,1550,5900,1880],
    'Encuentro de ambas utopías':[2510,530,3990,1450]
  };
  const labels = Object.entries(moments).map(([name,[x,y]])=>({name,x,y:y-20}));
  const typography = [
    [65,70,1080,325], [1220,105,2650,230], [2770,235,4070,358],
    [4180,70,5780,155], [2410,1490,3750,1546]
  ];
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
    const counts = [...byId.values()].map(node=>node.neighbors.size);
    const minimum = Math.min(...counts);
    const maximum = Math.max(...counts);
    const occupied = typography.concat(labels.map(label=>[label.x-8,label.y-27,label.x+label.name.length*16,label.y+12]));
    const order = [...byId.values()].sort((a,b)=>b.neighbors.size-a.neighbors.size||a.id.localeCompare(b.id));
    function available(box) {
      return !occupied.some(other=>box[0]<other[2] && box[2]>other[0] && box[1]<other[3] && box[3]>other[1]);
    }
    order.forEach((node,index)=>{
      const centrality=(node.neighbors.size-minimum)/(maximum-minimum || 1);
      node.area=node.photo ? 11900+157000*centrality : 2600;
      const ratio = ratios[node.photo]||1.3;
      node.w=Math.sqrt(node.area*ratio);
      node.h=node.area/node.w;
      const primary = node.zone==='puente' ? zones.puente : moments[node.moment]||zones[node.zone];
      const fallback = zones[node.zone];
      const halfX = Math.max(46,node.w/2)+14;
      const halfY = node.h/2;
      const centerX=(primary[0]+primary[2])/2;
      const centerY=(primary[1]+primary[3])/2;
      const known = [...node.neighbors].map(id=>byId.get(id)).filter(other=>other.x!==undefined);
      for (const region of [primary,fallback,[75,375,5925,1895]]) {
        let best;
        if (region[2]-region[0]<2*halfX || region[3]-region[1]<2*halfY+44) continue;
        for(let k=1;k<=1050;k++){
          const x=region[0]+halfX+mix(k+index*37,2)*(region[2]-region[0]-2*halfX);
          const y=region[1]+halfY+6+mix(k+index*37,3)*(region[3]-region[1]-2*halfY-46);
          const box=[x-halfX,y-halfY-6,x+halfX,y+halfY+37];
          if (!available(box)) continue;
          const closeness=known.length ? known.reduce((sum,other)=>sum+Math.hypot(x-other.x,y-other.y),0)/known.length : 0;
          const score=.52*Math.hypot(x-centerX,y-centerY)+.43*closeness+135*mix(k+index*19,5);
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

