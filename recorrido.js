(() => {
  const timing = {
    activate: 440,
    photo: [1050, 1750], history: [1350, 2250], document: [1750, 2850],
    cameraMin: 620, cameraMax: 1250, cameraBase: 620, cameraDistanceFactor: .29,
    overview: 1350, fullNetwork: 3200, idle: 25000, stopsBeforeOverview: 3
  };
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const year = node => Number(node.date?.match(/\d{4}/)?.[0] || 0);
  const eventLike = node => /evento|hecho|exposici[oó]n|inauguraci[oó]n|reapertura|muestra|encuentro|experiencia/i.test([node.type,node.moment,node.description].join(' '));
  const words = text => text?.trim().split(/\s+/).filter(Boolean).length || 0;
  const categoryIds = edge => edge?.categoryIds?.length ? edge.categoryIds : (edge?.categoryId ? [edge.categoryId] : []);

  function readingTime(node, relation) {
    const count = words(node.description) + words(relation?.note);
    const document = node.pages.length || /documento|carta/i.test(node.type);
    const limits = document ? timing.document : (count > 15 || /evento|momento|hecho/i.test(node.type) ? timing.history : timing.photo);
    return clamp(limits[0] + count * 70 + Math.max(0, node.pages.length - 1) * 750, ...limits);
  }

  function createPlanner(map, available=()=>true, routeIds=[]) {
    const visited = new Set(), memory = new Map(), categories = new Map(), recentTypes=[];
    let cycle = 0, routeCursor = 0;
    function routeTarget() {
      if(!routeIds.length)return null;
      const minimum=Math.min(...routeIds.map(id=>categories.get(id)||0));
      for(let offset=0;offset<routeIds.length;offset++){
        const index=(routeCursor+offset)%routeIds.length;
        if((categories.get(routeIds[index])||0)===minimum)return routeIds[index];
      }
      return routeIds[0];
    }
    function categoryFor(edge,target=routeTarget()) {
      const ids=categoryIds(edge);
      if(target&&ids.includes(target))return target;
      return ids.slice().sort((a,b)=>(categories.get(a)||0)-(categories.get(b)||0)
        ||routeIds.indexOf(a)-routeIds.indexOf(b))[0]||null;
    }
    function routeEdgeScore(edge,target) {
      const ids=categoryIds(edge);
      const mean=ids.length?ids.reduce((sum,id)=>sum+(categories.get(id)||0),0)/ids.length:0;
      return mean-(target&&ids.includes(target)?4.2:0)-(ids.length>1 ? .9 : 0);
    }
    function reset() {
      visited.clear();
      categories.clear();
      recentTypes.length=0;
      cycle++;
      routeCursor=routeIds.length?cycle%routeIds.length:0;
      for (const [id, weight] of memory) {
        if (weight >= .5) memory.set(id, weight * .55);
        else memory.delete(id);
      }
    }
    function visit(id, link) {
      visited.add(id);
      const visitedNode=map.nodes.get(id);
      if(visitedNode){recentTypes.push({type:visitedNode.type,event:eventLike(visitedNode)});if(recentTypes.length>4)recentTypes.shift();}
      memory.set(id, (memory.get(id) || 0) + 1);
      for(const id of categoryIds(link)){
        categories.set(id,(categories.get(id)||0)+1);
        const index=routeIds.indexOf(id);
        if(index>=0)routeCursor=(index+1)%routeIds.length;
      }
    }
    function next(node) {
      const date = year(node);
      const target=routeTarget();
      let choice;
      for (const id of node.neighbors) {
        if (visited.has(id)||!available(id)) continue;
        const other = map.nodes.get(id);
        const nextDate = year(other);
        const delta = date && nextDate ? nextDate - date : null;
        for (const edge of map.bundles.get(map.pair(node.id,id))) {
          const ids=categoryIds(edge);
          const counts=ids.map(category=>(categories.get(category)||0));
          const history = edge.kind === 'documental';
          const temporal = delta === null ? 1.1 : Math.min(35,Math.abs(delta)) * .045 + (delta < 0 ? .75 : 0);
          const categoryPressure=counts.length?counts.reduce((sum,count)=>sum+count,0)/counts.length*.42:0;
          const uncovered=counts.filter(count=>count===(Math.min(...routeIds.map(route=>(categories.get(route)||0)))||0)).length;
          const routeBonus=target&&ids.includes(target)?-3.2:0;
          const crossingBonus=ids.length>1&&((target&&ids.includes(target))||uncovered>0)?-.85:0;
          const cross = other.zone !== node.zone && (history || edge.kind === 'proyecto') ? -.44 : 0;
          const lastTypes=recentTypes.slice(-2);
          const repeatedType=lastTypes.length===2&&lastTypes.every(item=>item.type===other.type)?1.15:0;
          const familiarType=recentTypes.some(item=>item.type===other.type) ? .16 : 0;
          const eventBonus=eventLike(other)&&!recentTypes.slice(-3).some(item=>item.event)?-.95:0;
          const score = (memory.get(id) || 0)*2.6 + temporal + categoryPressure + cross
            + routeBonus + crossingBonus - Math.min(uncovered,2)*.85
            + repeatedType + familiarType + eventBonus + (history ? -.5 : 0) + (edge.note ? 0 : 2) + (other.photo ? 0 : .18);
          if (!choice || score < choice.score) choice = {id, edge, score, categoryId:categoryFor(edge,target)};
        }
      }
      if(choice)return choice;
      // A short return through known pieces can reveal an unvisited branch.
      const explored=new Set([node.id]);
      let frontier=[{id:node.id,first:null}];
      for(let depth=0;depth<3&&frontier.length;depth++){
        const following=[];
        for(const step of frontier){
          for(const id of map.nodes.get(step.id).neighbors){
            if(explored.has(id)||!available(id))continue;
            explored.add(id);
            const first=step.first||id;
            if(!visited.has(id)){
              const edges=map.bundles.get(map.pair(node.id,first));
              const edge=edges.slice().sort((a,b)=>routeEdgeScore(a,target)-routeEdgeScore(b,target))[0];
              return {id:first,edge,categoryId:categoryFor(edge,target)};
            }
            following.push({id,first});
          }
        }
        frontier=following;
      }
    }
    function seed(previous) {
      const zones=['museo','ditella','puente','proyecto'];
      const preferred=zones[cycle%zones.length];
      const target=routeTarget();
      const reaches=(node,category)=>[...node.neighbors].some(id=>map.bundles.get(map.pair(node.id,id))
        ?.some(edge=>categoryIds(edge).includes(category)));
      const weight=node=>(memory.get(node.id)||0)*3 + (node.zone===previous?.zone?1.8:0)
        + (node.zone===preferred?-.6:0) + (node.photo?0:1)
        + (node.neighbors.size?-.6:0) - Math.min(node.neighbors.size,14)*.04
        + ((year(node)+cycle*7)%23)*.009 + (target&&reaches(node,target)?-.8:0)
        + ([...node.neighbors].some(id=>map.bundles.get(map.pair(node.id,id))?.some(edge=>categoryIds(edge).length>1))?-.24:0);
      return [...map.nodes.values()].filter(node=>!visited.has(node.id)&&available(node.id))
        .sort((a,b)=>weight(a)-weight(b)||a.id.localeCompare(b.id))[0]?.id;
    }
    return {visit,next,seed,reset};
  }

  // One cancellable clock keeps pauses exact, during both reading and movement.
  function createClock() {
    let job=null, handle=null, paused=false;
    function clear() {
      if(handle===null)return;
      if(job?.render)cancelAnimationFrame(handle);
      else clearTimeout(handle);
      handle=null;
    }
    function finish(completed,error) {
      clear();
      const current=job;
      job=null;
      if(error)current?.reject(error);
      else current?.resolve(completed);
    }
    function schedule() {
      if (!job || paused) return;
      if (job.render) handle=requestAnimationFrame(tick);
      else handle=setTimeout(()=>finish(true),Math.max(0,job.duration-job.elapsed));
    }
    function tick(now) {
      handle=null;
      const ratio=clamp((job.elapsed+now-job.started)/job.duration,0,1);
      try {
        job.render(ratio);
      } catch(error) {
        finish(false,error);
        return;
      }
      if(ratio===1)finish(true);
      else schedule();
    }
    function run(duration,render) {
      finish(false);
      return new Promise((resolve,reject)=>{
        job={duration:Math.max(1,duration),render,resolve,reject,elapsed:0,started:performance.now()};
        schedule();
      });
    }
    function pause() {
      if(paused)return;
      paused=true;
      if(job)job.elapsed+=performance.now()-job.started;
      clear();
    }
    function resume() {
      if(!paused)return;
      paused=false;
      if(job)job.started=performance.now();
      schedule();
    }
    function cancel() {finish(false);paused=false;}
    return {run,pause,resume,cancel};
  }

  window.recorridoLugarEntre={timing,clamp,readingTime,createPlanner,createClock};
})();
