(() => {
  const map = window.arrangeProjection(window.proyeccion,window.proporciones);
  const imageReview=new Map([
    ['E28',{title:'Ambientes',note:'El archivo asociado requiere confirmar su correspondencia con los ambientes de La Menesunda.'}],
    ['E31',{title:'Experiencias 1968',note:'Vista de instalación de Experiencias 1968. El montaje de imágenes del registro queda disponible para consulta; La familia obrera se identifica también en E34.'}],
    ['E33',{title:'Oscar Bony',note:'La familia obrera se muestra en E34, cuya fotografía tiene crédito de colección.'}]
  ]);
  const {categories, route} = window.relacionesLugarEntre;
  const categoryById = new Map(categories.map(category => [category.id, category]));
  const categoryIds = edge => edge?.categoryIds?.length ? edge.categoryIds : (edge?.categoryId ? [edge.categoryId] : []);
  const categoryNames = edge => categoryIds(edge).map(id=>categoryById.get(id)?.name).filter(Boolean);
  const featuredImage = node => /^(documento|hecho|evento)$/i.test((node.type||'').trim())||/^DT-/.test(node.id);
  const mediaKind = node => {
    const type=(node.type||'').trim().toLowerCase();
    if(type==='documento'||/carta|correspondencia/i.test(node.name||''))return 'CARTA';
    if(type==='hecho'||type==='evento'||/^DT-/.test(node.id))return 'EVENTO';
    if(node.zone==='proyecto')return 'PROPUESTA';
    if(type==='persona')return 'PARTICIPANTE';
    if(type==='espacio')return 'LUGAR';
    if(type==='cosa')return 'OBRA / APOYO';
    if(type==='idea')return 'EJE';
    return 'VÍNCULO';
  };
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
  const connectionCounts=new Map(categories.map(category=>[category.id,0]));
  let connectionTotal=0;
  for(const edges of map.bundles.values()){
    connectionTotal++;
    const linkedCategories=new Set(edges.flatMap(categoryIds));
    for(const id of linkedCategories){
      if(connectionCounts.has(id))connectionCounts.set(id,connectionCounts.get(id)+1);
    }
  }
  routeList.append(
    html('p',`${connectionTotal} conexiones únicas en total`,'route-total'),
    html('p','Las cartas y los eventos guían el recorrido; participantes, obras y espacios aparecen como referencias vinculadas. Cada conexión se cuenta una sola vez.','route-note')
  );
  for(const category of categories){
    const card=html('article',null,'route-card');
    card.style.setProperty('--route-color',category.color);
    const heading=html('h2',category.name);
    heading.append(html('span',`${connectionCounts.get(category.id)||0} conexiones`,'route-count'));
    card.append(heading,html('p',category.definition));
    routeList.append(card);
  }
  const main=$('#surface'), detail=$('#detail'), controls=$('#controls');
  const view=[0,0,map.width,map.height];
  const aspect=map.width/map.height;
  const svg=svgEl('svg',{viewBox:view.join(' '),preserveAspectRatio:'xMidYMid meet',role:'group','aria-label':'Cartografía de Lugar entre'});
  const world=svgEl('g',{class:'world building'});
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
  world.append(wires,threadLayer,legend,pieces);
  svg.append(world);
  main.append(svg);
  const preview=html('output',null,'connection-preview');
  preview.hidden=true;
  main.append(preview);
  const label=(text,x,y,cls)=>{const element=svgEl('text',{x,y,class:cls},text);legend.append(element);return element;};
  const rule=(x1,y1,x2,y2,cls='map-rule')=>legend.append(svgEl('line',{x1,y1,x2,y2,class:cls}));
  const titleLugar=label('Lugar',76,190,'mast');
  const titleEntre=label('entre',0,190,'mast mast-between');
  titleEntre.setAttribute('x',String(76+titleLugar.getComputedTextLength()+38));
  label('Del hormigón al neón',86,285,'subtitle');
  rule(82,322,2100,322,'header-rule');
  label('Museo de la Solidaridad',86,390,'institution');
  label('Instituto Torcuato Di Tella',86,460,'institution');
  label('ENCUENTRO HIPOTÉTICO',86,520,'plate project-label');
  label('EDIFICIO DEFENSA DE LA RAZA',86,555,'plate accent');
  label('ÁREA DE CADA IMAGEN = NÚMERO DE VÍNCULOS',86,600,'plate accent');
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
  function resetNetwork(){
    world.classList.add('building');
    for(const bundle of activeEdges.values())bundle.classList.remove('revealed','route-crossing');
  }
  function revealNetworkNow(){
    world.classList.remove('building');
    for(const bundle of activeEdges.values())bundle.classList.add('revealed');
  }
  async function revealNetwork(token){
    const bundles=[...activeEdges.values()];
    for(let index=0;index<bundles.length;index++){
      bundles[index].classList.add('revealed');
      if(index%7===0&&!await wait(85,token))return false;
    }
    world.classList.remove('building');
    return true;
  }
  const letterCode=id=>/^E(5[6-9]|6[0-9]|7[0-7])$/.test(id)?'C'+String(Number(id.slice(1))-56).padStart(2,'0'):id;
  const incidence=node=>node.zone==='proyecto'?null:node.date?.match(/\b\d{4}\b/)?.[0]||null;
  const year=node=>node.zone==='proyecto'?'Propuesta':incidence(node)||'';
  let inspected=null;
  for(const node of [...map.nodes.values()].sort((a,b)=>(a.area||0)-(b.area||0))){
    const review=imageReview.get(node.id);
    const group=svgEl('g',{class:'node '+(featuredImage(node)?'focus-media':'related-media')+(node.photo?'':' missing'),transform:`translate(${node.x} ${node.y}) rotate(${node.angle||0})`,tabindex:0,role:'button','data-node':node.id,'aria-label':node.name+' · '+mediaKind(node)+' · '+node.neighbors.size+' conexiones','data-type':node.type});
    const box={x:-node.w/2,y:-node.h/2,width:node.w,height:node.h};
    group.append(svgEl('rect',{...box,class:'hit-area'}));
    if(review&&node.id!=='E31'&&!node.photo){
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
    if(node.photo){
      group.append(svgEl('text',{x:box.x,y:box.y-17,class:'media-tag'},mediaKind(node)));
      group.append(svgEl('text',{x:-node.w/2,y:node.h/2+25,class:'year'},[letterCode(node.id),year(node)].filter(Boolean).join(' · ')));
      const info=svgEl('g',{class:'info-trigger',role:'button',tabindex:0,'aria-label':'Abrir ficha: '+node.name});
      const ix=node.w/2-10, iy=-node.h/2+10;
      info.append(svgEl('circle',{cx:ix,cy:iy,r:18}),svgEl('text',{x:ix,y:iy+7},'+'));
      const open=event=>{event.stopPropagation();event.preventDefault();if(state==='auto')pause();showDetail(node);};
      info.addEventListener('click',open);
      info.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){open(event);}});
      group.append(info);
    }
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
    return generation;
  }
  function setView(values){
    moving=values;
    svg.setAttribute('viewBox',values.join(' '));
  }
  function camera(target,token){
    if(token!==generation)return Promise.resolve(false);
    if(reduced.matches){setView(target);return wait(1,token);}
    const from=[...moving];
    const distance=Math.hypot(target[0]+target[2]/2-from[0]-from[2]/2,target[1]+target[3]/2-from[1]-from[3]/2);
    const duration=clamp(timing.cameraBase+distance*timing.cameraDistanceFactor,timing.cameraMin,timing.cameraMax);
    return clock.run(duration,progress=>{
      const ease=progress*progress*progress*(10+progress*(-15+6*progress));
      const width=from[2]+(target[2]-from[2])*ease;
      const height=width/aspect;
      const cx=from[0]+from[2]/2+(target[0]+target[2]/2-from[0]-from[2]/2)*ease;
      const cy=from[1]+from[3]/2+(target[1]+target[3]/2-from[1]-from[3]/2)*ease;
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
    const near=map.nodes.get(id)?.neighbors;
    for(const [key,el] of elements){
      el.classList.toggle('active',key===id);
      el.classList.toggle('pending',key===destination);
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
    return {path,reverse,length,start,end,edge:choice.edge,bundle};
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
  function placeDetail(node){
    const image=elements.get(node.id)?.getBoundingClientRect();
    if(!image)return;
    detail.dataset.node=node.id;
    const mobile=innerWidth<=700;
    detail.style.width=mobile?'calc(100vw - 1.1rem)':`${Math.min(420,innerWidth-32)}px`;
    const card=detail.getBoundingClientRect();
    detail.style.right='auto';
    detail.style.bottom='auto';
    if(mobile){
      const above=image.top+image.height/2>innerHeight/2;
      detail.style.left='0.55rem';
      detail.style.top=`${above?16:Math.max(16,innerHeight-card.height-76)}px`;
      detail.dataset.side=above?'top':'bottom';
      return;
    }
    const onRight=image.left+image.width/2<innerWidth/2;
    const left=onRight?image.right+18:image.left-card.width-18;
    detail.style.left=`${clamp(left,16,innerWidth-card.width-16)}px`;
    detail.style.top=`${clamp(image.top+image.height/2-card.height/2,16,innerHeight-card.height-16)}px`;
    detail.dataset.side=onRight?'right':'left';
  }
  function showDetail(node,nextId,chosenLink){
    const close=button('×',()=>{detail.hidden=true;});
    close.className='detail-close';
    close.setAttribute('aria-label','Cerrar ficha');
    detail.replaceChildren(
      close,
      html('p',mediaKind(node)+' · '+(node.zone==='proyecto'?'Propuesta del grupo · Encuentro hipotético':node.moment),'eyebrow'),
      html('h1',node.name),
      html('p',[letterCode(node.id),node.date,node.institution,node.neighbors.size+' conexiones'].filter(Boolean).join(' · '),'muted')
    );
    if(node.description)detail.append(html('p',node.description));
    if(node.id==='E05'){
      const homePhoto=external('Ver foto de Pedrosa con artistas en su casa, c. 1953',node.alternateSource);
      if(homePhoto)detail.append(homePhoto);
    }
    if(node.relatedImage){
      const figure=html('figure',null,'related-artwork');
      const image=html('img');
      image.src=node.relatedImage.src;
      image.alt=node.relatedImage.alt;
      image.loading='lazy';
      image.decoding='async';
      figure.append(image,html('figcaption',node.relatedImage.caption,'muted'));
      const credit=html('p',null,'artwork-credit');
      const source=external('Ver imagen, autoría y licencia CC BY-SA 4.0',node.relatedImage.source);
      if(source)credit.append(source);
      figure.append(credit);
      detail.append(figure);
    }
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
    const sources=[external('Fuente documental',node.source),external('Registro complementario',node.id==='E05'?null:node.alternateSource),external('Fuente de la imagen',node.credits?.url)].filter(Boolean);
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
    detail.style.left='0px';
    detail.style.top='0px';
    placeDetail(node);
  }
  window.addEventListener('resize',()=>{
    if(!detail.hidden&&detail.dataset.node){const node=map.nodes.get(detail.dataset.node);if(node)placeDetail(node);}
  });
  function begin(id,automatic=false){
    motionRequested=true;
    const token=interrupt();
    planner.reset();
    resetNetwork();
    inspect(null);
    mark(null);
    detail.hidden=true;
    setState('auto');
    if(automatic)hideControls();
    else showControls();
    void loop(id,token);
  }
  const warmed=new Map();
  function warm(src){
    if(!src)return Promise.resolve(true);
    if(warmed.has(src))return warmed.get(src);
    const image=new Image();
    image.decoding='async';
    const ready=new Promise(resolve=>{
      image.onload=async()=>{try{await image.decode();}catch{} resolve(true);};
      image.onerror=()=>resolve(false);
    });
    warmed.set(src,ready);
    image.src=src;
    return ready;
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

        setPhase(flight?'desplazamiento':'acercamiento');
        if(node.photo&&!await warm(node.photo)){failedImages.add(id);continue;}
        if(token!==generation)return;
        if(!await camera(targetFrame(node),token))return;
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
        if(next&&choice?.edge){
          const categoriesInLink=categoryNames(choice.edge).join(' × ');
          const reason=choice.edge.note?.trim();
          showContext([categoriesInLink,reason].filter(Boolean).join(' · ')||'La red continúa hacia '+map.nodes.get(next).name);
        }else showContext('La red se abre · Museo de la Solidaridad ↔ Di Tella ↔ encuentro hipotético');
        if(next&&!failedImages.has(next)){
          setPhase('activacion');
          flight=activate(node,choice);
          if(!await clock.run(timing.activate,progress=>{
            thread.style.strokeDashoffset=reduced.matches?0:(flight.reverse?-1:1)*(1-progress);
          }))return;
          flight.bundle.classList.add('revealed');
        }
        setPhase('observacion');
        if(!await wait(readingTime(node,choice?.edge),token))return;
        if(next&&!failedImages.has(next)){
          detail.hidden=true;
          id=next;
          continue;
        }
        const seed=jump&&!failedImages.has(jump)?jump:planner.seed(node);
        flight=null;
        if(!await recoverContext(token,!seed))return;
        if(!seed){planner.reset();resetNetwork();}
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
    detail.hidden=true;
    mark(null);
    if(moving.some((value,index)=>Math.abs(value-view[index])>.01)&&!await camera(view,token))return false;
    if(endOfCycle&&!await revealNetwork(token))return false;
    delete main.dataset.node;
    setPhase(endOfCycle?'reinicio':'panorama');
    showContext(endOfCycle?'Red completa · Las cartas y los eventos vuelven a encontrarse':'Vista general · Cambio de agrupación');
    if(!await wait(endOfCycle?timing.fullNetwork:timing.overview,token))return false;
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
    revealNetworkNow();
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
    detail.hidden=true;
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
      if(!featuredImage(map.nodes.get(id)))showDetail(map.nodes.get(id));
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
  async function startInstallation(){
    installation=true;
    motionRequested=true;
    if(!document.fullscreenElement){
      try{await document.documentElement.requestFullscreen();}catch{}
    }
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    begin(selected||'E57',true);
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
