(() => {
  const timing = {
    activate: 1100, travelMin: 1300, travelMax: 2300,
    photo: [5500, 8500], history: [7500, 11000], document: [10000, 16000],
    overview: 10000, idle: 25000, fade: 320, stopsBeforeOverview: 10
  };
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const year = node => Number(node.date?.match(/\d{4}/)?.[0] || 0);
  const words = text => text?.trim().split(/\s+/).filter(Boolean).length || 0;
  const categoryIds = edge => edge?.categoryIds?.length ? edge.categoryIds : (edge?.categoryId ? [edge.categoryId] : []);

  function readingTime(node, relation) {
    const count = words(node.description) + words(relation?.note);
    const document = node.pages.length || /documento|carta/i.test(node.type);
    const limits = document ? timing.document : (count > 15 || /evento|momento|hecho/i.test(node.type) ? timing.history : timing.photo);
    return clamp(limits[0] + count * 210 + Math.max(0, node.pages.length - 1) * 3300, ...limits);
  }

  function createPlanner(map, available=()=>true) {
    const visited = new Set(), memory = new Map(), categories = new Map();
    let cycle = 0;
    function reset() {
      visited.clear();
      categories.clear();
      cycle++;
      for (const [id, weight] of memory) {
        if (weight >= .5) memory.set(id, weight * .55);
        else memory.delete(id);
      }
    }
    function visit(id, link) {
      visited.add(id);
      memory.set(id, (memory.get(id) || 0) + 1);
      for(const id of categoryIds(link))categories.set(id,(categories.get(id)||0)+1);
    }
    function next(node) {
      const date = year(node);
      let choice;
      for (const id of node.neighbors) {
        if (visited.has(id)||!available(id)) continue;
        const other = map.nodes.get(id);
        const nextDate = year(other);
        const delta = date && nextDate ? nextDate - date : null;
        for (const edge of map.bundles.get(map.pair(node.id,id))) {
          const history = edge.kind === 'documental';
          const temporal = delta === null ? 1.1 : Math.min(35,Math.abs(delta)) * .045 + (delta < 0 ? .75 : 0);
          const category = categoryIds(edge).reduce((sum,id)=>sum+(categories.get(id)||0),0)*.35;
          const cross = other.zone !== node.zone && (history || edge.kind === 'proyecto') ? -.44 : 0;
          const score = (memory.get(id) || 0)*2.6 + temporal + category + cross
            + (history ? -.5 : 0) + (edge.note ? 0 : 2) + (other.photo ? 0 : .18);
          if (!choice || score < choice.score) choice = {id, edge, score};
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
              const edge=edges.find(link=>link.kind==='documental'&&link.note)||edges[0];
              return {id:first,edge};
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
      const weight=node=>(memory.get(node.id)||0)*3 + (node.zone===previous?.zone?1.8:0)
        + (node.zone===preferred?-.6:0) + (node.photo?0:1)
        + (node.neighbors.size?-.6:0) - Math.min(node.neighbors.size,14)*.04
        + ((year(node)+cycle*7)%23)*.009;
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
