(() => {
  const map = window.arrangeProjection(window.proyeccion,window.proporciones);
  const imageReview=new Map([
    ['E28',{title:'Ambientes',note:'El archivo asociado requiere confirmar su correspondencia con los ambientes de La Menesunda.'}],
    ['E31',{title:'Experiencias 1968',note:'El montaje original incluye La familia obrera, visible en E34. Las demás imágenes del montaje se conservan juntas para su consulta.'}],
    ['E33',{title:'Oscar Bony',note:'La familia obrera se muestra en E34, cuya fotografía tiene crédito de colección.'}]
  ]);
  const {categories, route} = window.relacionesLugarEntre;
  const categoryById = new Map(categories.map(category => [category.id, category]));
  const categoryIds = edge => edge?.categoryIds?.length ? edge.categoryIds : (edge?.categoryId ? [edge.categoryId] : []);
  const categoryNames = edge => categoryIds(edge).map(id=>categoryById.get(id)?.name).filter(Boolean);
  const failedImages=new Set();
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
  const routeList=$('#route-list');
  for(const category of categories){
    const card=html('article',null,'route-card');
    card.style.setProperty('--route-color',category.color);
    card.append(html('h2',category.name),html('p',category.definition));
    routeList.append(card);
  }
  const main=$('#surface'), detail=$('#detail'), controls=$('#controls');
  const view=[0,0,map.width,map.height];
  const aspect=map.width/map.height;
  const svg=svgEl('svg',{viewBox:view.join(' '),preserveAspectRatio:'xMidYMid meet',role:'group','aria-label':'Cartografía de Lugar entre'});
  const defs=svgEl('defs');
  function duotone(id,dark,light){
    const filter=svgEl('filter',{id,'color-interpolation-filters':'sRGB'});
    filter.append(svgEl('feColorMatrix',{type:'saturate',values:0,result:'gray'}));
    const transfer=svgEl('feComponentTransfer',{in:'gray'});
    ['R','G','B'].forEach((channel,index)=>transfer.append(
      svgEl('feFunc'+channel,{type:'table',tableValues:dark[index]+' '+light[index]})
    ));
    filter.append(transfer);
    defs.append(filter);
  }
  duotone('azul-archivo',['0.005','0.035','0.12'],['0.74','0.84','0.97']);
  duotone('azul-documento',['0.13','0.19','0.30'],['0.93','0.96','0.99']);
  duotone('azul-objeto',['0.04','0.11','0.24'],['0.82','0.88','0.96']);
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
  threadLayer.setAttribute('mask','url(#espacio-entre-piezas)');
  world.append(wires,threadLayer,legend,pieces);
  svg.append(defs,mask,world);
  main.append(svg);
  const preview=html('output',null,'connection-preview');
  preview.hidden=true;
  main.append(preview);
  const label=(text,x,y,cls)=>legend.append(svgEl('text',{x,y,class:cls},text));
  const rule=(x1,y1,x2,y2,cls='map-rule')=>legend.append(svgEl('line',{x1,y1,x2,y2,class:cls}));
  label('LATITUD SUR 2026  /  ARCHIVO EN TRÁNSITO',78,71,'plate accent');
  label('Lugar',69,188,'mast');
  label('entre',400,188,'mast mast-between');
  rule(360,160,389,160,'mast-gap');
  label('Del hormigón al neón',78,230,'subtitle');
  label('HAZ CLIC EN UNA PIEZA · EL RECORRIDO SIGUE SUS VÍNCULOS',78,282,'plate accent');
  label('MÁS GRANDE = MÁS CONEXIONES',78,316,'plate accent');
  label('Museo de la Solidaridad',1510,188,'institution');
  label('Instituto Torcuato Di Tella',4180,188,'institution');
  const incidence=node=>node.zone==='proyecto'?null:node.date?.match(/\b\d{4}\b/)?.[0]||null;
  for(const [zone,x,y] of [['museo',1510,230],['ditella',4180,230]]){
    const years=[...map.nodes.values()].filter(node=>node.zone===zone).map(incidence).filter(Boolean).sort();
    if(years.length)label('INCIDENCIAS  '+years[0]+'–'+years.at(-1),x,y,'period');
  }
  label('Encuentro hipotético',2920,188,'institution project-label');
  label('Edificio Defensa de la Raza',2922,230,'plate accent');
  rule(77,1887,5923,1887);
  categories.forEach((category,index)=>{
    const x=78+index*1950;
    const sample=svgEl('line',{x1:x,x2:x+86,y1:1920,y2:1920,class:'category-sample','data-category':category.id,'stroke-width':3,'stroke-linecap':'round'});
    legend.append(sample);
    label(category.name.toUpperCase(),x+112,1928,'plate category-name');
    label(category.definition,x,1965,'plate category-definition');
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
      for(const id of categoryIds(edge)){
        const category=categoryById.get(id);
        if(category?.name)styles.set(category.id,{category,kind:edge.kind});
      }
    }
    if(!styles.size)styles.set('',{kind,color:'#8c8580'});
    [...styles.values()].forEach(({category,kind,color},index)=>{
      const line=svgEl('path',{d:path,class:'edge '+kind,'data-category':category?.id||'',transform:`translate(0 ${index*7})`});
      if(category?.color)line.style.stroke=category.color;
      else line.style.stroke=color;
      group.append(line);
    });
    wires.append(group);
    activeEdges.set(key,group);
  }
  const letterCode=id=>/^E(5[6-9]|6[0-9]|7[0-7])$/.test(id)?'C'+String(Number(id.slice(1))-56).padStart(2,'0'):id;
  const year=node=>node.zone==='proyecto'?'Propuesta':incidence(node)||'';
  let inspected=null;
  for(const node of [...map.nodes.values()].sort((a,b)=>(a.area||0)-(b.area||0))){
    const review=imageReview.get(node.id);
    const group=svgEl('g',{class:'node'+(node.photo&&!review?'':' missing'),transform:`translate(${node.x} ${node.y}) rotate(${node.angle||0})`,tabindex:0,role:'button','data-node':node.id,'aria-label':node.name+' · '+node.neighbors.size+' conexiones','data-type':node.type});
    const box={x:-node.w/2,y:-node.h/2,width:node.w,height:node.h};
    group.append(svgEl('rect',{...box,class:'hit-area'}));
    if(review){
      group.append(svgEl('text',{x:-node.w/2,y:0,class:'reviewed-name'},review.title));
      group.append(svgEl('text',{x:0,y:28,class:'code-date'},[letterCode(node.id),year(node)].filter(Boolean).join(' · ')));
    }else if(node.photo){
      group.append(svgEl('rect',{x:box.x-6,y:box.y-6,width:box.width+18,height:box.height+18,class:'photo-shadow','aria-hidden':'true'}));
      group.append(svgEl('rect',{x:box.x-9,y:box.y-9,width:box.width+18,height:box.height+18,class:'photo-mat','aria-hidden':'true'}));
      const image=svgEl('image',{...box,href:node.photo,preserveAspectRatio:'xMidYMid meet',class:'archive-image','aria-hidden':'true'});
      image.addEventListener('error',()=>{
        failedImages.add(node.id);
        console.warn('Lugar entre · imagen no disponible',node.id,node.photo);
        image.remove();
        group.classList.add('missing');
        group.append(svgEl('text',{x:0,y:5,class:'code'},letterCode(node.id)));
      });
      group.append(image);
    }
    else{
      group.append(svgEl('text',{x:0,y:5,class:'code'},letterCode(node.id)));
      if(year(node))group.append(svgEl('text',{x:0,y:28,class:'code-date'},year(node)));
    }
    if(node.photo)group.append(svgEl('text',{x:-node.w/2,y:node.h/2+25,class:'year'},[letterCode(node.id),year(node)].filter(Boolean).join(' · ')));
    group.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch'&&state!=='auto')inspect(node.id);});
    group.addEventListener('pointerleave',event=>{if(event.pointerType!=='touch'&&inspected===node.id)inspect(null);});
    group.addEventListener('focus',()=>{inspect(node.id);});
    group.addEventListener('blur',()=>{if(inspected===node.id)inspect(null);});
    group.addEventListener('click',()=>{
      if(dragMoved)return;
      inspect(null);
      if(state==='free')void focusFree(node.id); else begin(node.id);
    });
    group.addEventListener('keydown',event=>{
      if(event.key!=='Enter'&&event.key!==' ')return;
      event.preventDefault();
      inspect(null);
      if(state==='free')void focusFree(node.id); else begin(node.id);
    });
    pieces.append(group);
    elements.set(node.id,group);
  }
  for(const box of obstacles){
    const node=map.nodes.get(box.id);
    const {x,y,width,height}=box;
    mask.append(svgEl('rect',{x,y,width,height,fill:'black'}));
    for(const text of elements.get(node.id).querySelectorAll('text')){
      const bounds=text.getBBox();
      mask.append(svgEl('rect',{x:node.x+bounds.x-3,y:node.y+bounds.y-2,width:bounds.width+6,height:bounds.height+4,fill:'black'}));
    }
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
        for(const name of categoryNames(edge))names.add(name);
      }
    }
    preview.hidden=!node;
    preview.textContent=node?[node.name,node.neighbors.size+(node.neighbors.size===1?' conexión':' conexiones'),...names].join(' · '):'';
  }
  const {timing,clamp,readingTime,createPlanner,createClock}=window.recorridoLugarEntre;
  const clock=createClock(), planner=createPlanner(map,id=>!failedImages.has(id),categories.map(category=>category.id));
  const systemReduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
  let motionRequested=false;
  const reduced={get matches(){return systemReduceMotion.matches&&!motionRequested;}};
  let state='overview', installation=false, selected=null, generation=0, idleTimer=0, controlsTimer=0;
  let contextTimer=0;
  let moving=[...view], drag=null, dragMoved=false;
  const contextNote=html('p',null,'context-note');
  contextNote.hidden=true;
  main.append(contextNote);
  function setPhase(next){
    main.dataset.phase=next;
  }
  function wait(ms,token){
    return token===generation ? clock.run(ms) : Promise.resolve(false);
  }
  function interrupt(){
    generation++;
    clearTimeout(idleTimer);
    clearTimeout(contextTimer);
    clock.cancel();
    contextNote.hidden=true;
    detail.classList.remove('leaving');
    return generation;
  }
  function setView(values){
    moving=values;
    svg.setAttribute('viewBox',values.join(' '));
  }
  function camera(target,token,flight){
    if(token!==generation)return Promise.resolve(false);
    if(reduced.matches){setView(target);return wait(1,token);}
    const from=[...moving];
    const distance=Math.hypot(target[0]+target[2]/2-from[0]-from[2]/2,target[1]+target[3]/2-from[1]-from[3]/2);
    const duration=clamp(timing.travelMin+distance*.45,timing.travelMin,timing.travelMax);
    const pullback=flight?Math.min(1800,distance*(flight.edge.kind==='proyecto'?.72:.54)):0;
    return clock.run(duration,progress=>{
      const ease=progress*progress*progress*(10+progress*(-15+6*progress));
      const width=from[2]+(target[2]-from[2])*ease+pullback*Math.sin(Math.PI*ease)**2;
      const height=width/aspect;
      let cx=from[0]+from[2]/2+(target[0]+target[2]/2-from[0]-from[2]/2)*ease;
      let cy=from[1]+from[3]/2+(target[1]+target[3]/2-from[1]-from[3]/2)*ease;
      if(flight){
        const point=flight.path.getPointAtLength(flight.length*(flight.reverse?1-ease:ease));
        cx+=point.x-(flight.start.x+(flight.end.x-flight.start.x)*ease);
        cy+=point.y-(flight.start.y+(flight.end.y-flight.start.y)*ease);
      }
      setView([cx-width/2,cy-height/2,width,height]);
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
    main.dataset.playback=next;
    $('#mode').textContent={overview:'Vista general',auto:'Recorrido automático',paused:'Recorrido pausado',free:'Exploración libre'}[next];
    $('#pause').textContent=next==='paused'?'Reanudar':'Pausar';
    $('#pause').hidden=next!=='auto'&&next!=='paused';
    $('#install').hidden=next==='auto'||next==='paused';
    $('#pause').disabled=next==='overview'||next==='free';
    $('#explore').setAttribute('aria-pressed',String(next==='free'));
  }
  function showControls(){
    controls.classList.remove('idle');
    clearTimeout(controlsTimer);
    controlsTimer=setTimeout(()=>{
      controls.classList.add('idle');
      if(!controls.matches(':hover,:focus-within')){
        for(const disclosure of controls.querySelectorAll('details'))disclosure.open=false;
      }
    },4200);
  }
  function hideControls(){
    clearTimeout(controlsTimer);
    controls.classList.add('idle');
  }
  function mark(id,destination){
    world.classList.toggle('focused',Boolean(id));
    const near=map.nodes.get(id)?.neighbors;
    for(const [key,el] of elements){
      el.classList.toggle('active',key===id);
      el.classList.toggle('pending',key===destination);
      el.classList.toggle('adjacent',Boolean(near?.has(key)));
    }
    for(const [key,el] of activeEdges){
      el.classList.toggle('near',Boolean(id&&key.split('|').includes(id)));
    }
    if(!destination)thread.removeAttribute('d');
  }
  function activate(node,choice){
    const key=map.pair(node.id,choice.id);
    for(const bundle of activeEdges.values())bundle.classList.remove('route-crossing');
    const bundle=activeEdges.get(key);
    if(categoryIds(choice.edge).length>1)bundle.classList.add('route-crossing');
    const path=bundle.querySelector(`[data-category="${choice.categoryId||''}"]`)
      ||bundle.querySelector('path');
    const reverse=map.bundles.get(key)[0].a!==node.id;
    const length=path.getTotalLength();
    const start=path.getPointAtLength(reverse?length:0);
    const end=path.getPointAtLength(reverse?0:length);
    const category=categoryById.get(categoryIds(choice.edge)[0]);
    thread.style.stroke='var(--red)';
    thread.style.strokeDashoffset=reduced.matches?0:(reverse?-1:1);
    thread.setAttribute('d',path.getAttribute('d'));
    thread.setAttribute('data-kind',choice.edge.kind);
    mark(node.id,choice.id);
    return {path,reverse,length,start,end,edge:choice.edge};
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
    el.addEventListener('toggle',()=>{
      if(el.open&&state==='auto')pause();
    });
    return el;
  }
  function showDetail(node,nextId,chosenLink){
    detail.classList.remove('leaving');
    detail.replaceChildren(
      html('p',node.zone==='proyecto'?'Propuesta del grupo · Encuentro hipotético':node.moment,'eyebrow'),
      html('h1',node.name),
      html('p',[letterCode(node.id),node.date,node.institution,node.neighbors.size+' conexiones'].filter(Boolean).join(' · '),'muted')
    );
    if(node.description)detail.append(html('p',node.description));
    const review=imageReview.get(node.id);
    if(review){
      detail.append(html('p',review.note,'muted'));
      const reference=html('a','Ver imagen original del registro');
      reference.href=node.photo;
      reference.target='_blank';
      reference.rel='noopener';
      detail.append(reference);
    }
    if(!node.photo)detail.append(html('p','Imagen pendiente en el catálogo.','muted'));
    if(!node.neighbors.size)detail.append(html('p','Vínculos pendientes de investigación.','muted'));
    if(node.credits?.label)detail.append(html('p',node.credits.label,'muted'));
    if(nextId){
      const next=map.nodes.get(nextId);
      const cue=html('div',null,'relation');
      cue.append(html('p',(chosenLink?types[chosenLink.kind]:'Cambio de agrupación')+' · '+next.name,'eyebrow'));
      if(chosenLink){
        const from=year(node),to=year(next);
        if(from&&to&&from!==to)cue.append(html('p',from+' → '+to,'transition-period'));
        const linkedCategories=categoryIds(chosenLink).map(id=>categoryById.get(id)).filter(Boolean);
        if(linkedCategories.length){
          const prefix=linkedCategories.length>1?'Cruce de caminos · ':'';
          cue.append(html('p',prefix+linkedCategories.map(category=>category.name).join(' × '),'category-tags'));
          for(const category of linkedCategories)cue.append(html('p',category.definition,'category-description'));
        }
        if(chosenLink.note?.trim())cue.append(html('p',chosenLink.note.trim(),'relation-reason'));
      }
      detail.append(cue);
    }
    if(node.neighbors.size){
      const list=html('ul',null,'detail-list');
      for(const id of node.neighbors){
        const item=html('li');
        const edges=map.bundles.get(map.pair(node.id,id));
        item.append(button(map.nodes.get(id).name,()=>begin(id)));
        const reasons=new Map();
        for(const edge of edges){
          const key=JSON.stringify([edge.kind,edge.note?.trim()]);
          if(!reasons.has(key))reasons.set(key,{edge,labels:new Set(),sources:new Set()});
          const reason=reasons.get(key);
          for(const name of categoryNames(edge))reason.labels.add(name);
          if(edge.source)reason.sources.add(edge.source);
        }
        for(const {edge,labels,sources} of reasons.values()){
          const entry=html('p',[types[edge.kind],[...labels].join(' / '),edge.note?.trim()].filter(Boolean).join(' · '),'muted');
          for(const url of sources){
            const source=external('Fuente del vínculo',url);
            if(source)entry.append(document.createTextNode(' '),source);
          }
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
    if(sources.length){
      const source=html('p',null,'direct-source');
      source.append(sources[0]);
      detail.append(source);
      if(sources.length>1)detail.append(disclosure('Más fuentes',...sources.slice(1).map(link=>{const p=html('p');p.append(link);return p;})));
    }
    if(state==='free') {
      const actions=html('div',null,'detail-actions');
      actions.append(button('Iniciar recorrido desde aquí',()=>begin(node.id)));
      detail.append(actions);
    }
    detail.hidden=false;
    detail.scrollTop=0;
  }
  function begin(id,automatic=false){
    motionRequested=true;
    const token=interrupt();
    planner.reset();
    inspect(null);
    mark(null);
    detail.hidden=true;
    setState('auto');
    if(automatic)hideControls();
    else showControls();
    void loop(id,token);
  }
  const warmed=new Set();
  function warm(src){
    if(!src||warmed.has(src))return;
    warmed.add(src);
    const image=new Image();
    image.decoding='async';
    image.src=src;
  }
  function showContext(message){
    contextNote.textContent=message;
    contextNote.hidden=false;
  }
  async function loop(id,token){
    let flight=null, stops=0;
    while(token===generation){
      try {
        if(!id||failedImages.has(id)){
          const fresh=planner.seed();
          if(!await recoverContext(token,!fresh))return;
          if(!fresh)planner.reset();
          id=fresh||planner.seed();
          flight=null;
          stops=0;
          continue;
        }
        const node=map.nodes.get(id);
        selected=id;
        main.dataset.node=id;
        setPhase('seleccion');
        if(!flight)mark(id);
        setPhase(flight?'desplazamiento':'acercamiento');
        if(!await camera(targetFrame(node),token,flight))return;
        if(failedImages.has(id))continue;
        planner.visit(id,flight?.edge);
        mark(id);
        setPhase('observacion');
        const choice=++stops<timing.stopsBeforeOverview?planner.next(node):null;
        const next=choice?.id;
        const jump=next?null:planner.seed(node);
        const upcoming=map.nodes.get(next||jump);
        warm(node.pages[1]);
        warm(upcoming?.photo);
        showDetail(node,next||jump,choice?.edge);
        if(next&&!failedImages.has(next)){
          setPhase('activacion');
          flight=activate(node,choice);
          if(!await clock.run(timing.activate,progress=>{
            thread.style.strokeDashoffset=reduced.matches?0:(flight.reverse?-1:1)*(1-progress);
          }))return;
        }
        setPhase('observacion');
        if(!await wait(readingTime(node,choice?.edge),token))return;
        if(next&&!failedImages.has(next)){
          detail.classList.add('leaving');
          if(!await wait(timing.fade,token))return;
          detail.hidden=true;
          detail.classList.remove('leaving');
          id=next;
          continue;
        }
        const seed=jump&&!failedImages.has(jump)?jump:planner.seed(node);
        flight=null;
        if(!await recoverContext(token,!seed))return;
        if(!seed)planner.reset();
        id=seed||planner.seed(node);
        stops=0;
      } catch(error) {
        if(token!==generation)return;
        console.warn('Lugar entre · recuperando el recorrido',error);
        mark(null);
        detail.hidden=true;
        setView(view);
        setPhase('contexto');
        if(!await wait(timing.overview,token))return;
        if(id)planner.visit(id);
        id=planner.seed(map.nodes.get(id));
        flight=null;
        stops=0;
      }
    }
  }
  async function recoverContext(token,endOfCycle){
    setPhase('contexto');
    detail.classList.add('leaving');
    if(!await wait(timing.fade,token))return false;
    detail.hidden=true;
    detail.classList.remove('leaving');
    mark(null);
    if(moving.some((value,index)=>Math.abs(value-view[index])>.01)&&!await camera(view,token))return false;
    delete main.dataset.node;
    setPhase(endOfCycle?'reinicio':'panorama');
    showContext(endOfCycle?'Vista general · Nuevo ciclo':'Vista general · Cambio de agrupación');
    if(!await wait(timing.overview,token))return false;
    contextNote.hidden=true;
    return true;
  }
  function stop(){
    const token=interrupt();
    selected=null;
    delete main.dataset.node;
    inspect(null);
    mark(null);
    detail.hidden=true;
    setState('overview');
    showControls();
    setPhase('general');
    camera(view,token);
  }
  function pause(){
    if(state!=='auto')return;
    clock.pause();
    setState('paused');
    showControls();
  }
  function resume(){
    setState('auto');
    clock.resume();
    showControls();
  }
  async function focusFree(id){
    const token=interrupt();
    selected=id;
    detail.hidden=true;
    setState('free');
    mark(id);
    if(await camera(targetFrame(map.nodes.get(id)),token)){
      showDetail(map.nodes.get(id));
      scheduleInstallation();
    }
  }
  function scheduleInstallation(){
    clearTimeout(idleTimer);
    if(installation&&(state==='overview'||state==='free')){
      idleTimer=setTimeout(()=>begin(planner.seed(),true),state==='free'?timing.idle:timing.overview);
    }
  }
  async function toggleFullscreen(){
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{
      const message='Pantalla completa · Solicitud no disponible';
      showContext(message);
      clearTimeout(contextTimer);
      contextTimer=setTimeout(()=>{if(contextNote.textContent===message)contextNote.hidden=true;},3500);
    }
  }
  function overview(){
    installation=false;
    stop();
  }
  $('#overview').onclick=overview;
  $('#pause').onclick=()=>state==='paused'?resume():pause();
  $('#explore').onclick=()=>{
    interrupt();
    mark(selected);
    setState('free');
    if(selected)showDetail(map.nodes.get(selected));
    else detail.hidden=true;
    showControls();
    scheduleInstallation();
  };
  function startInstallation(){
    installation=true;
    motionRequested=true;
    if(!document.fullscreenElement){
      try{document.documentElement.requestFullscreen()?.catch(()=>{});}catch{}
    }
    begin(selected||planner.seed(),true);
  };
  $('#install').onclick=startInstallation;
  $('#fullscreen').onclick=toggleFullscreen;
  controls.addEventListener('focusin',showControls);
  for(const disclosure of controls.querySelectorAll('details')){
    disclosure.addEventListener('toggle',()=>{if(disclosure.open&&state==='auto')pause();});
  }
  document.addEventListener('fullscreenchange',()=>$('#fullscreen').setAttribute('aria-pressed',String(Boolean(document.fullscreenElement))));
  document.addEventListener('pointermove',()=>{showControls();if(installation&&state==='free')scheduleInstallation();},{passive:true});
  document.addEventListener('keydown',event=>{
    showControls();
    if(event.defaultPrevented||event.ctrlKey||event.altKey||event.metaKey)return;
    if(event.key==='Escape'||event.key==='Home'){
      event.preventDefault();
      overview();
    }else if(event.key.toLowerCase()==='f'&&!event.repeat){
      event.preventDefault();
      toggleFullscreen();
    }else if(event.key===' '&&!event.repeat&&!event.target.closest?.('button,a,summary,input,textarea')&&(state==='auto'||state==='paused')){
      event.preventDefault();
      if(state==='paused')resume();
      else pause();
    }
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
    interrupt();setView([x+cx*(1-factor),y+cy*(1-factor),next,h*factor]);scheduleInstallation();
  },{passive:false});
  svg.addEventListener('pointerdown',event=>{
    dragMoved=false;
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
    interrupt();setView([x-dx/scale,y-dy/scale,w,h]);scheduleInstallation();
  });
  svg.addEventListener('pointerup',()=>drag=null);
  svg.addEventListener('pointercancel',()=>drag=null);
  setState('overview');
  setPhase('general');
  showControls();
  if(new URLSearchParams(location.search).get('instalacion')==='1'){
    motionRequested=true;
    installation=true;
    hideControls();
    scheduleInstallation();
  }
})();

