(() => {
  const map = window.arrangeProjection(window.proyeccion,window.proporciones);
  const {categories, route} = window.relacionesLugarEntre;
  const categoryById = new Map(categories.map(category => [category.id, category]));
  const $ = selector=>document.querySelector(selector);
  const ns='http://www.w3.org/2000/svg';
  const svgEl=(tag,attrs={},text)=>{
    const el=document.createElementNS(ns,tag);
    for(const [key,value] of Object.entries(attrs))el.setAttribute(key,String(value));
    if(text)el.textContent=text;
    return el;
  };
  const html=(tag,text,cls)=>{
    const el=document.createElement(tag);
    if(text)el.textContent=text;
    if(cls)el.className=cls;
    return el;
  };
  const main=$('#surface'), detail=$('#detail'), controls=$('#controls');
  const view=[0,0,map.width,map.height];
  const aspect=map.width/map.height;
  const svg=svgEl('svg',{viewBox:view.join(' '),preserveAspectRatio:'xMidYMid meet',role:'group','aria-label':'Cartografía de Lugar entre'});
  const world=svgEl('g',{class:'world'});
  const wires=svgEl('g',{'aria-hidden':true});
  const thread=svgEl('path',{class:'thread',pathLength:1});
  const threadLayer=svgEl('g',{'aria-hidden':true});
  threadLayer.append(thread);
  const legend=svgEl('g',{class:'labels','aria-hidden':true});
  const pieces=svgEl('g');
  const obstacles=[...map.nodes.values()].map(node=>({
    id:node.id,x:node.x-Math.max(node.w/2,node.photo?0:node.id.length*6.5),y:node.y-node.h/2,
    width:Math.max(node.w,node.photo?0:node.id.length*13),height:node.h
  }));
  const mask=svgEl('mask',{id:'espacio-entre-piezas',maskUnits:'userSpaceOnUse',x:0,y:0,width:map.width,height:map.height});
  mask.append(svgEl('rect',{width:map.width,height:map.height,fill:'white'}));
  wires.setAttribute('mask','url(#espacio-entre-piezas)');
  world.append(wires,threadLayer,legend,pieces);
  svg.append(mask,world);
  main.append(svg);
  const preview=html('output',null,'connection-preview');
  preview.hidden=true;
  main.append(preview);
  const label=(text,x,y,cls)=>legend.append(svgEl('text',{x,y,class:cls},text));
  const rule=(x1,y1,x2,y2)=>legend.append(svgEl('line',{x1,y1,x2,y2,class:'map-rule'}));
  label('LATITUD SUR 2026',78,91,'plate accent');
  label('Lugar entre',69,248,'mast');
  label('Del hormigón al neón',82,302,'subtitle');
  label('Museo de la Solidaridad',1250,176,'institution');
  label('Instituto Torcuato Di Tella',4210,139,'institution');
  label('Encuentro hipotético',2800,287,'institution project-label');
  label('Edificio Defensa de la Raza',2802,333,'plate accent');
  label('Trayectorias entre instituciones',2420,1530,'moment');
  map.labels.forEach(({name,x,y})=>label(name,x,y,'moment'));
  rule(77,1922,5923,1922);
  label('Área: nodos relacionados · Fecha: incidencia',78,1960,'plate');
  label('Líneas: relaciones entre piezas · Continuo: histórica · Puntos: conceptual · Guiones: proyectual',1540,1960,'plate');
  label('Encuentro central: propuesta hipotética',4720,1960,'plate');
  const namedCategories=categories.filter(category=>category.name);
  if(!namedCategories.length)label('Categorías de relación · pendientes de definición',1540,1990,'plate');
  namedCategories.forEach((category,index)=>{
    const x=1540+index*990;
    const sample=svgEl('line',{x1:x,x2:x+65,y1:1983,y2:1983,stroke:category.color||'#a6192e','stroke-width':5});
    if(category.dash)sample.setAttribute('stroke-dasharray',category.dash);
    legend.append(sample);
    label(category.name,x+85,1990,'plate');
  });
  const activeEdges=new Map(), elements=new Map();
  const types={documental:'Vínculo documentado',curatorial:'Lectura del grupo',proyecto:'Vínculo con la propuesta'};
  for(const [key,edges] of map.bundles){
    const [a,b]=[map.nodes.get(edges[0].a),map.nodes.get(edges[0].b)];
    const kind=edges.find(edge=>edge.kind==='documental')?.kind||edges[0].kind;
    const path=route(a,b,obstacles);
    const group=svgEl('g',{class:'relation-bundle'});
    const styles=new Map();
    for(const edge of edges){
      const category=categoryById.get(edge.categoryId);
      if(category?.name)styles.set(category.id,{category,kind:edge.kind});
    }
    if(!styles.size)styles.set('',{kind});
    [...styles.values()].forEach(({category,kind},index)=>{
      const line=svgEl('path',{d:path,class:'edge '+kind,transform:`translate(0 ${index*4})`});
      if(category?.color)line.style.stroke=category.color;
      if(category?.dash)line.style.strokeDasharray=category.dash;
      group.append(line);
    });
    wires.append(group);
    activeEdges.set(key,group);
  }
  const letterCode=id=>/^E(5[6-9]|6[0-9]|7[0-7])$/.test(id)?'C'+String(Number(id.slice(1))-56).padStart(2,'0'):id;
  const year=node=>node.zone==='proyecto'?'Propuesta':node.date?.match(/\d{4}/)?.[0]||'';
  let inspected=null, touchSelection=null;
  for(const node of map.nodes.values()){
    const group=svgEl('g',{class:'node'+(node.photo?'':' missing'),transform:`translate(${node.x} ${node.y})`,tabindex:0,role:'button','aria-label':node.name+' · '+node.neighbors.size+' conexiones'});
    const box={x:-node.w/2,y:-node.h/2,width:node.w,height:node.h};
    group.append(svgEl('rect',{...box,class:'hit-area'}));
    if(node.photo)group.append(svgEl('image',{...box,href:node.photo,preserveAspectRatio:'xMidYMid meet','aria-hidden':'true'}));
    else group.append(svgEl('text',{x:0,y:5,class:'code'},letterCode(node.id)));
    if(node.photo)group.append(svgEl('text',{x:-node.w/2,y:node.h/2+25,class:'year'},[letterCode(node.id),year(node)].filter(Boolean).join(' · ')));
    group.append(svgEl('title',{},node.name));
    group.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch')inspect(node.id);});
    group.addEventListener('pointerleave',event=>{if(event.pointerType!=='touch'&&inspected===node.id)inspect(null);});
    group.addEventListener('focus',()=>{if(!touchSelection)inspect(node.id);});
    group.addEventListener('blur',()=>{if(inspected===node.id&&!touchSelection)inspect(null);});
    group.addEventListener('click',event=>{
      if(dragMoved)return;
      if(event.pointerType==='touch'&&touchSelection!==node.id&&(state==='overview'||state==='free')){
        touchSelection=node.id;
        inspect(node.id);
        return;
      }
      touchSelection=null;
      inspect(null);
      if(state==='free')focusFree(node.id);
      else begin(node.id);
    });
    group.addEventListener('keydown',event=>{
      if(event.key!=='Enter'&&event.key!==' ')return;
      event.preventDefault();
      inspect(null);
      if(state==='free')focusFree(node.id);
      else begin(node.id);
    });
    pieces.append(group);
    elements.set(node.id,group);
  }
  for(const box of obstacles){
    const node=map.nodes.get(box.id);
    const {x,y,width,height}=box;
    mask.append(svgEl('rect',{x,y,width,height,fill:'black'}));
    if(node.photo)mask.append(svgEl('rect',{x,y:y+height+5,width,height:26,fill:'black'}));
  }
  for(const text of legend.querySelectorAll('text')){
    const {x,y,width,height}=text.getBBox();
    mask.append(svgEl('rect',{x:x-3,y,width:width+6,height,fill:'black'}));
  }
  function inspect(id){
    inspected=id;
    const node=map.nodes.get(id);
    const peers=node?.neighbors;
    world.classList.toggle('inspecting',Boolean(node));
    for(const [key,element] of elements){
      element.classList.toggle('inspected',key===id);
      element.classList.toggle('related',Boolean(peers?.has(key)));
    }
    const names=new Set();
    for(const [key,element] of activeEdges){
      const related=Boolean(node&&key.split('|').includes(id));
      element.classList.toggle('related',related);
      if(related)for(const edge of map.bundles.get(key)){
        const name=categoryById.get(edge.categoryId)?.name;
        if(name)names.add(name);
      }
    }
    preview.hidden=!node;
    preview.textContent=node?[node.name,node.neighbors.size+(node.neighbors.size===1?' conexión':' conexiones'),...names].join(' · '):'';
  }
  const timing={travel:2300,image:6500,letterMin:15000,letterMax:30000,context:9000};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let state='overview', installation=false, selected=null, generation=0, animation=0, idleTimer=0, controlsTimer=0;
  let cycle=0, visited=new Set(), visits=new Map(), moving=[...view], drag=null, dragMoved=false;
  const sleepers=new Map();
  function wait(ms,token){
    return new Promise(resolve=>{
      if(token!==generation)return resolve(false);
      const timer=setTimeout(()=>{sleepers.delete(timer);resolve(token===generation);},ms);
      sleepers.set(timer,resolve);
    });
  }
  function interrupt(){
    generation++;
    clearTimeout(idleTimer);
    for(const [timer,resolve] of sleepers){clearTimeout(timer);resolve(false);}
    sleepers.clear();
    cancelAnimationFrame(animation);
    animation=0;
    return generation;
  }
  function setView(values){
    moving=values;
    svg.setAttribute('viewBox',values.join(' '));
  }
  function camera(target,token,duration=timing.travel){
    if(reduced.matches){setView(target);return wait(0,token);}
    return new Promise(resolve=>{
      const from=[...moving], started=performance.now();
      const check = setTimeout(()=>{sleepers.delete(check);resolve(token===generation);},duration+110);
      sleepers.set(check,resolve);
      function step(now){
        if(token!==generation)return;
        const progress=Math.min((now-started)/duration,1);
        const ease=progress*progress*(3-2*progress);
        const frame=from.map((value,index)=>value+(target[index]-value)*ease);
        if(from[2]<view[2]*.7&&target[2]<view[2]*.7){
          const distance=Math.hypot(target[0]-from[0],target[1]-from[1]);
          const pullback=Math.min(150,distance*.19)*Math.sin(Math.PI*ease);
          frame[0]-=pullback/2;
          frame[1]-=pullback/(2*aspect);
          frame[2]+=pullback;
          frame[3]+=pullback/aspect;
        }
        setView(frame);
        if(progress<1)animation=requestAnimationFrame(step);
        else {clearTimeout(check);sleepers.delete(check);resolve(true);}
      }
      animation=requestAnimationFrame(step);
    });
  }
  function targetFrame(node){
    const narrow=innerWidth<700;
    const width=Math.max(710,node.w/(narrow ? .49 : .34),node.h/(narrow ? .41 : .44)*aspect);
    const height=width/aspect;
    return [node.x-width*(narrow ? .5 : .34),node.y-height*(narrow ? .31 : .49),width,height];
  }
  function setState(next){
    state=next;
    $('#mode').textContent={overview:'Vista general',auto:'Recorrido automático',paused:'Recorrido pausado',free:'Exploración libre'}[next];
    $('#pause').textContent=next==='paused'?'Reanudar':'Pausar';
    $('#pause').disabled=next==='overview'||next==='free';
    $('#explore').setAttribute('aria-pressed',String(next==='free'));
  }
  function showControls(){
    controls.classList.remove('idle');
    clearTimeout(controlsTimer);
    controlsTimer=setTimeout(()=>controls.classList.add('idle'),4600);
  }
  function mark(id,edgeKey){
    world.classList.toggle('focused',Boolean(id));
    const near=map.nodes.get(id)?.neighbors;
    for(const [key,el] of elements){
      el.classList.toggle('active',key===id);
      el.classList.toggle('adjacent',Boolean(near?.has(key)));
    }
    for(const [key,el] of activeEdges){
      el.classList.toggle('near',Boolean(id&&key.split('|').includes(id)));
    }
    if(!edgeKey){
      thread.removeAttribute('d');
      delete thread.dataset.edge;
      return;
    }
    if(thread.dataset.edge===edgeKey)return;
    const a=map.nodes.get(id);
    const other=edgeKey.split('|').find(key=>key!==id);
    const b=map.nodes.get(other);
    const dx=b.x-a.x,dy=b.y-a.y;
    const length=Math.hypot(dx,dy)||1;
    const bend=Math.min(62,length*.24);
    const x=-dy/length*bend,y=dx/length*bend;
    thread.setAttribute('d',`M ${a.x} ${a.y} C ${a.x+dx*.23+x} ${a.y+dy*.23+y} ${b.x-dx*.23-x} ${b.y-dy*.23-y} ${b.x} ${b.y}`);
    const edges=map.bundles.get(edgeKey);
    const colors={territorios:'#26844b',politica:'#ac571a',mediaciones:'#9c2434',artistas:'#967000'};
    thread.style.stroke=edges.find(edge=>edge.color)?.color||colors[edges[0].category]||'var(--red)';
    thread.dataset.edge=edgeKey;
    for(const running of thread.getAnimations())running.cancel();
    if(!reduced.matches)thread.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:1250,easing:'ease-out'});
  }
  function external(label,url){
    if(!/^https?:\/\//i.test(url||''))return null;
    const link=html('a',label);
    link.href=url;link.target='_blank';link.rel='noopener';
    return link;
  }
  function button(label,action){
    const el=html('button',label);
    el.type='button';el.addEventListener('click',action);
    return el;
  }
  function disclosure(label,...items){
    const el=html('details');
    el.append(html('summary',label),...items.filter(Boolean));
    return el;
  }
  function showDetail(node,nextId){
    detail.replaceChildren(
      html('p',node.zone==='proyecto'?'Propuesta del grupo · Encuentro hipotético':node.moment,'eyebrow'),
      html('h1',node.name),
      html('p',[letterCode(node.id),node.date,node.neighbors.size+' conexiones'].filter(Boolean).join(' · '),'muted')
    );
    if(node.description)detail.append(html('p',node.description));
    if(!node.photo)detail.append(html('p','Imagen pendiente en el catálogo.','muted'));
    if(!node.neighbors.size)detail.append(html('p','Vínculos pendientes de investigación.','muted'));
    if(node.credits?.label)detail.append(html('p',node.credits.label,'muted'));
    if(nextId){
      const next=map.nodes.get(nextId);
      const edges=map.bundles.get(map.pair(node.id,nextId))||[];
      const notes=[...new Set(edges.map(edge=>edge.note))];
      const cue=html('div',null,'relation');
      cue.append(html('p',(edges.length?'Siguiente vínculo · ':'Cambio de agrupación · ')+next.name,'eyebrow'));
      if(notes.length)cue.append(html('p',notes[0],'muted'));
      detail.append(cue);
    }
    if(node.neighbors.size){
      const list=html('ul',null,'detail-list');
      for(const id of node.neighbors){
        const item=html('li');
        const edges=map.bundles.get(map.pair(node.id,id));
        item.append(button(map.nodes.get(id).name,()=>state==='free'?focusFree(id):begin(id)));
        for(const edge of edges){
          const category=categoryById.get(edge.categoryId);
          const entry=html('p',[types[edge.kind],category?.name||edge.label,edge.note].filter(Boolean).join(' · '),'muted');
          const source=external('Fuente del vínculo',edge.source);
          if(source)entry.append(document.createTextNode(' '),source);
          item.append(entry);
        }
        list.append(item);
      }
      detail.append(disclosure('Ver conexiones',list));
    }
    if(node.records.length>1)detail.append(disclosure('Registros temporales',...node.records.map(record=>{
      const entry=html('p',[record.date,record.state,record.description].filter(Boolean).join(' · '),'muted');
      const source=external('Fuente',record.source);
      if(source){entry.append(document.createTextNode(' '),source);}
      if(record.image){
        const image=html('a','Imagen del registro');image.href=record.image;image.target='_blank';image.rel='noopener';
        entry.append(document.createTextNode(' '),image);
      }
      return entry;
    })));
    if(node.pages.length){
      const pages=html('div',null,'pages');
      const pageList=disclosure('Leer carta completa · '+node.pages.length+' '+(node.pages.length===1?'hoja':'hojas'),pages);
      pageList.addEventListener('toggle',()=>{
        if(!pageList.open||pages.children.length)return;
        if(state==='auto')pause();
        node.pages.forEach((src,index)=>{
          const img=html('img');
          img.src=src;img.alt='Hoja '+(index+1)+' de '+node.pages.length;img.loading='lazy';
          const link=html('a','Abrir hoja '+(index+1)+' a tamaño completo');link.href=src;link.target='_blank';link.rel='noopener';
          pages.append(img,link);
        });
      });
      detail.append(pageList);
    }
    const sources=[external('Fuente documental',node.source),external('Registro complementario',node.alternateSource),external('Fuente de la imagen',node.credits?.url)].filter(Boolean);
    if(sources.length)detail.append(disclosure('Fuentes',...sources.map(link=>{const p=html('p');p.append(link);return p;})));
    if(state==='free') {
      const actions=html('div',null,'detail-actions');
      actions.append(button('Iniciar recorrido desde aquí',()=>begin(node.id)));
      detail.append(actions);
    }
    detail.hidden=false;
    detail.scrollTop=0;
  }
  function entryYear(node){return Number(node.date?.match(/\d{4}/)?.[0]||0);}
  function neighborAfter(node){
    const time=entryYear(node);
    return [...node.neighbors].filter(id=>!visited.has(id)).sort((a,b)=>score(a)-score(b)||a.localeCompare(b))[0];
    function score(id){
      const other=map.nodes.get(id);
      const edges=map.bundles.get(map.pair(node.id,id));
      const nextYear=entryYear(other);
      const temporal=time&&nextYear?Math.min(Math.abs(nextYear-time),40)*.07+(nextYear<time ? .7 : 0):1;
      return (visits.get(id)||0)*4+temporal+(edges.some(edge=>edge.kind==='documental')?0:.8)+(other.moment===node.moment?0:.45);
    }
  }
  function startAfter(node){
    return [...map.nodes.values()].filter(candidate=>!visited.has(candidate.id)).sort((a,b)=>
      (visits.get(a.id)||0)-(visits.get(b.id)||0)||
      (a.zone===node?.zone?1:0)-(b.zone===node?.zone?1:0)||
      Number(Boolean(b.photo))-Number(Boolean(a.photo))||b.neighbors.size-a.neighbors.size||a.id.localeCompare(b.id))[0]?.id;
  }
  function readTime(node){
    if(node.pages.length)return Math.min(timing.letterMax,timing.letterMin+(node.pages.length-1)*3900);
    const length=node.description?.trim().split(/\s+/).length||0;
    return length?Math.max(8000,Math.min(12000,5600+length*220)):timing.image;
  }
  function begin(id,reset=true){
    const token=interrupt();
    if(reset)visited=new Set();
    setState('auto');
    showControls();
    loop(id,token);
  }
  async function loop(id,token){
    let previous=null;
    while(token===generation){
      const node=map.nodes.get(id);
      selected=id;
      const connection=previous?map.pair(previous,id):null;
      mark(id,connection);
      if(!await camera(targetFrame(node),token))return;
      visited.add(id);
      visits.set(id,(visits.get(id)||0)+1);
      let next=neighborAfter(node);
      const jump=next||startAfter(node);
      showDetail(node,jump);
      if(!await wait(readTime(node),token))return;
      detail.hidden=true;
      if(next){
        mark(id,map.pair(id,next));
        if(!await wait(600,token))return;
        previous=id;id=next;
        continue;
      }
      mark(null);
      if(!await camera(view,token))return;
      if(!await wait(jump?2500:timing.context,token))return;
      if(!jump){
        visited=new Set();
        cycle++;
        const seeds=[...map.nodes.values()].filter(candidate=>candidate.photo&&candidate.neighbors.size);
        id=seeds[(cycle*13)%seeds.length].id;
      }else id=jump;
      previous=null;
    }
  }
  function stop(){
    const token=interrupt();
    selected=null;
    touchSelection=null;
    inspect(null);
    mark(null);
    detail.hidden=true;
    setState('overview');
    showControls();
    camera(view,token);
  }
  function pause(){interrupt();setState('paused');showControls();}
  async function focusFree(id){
    const token=interrupt();
    selected=id;
    detail.hidden=true;
    setState('free');
    mark(id);
    if(await camera(targetFrame(map.nodes.get(id)),token,1200))showDetail(map.nodes.get(id));
  }
  function scheduleInstallation(){
    clearTimeout(idleTimer);
    if(installation&&state==='overview')idleTimer=setTimeout(()=>begin('E56'),timing.context);
  }
  async function toggleFullscreen(){
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{}
  }
  $('#overview').onclick=stop;
  $('#pause').onclick=()=>state==='paused'&&selected?begin(selected,false):pause();
  $('#explore').onclick=()=>{
    interrupt();
    setState('free');
    if(selected)showDetail(map.nodes.get(selected));
    showControls();
  };
  $('#install').onclick=()=>{
    installation=!installation;
    $('#install').setAttribute('aria-pressed',String(installation));
    if(installation&&!document.fullscreenElement)toggleFullscreen();
    if(installation&&state==='overview')scheduleInstallation();
    if(!installation)stop();
  };
  $('#fullscreen').onclick=toggleFullscreen;
  document.addEventListener('fullscreenchange',()=>$('#fullscreen').setAttribute('aria-pressed',String(Boolean(document.fullscreenElement))));
  document.addEventListener('pointermove',showControls,{passive:true});
  document.addEventListener('keydown',event=>{
    showControls();
    if(event.key==='Escape')stop();
  });
  function scaleFor(values){return Math.min(svg.clientWidth/values[2],svg.clientHeight/values[3]);}
  svg.addEventListener('wheel',event=>{
    if(state!=='free')return;
    event.preventDefault();
    const bounds=svg.getBoundingClientRect();
    const [x,y,w,h]=moving,scale=scaleFor(moving);
    const cx=(event.clientX-bounds.left-(bounds.width-w*scale)/2)/scale;
    const cy=(event.clientY-bounds.top-(bounds.height-h*scale)/2)/scale;
    const next=Math.max(175,Math.min(map.width*1.35,w*Math.exp(event.deltaY*.001)));
    const factor=next/w;
    interrupt();setView([x+cx*(1-factor),y+cy*(1-factor),next,h*factor]);
  },{passive:false});
  svg.addEventListener('pointerdown',event=>{
    dragMoved=false;
    if(touchSelection&&!event.target.closest('.node')){
      touchSelection=null;
      inspect(null);
    }
    if(state==='free')drag={x:event.clientX,y:event.clientY,view:[...moving]};
  });
  svg.addEventListener('pointermove',event=>{
    if(!drag)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(Math.hypot(dx,dy)<5&&!dragMoved)return;
    dragMoved=true;
    if(!svg.hasPointerCapture(event.pointerId))svg.setPointerCapture(event.pointerId);
    const scale=scaleFor(drag.view);
    const [x,y,w,h]=drag.view;
    interrupt();setView([x-dx/scale,y-dy/scale,w,h]);
  });
  svg.addEventListener('pointerup',()=>drag=null);
  svg.addEventListener('pointercancel',()=>drag=null);
  setState('overview');
  showControls();
  if(new URLSearchParams(location.search).get('instalacion')==='1'){
    installation=true;
    $('#install').setAttribute('aria-pressed','true');
    scheduleInstallation();
  }
})();
