(() => {
  const width = 6000;
  const height = 2000;
  // Los momentos guían la composición, pero no crean columnas ni separan
  // las dos instituciones: los nodos vecinos pueden ocupar todo el campo.
  const zones = {
    museo:[1720,1080], ditella:[4290,1040],
    proyecto:[3020,940], puente:[3020,1450]
  };
  const moments = {
    'Gestación de la utopía solidaria':[1120,720],
    'Articulación de las redes de solidaridad':[2340,1060],
    'Materialización de la solidaridad':[1100,1290],
    'Interrupción de la utopía':[1650,1540],
    'Resistencia y continuidad':[830,1660],
    'Gestación de la experimentación':[4780,640],
    'Experimentación sensorial':[4960,1080],
    'Ruptura y transformación':[4310,1450],
    'Reactivación de la memoria':[5200,1620],
    'Encuentro de ambas utopías':[3160,1080]
  };
  const labels = [
    {name:'Gestación de la utopía solidaria',x:480,y:510},
    {name:'Articulación de las redes de solidaridad',x:2100,y:430},
    {name:'Materialización de la solidaridad',x:410,y:1450},
    {name:'Interrupción de la utopía',x:1270,y:1740},
    {name:'Resistencia y continuidad',x:250,y:1840},
    {name:'Gestación de la experimentación',x:4550,y:455},
    {name:'Experimentación sensorial',x:4770,y:1360},
    {name:'Ruptura y transformación',x:4060,y:1710},
    {name:'Reactivación de la memoria',x:5110,y:1820},
    {name:'Encuentro de ambas utopías',x:2860,y:390}
  ];
  const typography = [[65,35,1330,260],[2110,35,3910,300],[4480,35,5890,300]];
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
    const minimum = Math.min(...counts), maximum = Math.max(...counts);
    const occupied=typography.concat(labels.map(label=>[
      label.x-12,label.y-36,label.x+label.name.length*17,label.y+14
    ]));
    const order=[...byId.values()].sort((a,b)=>
      b.neighbors.size-a.neighbors.size||a.id.localeCompare(b.id));
    function available(box) {
      return !occupied.some(other=>
        box[0]<other[2]&&box[2]>other[0]&&box[1]<other[3]&&box[3]>other[1]);
    }
    order.forEach((node,index)=>{
      const centrality=(node.neighbors.size-minimum)/(maximum-minimum||1);
      // Unos pocos documentos dominan; las demás piezas conservan lectura.
      node.area=node.photo?20500+172000*Math.pow(centrality,.9):3900;
      const ratio=ratios[node.photo]||1.3;
      node.w=Math.sqrt(node.area*ratio);
      node.h=node.area/node.w;
      const seed=[...node.id].reduce((value,char)=>value*31+char.charCodeAt(0),17);
      node.angle=((seed%19)-9)*.34;
      const zone=zones[node.zone]||zones.museo;
      const moment=moments[node.moment]||zone;
      const local={x:moment[0]*.64+zone[0]*.36,y:moment[1]*.64+zone[1]*.36};
      const anchor={x:local.x*.72+width*.28,y:local.y*.78+height*.22};
      const organic={x:420+mix(seed,2)*(width-840),y:470+mix(seed,3)*(height-740)};
      const halfX=node.w/2+15,halfY=node.h/2+25;
      const known=[...node.neighbors].map(id=>byId.get(id)).filter(other=>other.x!==undefined);
      let best;
      for(let k=1;k<=1750;k++){
        const n=k+index*89;
        const x=170+mix(n,2)*(width-340);
        const y=365+mix(n,3)*(height-590);
        const box=[x-halfX,y-halfY-5,x+halfX,y+halfY+42];
        const boxArea=(box[2]-box[0])*(box[3]-box[1]);
        let overlap=0;
        for(const other of occupied){
          const w=Math.max(0,Math.min(box[2],other[2])-Math.max(box[0],other[0]));
          const h=Math.max(0,Math.min(box[3],other[3])-Math.max(box[1],other[1]));
          overlap+=w*h;
        }
        const anchorDistance=Math.hypot(x-anchor.x,(y-anchor.y)*1.18);
        const linkedDistance=known.length
          ?known.reduce((sum,other)=>sum+Math.hypot(x-other.x,(y-other.y)*1.18),0)/known.length
          :anchorDistance;
        const organicDistance=Math.hypot(x-organic.x,(y-organic.y)*1.18);
        const irregularity=170*mix(n+index*13,5);
        const collisionPenalty=overlap?350+1500*overlap/boxArea:0;
        const score=.12*anchorDistance+.38*linkedDistance+.50*organicDistance+irregularity+collisionPenalty;
        if(!best||score<best.score)best={x,y,box,score};
      }
      if(best){Object.assign(node,{x:best.x,y:best.y});occupied.push(best.box);}
      else throw Error('Sin espacio para '+node.id);
    });
    return {width,height,labels,nodes:byId,bundles,pair};
  }
  window.arrangeProjection=arrange;
})();
