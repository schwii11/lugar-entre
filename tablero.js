const {rows, assets, letterPages} = window.catalogoUtopias;
const pieces = [
  ['E56',5,5,17,.96], ['E21',65,5,21,1.5],
  ['E13',14,45,24,1.52], ['E31',68,40,26,1.8],
  ['E01',35,66,21,1.5], ['E34',67,72,22,1.6]
];
const links = [
  ['E56','E63','documental','El proyecto de carta y el intercambio con Szeemann integran la red de correspondencia.'],
  ['E56','E69','documental','La correspondencia con Oiticica permite explorar otra rama de la red.'],
  ['E63','E64','documental','Dos documentos de la correspondencia entre Pedrosa y Szeemann.'],
  ['E69','E71','documental','La correspondencia entre Oiticica, Pedrosa y Mary Houston.'],
  ['E56','E01','curatorial','El proyecto de carta permite leer la conformación del museo a través de su red.'],
  ['E56','E21','curatorial','Entre manos compara la red de gestiones del Museo con las personas y espacios que sostuvieron el programa del Di Tella.'],
  ['E64','E01','curatorial','La correspondencia integra la red documental del museo.'],
  ['E01','E02','curatorial','La reorganización en el exilio da continuidad al museo.'],
  ['E13','E01','documental','La exposición hizo pública la colección que el museo venía reuniendo.'],
  ['E13','E15','documental','Las obras donadas integraron la colección que llegó al público.'],
  ['E13','E56','curatorial','La carta de julio permite rastrear cómo siguieron las gestiones después de la apertura de mayo.'],
  ['E13','E31','curatorial','A la vista reúne ambos acontecimientos para comparar cómo llegaron sus propuestas al público.'],
  ['E31','E21','documental','El Centro de Artes Visuales permite rastrear el programa en el que se inscribe la muestra.'],
  ['E21','E23','documental','Jorge Romero Brest dirigió el Centro de Artes Visuales.'],
  ['E31','E34','documental','Oscar Bony presentó La familia obrera en Experiencias 1968.'],
  ['E01','E34','curatorial','Puertas adentro cruza dos preguntas: quién puede acceder al arte y qué posición ocupa una vez frente a la obra.'],
  ['E34','E33','documental','La obra permite seguir la participación de Oscar Bony en la muestra.'],
  ['E31','E27','curatorial','Dos experiencias del Di Tella para comparar cómo se involucraba al público.'],
  ['E01','E40','proyecto','La sala patrimonial retoma la pregunta por el acceso colectivo al arte.'],
  ['E40','E39','proyecto','La sala patrimonial se conecta con el corredor.'],
  ['E39','E41','proyecto','El corredor conduce a la sala experimental.'],
  ['E27','E29','curatorial','La reconstrucción reactiva la memoria de la instalación.'],
  ['E27','E41','proyecto','La instalación orienta la participación del visitante en la sala imaginada.'],
  ['E39','E37','proyecto','La maqueta sitúa el corredor en la intervención.'],
  ['E41','E37','proyecto','La maqueta permite ubicar la sala experimental dentro del edificio.']
];
links.push(
  ['E56','E16','curatorial','La carta abre la investigación sobre la correspondencia de gestión.'],
  ['E16','E08','documental','La gestión por carta permite rastrear el llamado y la coordinación internacional de donaciones.'],
  ['E08','E10','documental','El comité articula la convocatoria dirigida a artistas.'],
  ['E08','E51','documental','Dore Ashton formó parte del Comité Internacional de Solidaridad Artística con Chile.'],
  ['E05','E16','documental','Las fichas de correspondencia registran a Pedrosa como interlocutor en la gestión del Museo.'],
  ['E05','E01','documental','Pedrosa articuló la creación del Museo.'],
  ['E09','E01','documental','Operación Verdad aparece en el catálogo como antecedente de la idea del Museo.'],
  ['E10','E11','documental','La convocatoria solicita las aportaciones de obras que forman la colección.'],
  ['E11','E15','documental','Las obras reunidas son el resultado material de las donaciones.'],
  ['E15','E12','curatorial','Las donaciones permiten leer cómo se construyó la idea de un patrimonio colectivo.'],
  ['E12','E18','curatorial','Patrimonio colectivo y acceso público son dos dimensiones del proyecto del Museo.'],
  ['E13','E14','documental','El Museo de Arte Contemporáneo fue la sede de la primera exposición.'],
  ['E13','E18','curatorial','La primera exposición permite preguntar cómo se materializó el acceso público a la colección.'],
  ['E52','E01','documental','El Instituto de Arte Latinoamericano cobijó y administró el Museo en sus inicios.'],
  ['E48','E52','documental','Carmen Waugh se encargó de relaciones en el Instituto de Arte Latinoamericano.'],
  ['E17','E02','curatorial','La interrupción de la primera etapa y la reorganización en el exilio permiten seguir un cambio institucional.'],
  ['E02','E47','documental','El catálogo vincula a Miria Contreras con la etapa del Museo en resistencia.'],
  ['E19','E20','documental','La calle Florida alojó los centros artísticos del Instituto.'],
  ['E20','E21','documental','El Centro de Artes Visuales funcionó en la sede de calle Florida.'],
  ['E20','E22','documental','La sede de Florida también alojó el Centro de Experimentación Audiovisual.'],
  ['E22','E24','documental','Roberto Villanueva dirigió el Centro de Experimentación Audiovisual.'],
  ['E21','E30','documental','Los premios formaron parte del programa de promoción y exhibición del centro.'],
  ['E21','E27','documental','La instalación permite explorar otra actividad del Centro de Artes Visuales.'],
  ['E27','E25','documental','Marta Minujín fue coautora de La Menesunda.'],
  ['E27','E26','documental','Rubén Santantonín fue coautor de La Menesunda.'],
  ['E27','E28','documental','Los ambientes formaban el recorrido de la instalación.'],
  ['E28','E36','curatorial','Recorrer los ambientes permite examinar cómo el visitante activa la obra.'],
  ['E31','E33','documental','Oscar Bony participó con La familia obrera.'],
  ['E34','E36','curatorial','La obra permite discutir cómo se sitúa al público frente a una acción en vivo.'],
  ['E08','E21','curatorial','Comparación del grupo: qué organización, personas y recursos sostenían cada iniciativa artística.'],
  ['E14','E20','curatorial','Comparación del grupo: qué papel tuvo el espacio de exhibición en la relación de cada proyecto con su público.'],
  ['E18','E36','curatorial','Comparación del grupo: acceso al arte y participación del visitante ofrecen dos formas de preguntar por el público.'],
  ['E12','E40','proyecto','La sala patrimonial retoma la pregunta por el cuidado y el acceso a una colección colectiva.'],
  ['E36','E41','proyecto','La sala experimental traslada la pregunta por la participación al espacio de la intervención.'],
  ['E22','E44','proyecto','La actividad audiovisual del Di Tella sirve como contrapunto para estudiar las pantallas propuestas.'],
  ['E28','E43','proyecto','El contraste entre atmósferas de la instalación orienta la exploración de la luz roja.'],
  ['E43','E44','proyecto','Luz roja y pantallas se proponen como recursos para modificar el ambiente percibido.'],
  ['E39','E42','proyecto','Los cerramientos permiten observar la relación entre espacios desde el corredor.'],
  ['E39','E43','proyecto','El corredor permite experimentar el cambio de atmósfera producido por la iluminación.'],
  ['E41','E44','proyecto','Las pantallas se incorporan al sector experimental.'],
  ['E37','E38','proyecto','La retícula conservada da soporte a la intervención imaginada.'],
  ['E43','E45','proyecto','El parque permite observar el edificio iluminado desde el exterior.'],
  ['E37','E46','proyecto','La maqueta reúne las operaciones espaciales del encuentro hipotético.']
);
const names = {E56:'Proyecto de carta a Pablo Picasso',E39:'Corredor de encuentro',E13:'Primera exposición del Museo de la Solidaridad'};
const categories = [
  {name:'Entre manos', entries:['E56','E21'], question:'¿Quiénes hicieron posible cada proyecto y cómo se organizaron?', note:'La correspondencia del Museo permite rastrear gestiones y mediadores. El Centro de Artes Visuales abre la investigación sobre las personas y los espacios que sostenían el programa del Di Tella.'},
  {name:'A la vista', entries:['E13','E31'], question:'¿Qué tuvo que pasar para que esto llegara al público?', note:'La primera exposición y Experiencias 1968 permiten seguir dos acontecimientos desde su preparación hasta su presentación pública.'},
  {name:'Puertas adentro', entries:['E01','E34'], question:'¿Quién puede entrar y qué puede hacer una vez dentro?', note:'El Museo abre la pregunta por el acceso a la colección. La familia obrera permite examinar qué posición ocupa el público frente a las personas presentadas en la obra.'}
];
const categoryMembership = {
  E01:['Entre manos'], E13:['Puertas adentro'], E31:['Entre manos'],
  E27:['Puertas adentro'], E40:['Puertas adentro'], E39:['Puertas adentro'],
  E41:['Puertas adentro'], E05:['Entre manos'], E08:['Entre manos'], E14:['A la vista'],
  E16:['Entre manos'], E18:['Puertas adentro'], E20:['Entre manos','A la vista'],
  E22:['Entre manos'], E23:['Entre manos'], E36:['Puertas adentro'], E43:['Puertas adentro'],
  E44:['Puertas adentro'], E52:['Entre manos']
};
const imageCredits = {
  E13:{label:'Salvador Allende y Mário Pedrosa en la inauguración, 17 de mayo de 1972. La Nación, 19 de mayo de 1972 · Archivo MSSA.',url:'https://periodicos.ufmg.br/index.php/caligrama/article/download/53887/44730/199140'},
  E21:{label:'Marta Minujín, Revuélquese y viva. Premio Nacional 1964 · Archivo del Instituto Torcuato Di Tella.',url:'https://itdt.edu/0centro-de-artes-visuales/'},
  E34:{label:'Oscar Bony, La familia obrera, 1968. Copia en gelatina de plata · Colección MoMA. © Oscar Bony, cortesía de Carola Bony.',url:'https://www.moma.org/collection/works/187729?locale=es'}
};
const eventNotes = {
  E13:'Sigue las donaciones y las gestiones que hicieron posible presentar la colección al público.',
  E31:'Sigue el Centro de Artes Visuales y las obras que permiten entender cómo se organizó la muestra.'
};
const records = new Map();
rows.forEach((row,index)=>{
  if (!records.has(row[0])) records.set(row[0],{row,index});
});
const researchRecords = [
  ['DT-CENSURA','Censura de la instalación de Roberto Plate','La censura de una de las instalaciones desencadenó el retiro de las obras de Experiencias 1968.'],
  ['DT-RETIRO','Retiro de las obras de Experiencias 1968','Los artistas de la exposición retiraron sus obras después de la censura de la instalación de Plate.']
];
const leParcAward = 'https://repositorio.utdt.edu/server/api/core/bitstreams/91a40ff0-92b2-4d16-8f81-28e431b06f2f/content';
const leParcSolidarity = 'https://www.mssa.cl/wp-content/uploads/2016/11/CR-MIRSA-1975-1990-MSSA-2016-p%C3%A1g.-simple1.pdf';
for (const [id,name,description] of researchRecords) {
  const row = [];
  Object.assign(row,{0:id,2:name,4:'Evento incorporado a la investigación',5:description,7:'1968',11:'Di Tella',12:'https://www.moma.org/collection/works/187729?locale=es',13:'Ruptura y transformación'});
  records.set(id,{row,index:-1});
}
const leParc = [];
Object.assign(leParc,{0:'LE-PARC',2:'Julio Le Parc',3:'Persona',5:'En 1964 participó en el Premio Internacional Di Tella y el Instituto adquirió Inestabilidad. Donó una obra al Museo de la Solidaridad en 1972. Más tarde volvió a donar al MIRSA y, tras el contacto de Miria Contreras, sugirió artistas residentes en Francia para la red de apoyo.',7:'1964–1977',11:'Di Tella y Museo de la Solidaridad',12:leParcSolidarity,13:'Resistencia y continuidad'});
records.set(leParc[0],{row:leParc,index:-1});
const debutCatalog = 'https://www.mssa.cl/wp-content/uploads/2018/09/catalogo_debut_bilingue_descarga.pdf';
const sharedArtists = [
  ['NOE','Luis Felipe Noé','1964–1976','Participó en el Premio Internacional Di Tella de 1964. Esto no tiene nombre II (1976) integra la colección del MSSA.',leParcAward,'https://carnegieart.org/wp-content/uploads/2022/09/23_LabelTexts_CI58.pdf','E30'],
  ['BERNI','Antonio Berni','Década de 1960','Expuso en el Di Tella y tiene obra registrada en la colección del MSSA.','https://www.utdt.edu/ver_contenido.php?id_contenido=1608&id_item_menu=3365',debutCatalog,'E21'],
  ['PORTER','Liliana Porter','1968–1969','Presentó una muestra postal en Experiencias 69 I. El MSSA conserva fotograbados de la carpeta Wrinkle, fechados en 1968.','https://icaa.mfah.org/s/es/item/773755',debutCatalog,'E21'],
  ['PATERNOSTO','César Paternosto','1966–1971','Participó en el Premio Nacional Di Tella de 1966. Modelo para armar, fechado en 1971, figura en la colección del MSSA.','https://media.bellasartes.gob.ar/h/Publicaciones/paternosto.pdf',debutCatalog,'E30'],
  ['SAKAI','Kazuya Sakai','1960–1972','Fue invitado al primer Premio Di Tella en 1960. Donó al Museo de la Solidaridad un acrílico de gran formato, Sin título.','https://icaa.mfah.org/s/en/item/755026','https://www.mssa.cl/wp-content/uploads/2016/05/Folio-046-A-los-artistas-del-mundo.pdf','E30'],
  ['ESPINOSA','Manuel Espinosa','1967–1973','Expuso en el Di Tella en 1967. Una carta de 1973 registra su gestión para que Agnes Denes contribuyera al Museo de la Solidaridad.','https://repositorio.utdt.edu/server/api/core/bitstreams/03881d66-8653-426f-b0a9-450e9da0866d/content','https://revistas.usp.br/ars/pt_BR/article/download/176140/167589/461529','E21'],
  ['OCAMPO','Miguel Ocampo','1960–1972','Fue invitado al primer Premio Di Tella en 1960. Una obra suya fechada en 1972 figura entre las piezas cuya incorporación al MSSA documenta el Consejo de Monumentos.','https://icaa.mfah.org/s/en/item/755026','https://www.monumentos.gob.cl/sites/default/files/articles-74868_documento_01.pdf','E30'],
  ['BONEVARDI','Marcelo Bonevardi','1972','Drawing (dibujando), de 1972, figura entre las obras inventariadas para el MSSA.','', 'https://www.monumentos.gob.cl/sites/default/files/articles-74868_documento_01.pdf','']
];
const visibleRecordIds = new Set(records.keys());
for (let index=links.length-1; index>=0; index--) {
  if (!visibleRecordIds.has(links[index][0]) || !visibleRecordIds.has(links[index][1])) links.splice(index,1);
}
const artistSources = new Map();
for (const [id,name,dates,description,diTellaSource,museumSource] of sharedArtists) {
  const row = [];
  Object.assign(row,{0:id,2:name,3:'Persona',5:description,7:dates,11:diTellaSource?'Di Tella y Museo de la Solidaridad':'Museo de la Solidaridad',12:museumSource,13:'Trayectorias de artistas'});
  records.set(id,{row,index:-1});
  artistSources.set(id,diTellaSource);
}
const letters = [...records.keys()].filter(id => /^E(5[6-9]|6[0-9]|7[0-7])$/.test(id));
const letterThreads = [
  {name:'Territorios', color:'#6ed897', notes:[
    [0,'Nueva York / Santiago / España'],[14,'Nueva York / Medellín'],[19,'Ginebra / París / Santiago'],
    [17,'México / Nueva Delhi / Brasil / Santiago'],[2,'Nueva York / Londres / Canadá / São Paulo / Santiago'],
    [12,'Nueva York / Santiago'],[4,'España / Londres / Ámsterdam / Milán / París / Kassel / Berna / Santiago'],
    [8,'Berna / Santiago'],[21,'California / Roma / Nueva York / Japón / Suiza / Santiago'],
    [13,'Brasil / Nueva York / Inglaterra / Japón / Alemania / Milán / Turín / Santiago']
  ]},
  {name:'Referencias políticas', color:'#ff9a5a', notes:[
    [0,'Che Guevara'],[14,'Rockefeller'],[13,'Rockefeller / Salvador Allende'],[21,'Salvador Allende'],
    [9,'Salvador Allende'],[5,'Salvador Allende'],[4,'Salvador Allende'],[6,'Salvador Allende'],[2,'Salvador Allende']
  ]},
  {name:'Mediaciones e instituciones', color:'#ff666e', notes:[
    [0,'Museo de la Solidaridad'],[14,'Dore Ashton / Pedrosa / CISAC'],[2,'Dore Ashton / CISAC'],
    [6,'Danilo Trelles'],[5,'Pedrosa / CISAC'],[4,'Xavier Flores / CISAC'],[19,'Embajada de Chile / Xavier Flores'],
    [20,'Xavier Flores / red suiza de donaciones'],[3,'Carmen Waugh / CISAC'],[16,'Carmen Waugh / Museo de la Solidaridad'],
    [17,'Carmen Waugh / Museo de la Solidaridad'],[18,'Embajada de Chile en México / red de envíos'],
    [21,'CISAC / red institucional'],[7,'Szeemann / CISAC'],[8,'Szeemann / CISAC'],[9,'Szeemann / CISAC'],
    [12,'documenta / mediación de Szeemann'],[10,'Szeemann y el artista'],[11,'Instituto de Arte Latinoamericano / embajadas'],
    [13,'Dore Ashton / Pedrosa'],[15,'Pedrosa / Mary Houston'],[1,'Museo de la Solidaridad']
  ]},
  {name:'Artistas', color:'#f6d76b', notes:[
    [0,'Picasso / “Nosotros, artistas latinoamericanos”'],[1,'Picasso'],[4,'Picasso / Tàpies / Saura'],
    [2,'Picasso / Calder / Oiticica y red de artistas'],[13,'Oiticica / Haacke / artistas brasileños'],
    [15,'Oiticica y red brasileña'],[14,'Haacke'],[3,'Calder'],[16,'Goeritz'],[18,'Goeritz'],[17,'Goeritz'],
    [20,'Ducimetière'],[19,'Ducimetière'],[21,'Brach / Le Parc y otros'],[7,'Red internacional de artistas'],
    [9,'Artistas contactados por Szeemann'],[10,'Alviani'],[12,'Audrey Flack'],[11,'Lüscher']
  ]}
];
const letterId = number => 'E'+(56+number);
const letterCode = id => 'C'+String(Number(id.slice(1))-56).padStart(2,'0');
const letterNote = (id,thread) => thread.notes.find(([number])=>letterId(number)===id)?.[1];
const letterEdges = letterThreads.flatMap(thread=>thread.notes.slice(1).map(([number],index)=>({
  a:letterId(thread.notes[index][0]), b:letterId(number), thread
})));
const diTellaNetworks = [
  {thread:letterThreads[0], edges:[
    ['E19','E20'],['E20','E21'],['E20','E22']
  ], notes:{E19:'Instituto Torcuato Di Tella · Buenos Aires',E20:'Sede de calle Florida',E21:'Sala de exposiciones en la sede Florida',E22:'Centro audiovisual en la sede Florida'}},
  {thread:letterThreads[1], edges:[
    ['E31','DT-CENSURA'],['DT-CENSURA','DT-RETIRO'],['DT-RETIRO','E33']
  ], notes:{E31:'Exposición en la que ocurrió el conflicto', 'DT-CENSURA':'Censura de la instalación de Roberto Plate', 'DT-RETIRO':'Los artistas retiraron sus obras',E33:'Oscar Bony participó en el retiro de obras'}},
  {thread:letterThreads[2], edges:[
    ['E19','E21'],['E21','E23'],['E21','E30'],['E21','E31'],['E22','E24'],['E08','E21']
  ], notes:{E19:'El Instituto sostuvo los centros artísticos',E21:'Centro de Artes Visuales',E23:'Dirección de Jorge Romero Brest',E30:'Premios y apoyo a artistas',E31:'Las Experiencias formaban parte del programa del CAV',E22:'Centro de Experimentación Audiovisual',E24:'Dirección de Roberto Villanueva',E08:'Comité de Solidaridad Artística · comparación del grupo'}},
  {thread:letterThreads[3], edges:[
    ['E31','E33'],['E33','E34'],['E31','E34'],['E21','E27'],['E27','E25'],['E27','E26']
  ], notes:{E31:'Muestra colectiva Experiencias 1968',E33:'Oscar Bony',E34:'La familia obrera',E21:'Programa de exhibiciones del CAV',E27:'Instalación La Menesunda',E25:'Marta Minujín · coautora',E26:'Rubén Santantonín · coautor'}}
];
const sharedArtistEdges = [
  {a:'LE-PARC',b:'E30',thread:letterThreads[3],kind:'documental',note:'Le Parc participó en el Premio Internacional Di Tella en 1964 y el Instituto adquirió Inestabilidad.'},
  {a:'LE-PARC',b:'E77',thread:letterThreads[3],kind:'curatorial',note:'Le Parc figura en los anclajes de artistas que el grupo identificó para C21.'},
  {a:'LE-PARC',b:'E01',thread:letterThreads[3],kind:'documental',note:'El catálogo del MSSA registra una donación de Le Parc en 1972.'},
  {a:'LE-PARC',b:'E02',thread:letterThreads[2],kind:'documental',note:'Le Parc volvió a donar obras al MIRSA y colaboró en la red francesa.'},
  {a:'LE-PARC',b:'E47',thread:letterThreads[2],kind:'documental',note:'Tras el contacto de Miria Contreras, Le Parc sugirió nombres de artistas residentes en Francia.'}
];
for (const [id,,,description,,,entry] of sharedArtists) {
  if (entry) sharedArtistEdges.push({a:id,b:entry,thread:letterThreads[3],kind:'documental',note:description.split('. ')[0]+'.'});
  sharedArtistEdges.push({a:id,b:id==='ESPINOSA'?'E16':'E01',thread:letterThreads[id==='ESPINOSA'?2:3],kind:'documental',note:id==='ESPINOSA'?'La correspondencia documenta su gestión de una posible donación.':'La ficha de la pieza enlaza al registro de su obra en la colección.'});
}
const coloredEdges = [...letterEdges,...diTellaNetworks.flatMap(({thread,edges})=>edges.map(([a,b])=>({a,b,thread}))),...sharedArtistEdges];
function threadNote(id,thread) {
  if (id==='LE-PARC') {
    if (thread===letterThreads[3]) return 'Premio Internacional Di Tella y donación al Museo de la Solidaridad';
    if (thread===letterThreads[2]) return 'Apoyo a la red francesa del MIRSA junto a Miria Contreras';
  }
  return letterNote(id,thread) || diTellaNetworks.find(network=>network.thread===thread)?.notes[id];
}
const home = document.querySelector('.home');
const network = document.querySelector('.network');
const graph = addCanvas(network);
const branch = document.querySelector('.branch');
const branchGraph = branch.querySelector('.branch-graph');
const branchLines = addCanvas(branchGraph);
const back = document.querySelector('#back-branch');
const thumbnails = new Map();
const branchNodes = new Map();
const visited = [];
let current, origin, homeScroll = 0;

function addCanvas(container) {
  const canvas = document.createElementNS('http://www.w3.org/2000/svg','svg');
  canvas.setAttribute('aria-hidden','true');
  container.append(canvas);
  return canvas;
}
function element(tag,text,className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}
function control(text,action,className) {
  const button = element('button',text,className);
  button.type = 'button';
  button.addEventListener('click',action);
  return button;
}
function title(id) { return names[id] || records.get(id).row[2]; }
function image(id) {
  if (letterPages[id]?.length) return assets['carta-pdf-'+letterPages[id][0]];
  const {index} = records.get(id);
  return assets[id+':'+(index+2)] || assets[id];
}
function projected(id) { return records.get(id).row[11] === 'Utopía'; }
function date(id) { return id === 'E56' ? '19/07/1972' : records.get(id).row[7]; }
function yearLabel(id) {
  if (projected(id)) return 'Propuesta del grupo';
  const year = date(id)?.match(/\d{4}/)?.[0];
  return year || 'Sin fecha';
}
function photo(id) {
  const img = element('img');
  img.alt = title(id);
  img.src = image(id);
  return img;
}
function neighbors(id) {
  const edges = links.filter(([a,b])=>a===id || b===id).map(([a,b,kind,note])=>({id:a===id ? b : a,kind,note}));
  const connections = new Map(edges.map(edge=>[edge.id,{...edge,threads:[]}]));
  for (const {a,b,thread,kind,note} of coloredEdges) {
    if (a!==id && b!==id) continue;
    const target = a===id ? b : a;
    if (!connections.has(target)) connections.set(target,{id:target,kind,note,threads:[]});
    connections.get(target).threads.push(thread);
  }
  return [...connections.values()];
}
function entryCategory(id) { return categories.find(category=>category.entries.includes(id)); }
function belongsTo(id,category) {
  return category.entries.includes(id) || (categoryMembership[id]||[]).includes(category.name);
}
function drawThreads(container,canvas,nodes) {
  const bounds = container.getBoundingClientRect();
  canvas.replaceChildren();
  const key = (a,b)=>a<b ? a+':'+b : b+':'+a;
  const groupedThreads = new Map();
  for (const {a,b,thread} of coloredEdges) {
    if (!nodes.has(a)||!nodes.has(b)) continue;
    const pair = key(a,b);
    if (!groupedThreads.has(pair)) groupedThreads.set(pair,{a,b,threads:[]});
    groupedThreads.get(pair).threads.push(thread);
  }
  function draw(a,b,kind,thread,offset=0) {
    const from = nodes.get(a)?.querySelector('.photo');
    const to = nodes.get(b)?.querySelector('.photo');
    if (!from || !to) return;
    const start = from.getBoundingClientRect();
    const end = to.getBoundingClientRect();
    const x1 = start.left+start.width/2-bounds.left;
    const y1 = start.top+start.height/2-bounds.top;
    const x2 = end.left+end.width/2-bounds.left;
    const y2 = end.top+end.height/2-bounds.top;
    const length = Math.hypot(x2-x1,y2-y1)||1;
    const dx = -(y2-y1)/length*offset;
    const dy = (x2-x1)/length*offset;
    const line = document.createElementNS('http://www.w3.org/2000/svg','path');
    line.setAttribute('d',`M ${x1+dx} ${y1+dy} L ${x2+dx} ${y2+dy}`);
    line.setAttribute('class','thread'+((a===current||b===current) ? ' active' : ''));
    if (thread) line.style.setProperty('stroke',thread.color);
    Object.assign(line.dataset,{a,b,kind});
    canvas.append(line);
  }
  for (const [a,b,kind] of links) if (!groupedThreads.has(key(a,b))) draw(a,b,kind);
  for (const {a,b,threads} of groupedThreads.values()) {
    threads.forEach((thread,index)=>draw(a,b,'hilo',thread,(index-(threads.length-1)/2)*3));
  }
}
function drawNetwork() { if (!home.hidden) drawThreads(network,graph,thumbnails); }
function drawBranch() { if (!branch.hidden) drawThreads(branchGraph,branchLines,branchNodes); }
function emphasis(id) {
  network.classList.toggle('has-focus',Boolean(id));
  const active = new Set(id ? [id,...neighbors(id).map(item=>item.id)] : []);
  thumbnails.forEach((button,key)=>button.classList.toggle('active',active.has(key)));
  for (const line of graph.children) line.classList.toggle('active',line.dataset.a===id||line.dataset.b===id);
}
for (const [id,x,y,width,ratio] of pieces) {
  const button = control(null,()=>{
    origin = button;
    homeScroll = window.scrollY;
    visited.length = 0;
    showBranch(id);
  },'work event'+(letters.includes(id) ? ' letter' : '')+(['E31','E34'].includes(id) ? ' collage' : ''));
  for (const [key,value] of Object.entries({x:x+'%',y:y+'%',w:width+'%',ratio})) button.style.setProperty('--'+key,value);
  const frame = element('div',null,'photo');
  const img = photo(id);
  img.addEventListener('load',drawNetwork);
  frame.append(img);
  button.append(frame,element('span',title(id)),element('small',entryCategory(id).name+' · '+yearLabel(id)));
  for (const event of ['pointerenter','focus']) button.addEventListener(event,()=>emphasis(id));
  for (const event of ['pointerleave','blur']) button.addEventListener(event,()=>emphasis(null));
  network.append(button);
  thumbnails.set(id,button);
}
new ResizeObserver(drawNetwork).observe(network);
drawNetwork();

function sourceDetails(id) {
  const row = records.get(id).row;
  const details = element('details',null,'source');
  details.append(element('summary','Ficha y fuentes'));
  details.append(element('p',[id,date(id),row[13]].filter(Boolean).join(' · '),'meta'));
  if (row[4]) details.append(element('p','Clasificación en la planilla · '+row[4],'meta'));
  if (row[5]) details.append(element('p',row[5]));
  if (id === 'E56') details.append(element('p','Envío sin confirmar.'));
  if (imageCredits[id]) details.append(element('p',imageCredits[id].label));
  if (letterPages[id]?.length) details.append(element('p','Hojas del PDF original · '+letterPages[id].join(', ')+'. Se conserva la página completa de cada escaneo.'));
  for (const [label,url] of [['Fuente documental',row[12]],['Registro del Di Tella',id==='LE-PARC' ? leParcAward : artistSources.get(id)],['Fuente de la fotografía',imageCredits[id]?.url],['Imagen en alta resolución',row[6]]]) {
    if (!/^https?:\/\//i.test(url||'')) continue;
    const link = element('a',label);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener';
    details.append(link);
  }
  return details;
}
const branchSlots = [[5,8],[75,8],[5,58],[75,58],[41,72],[41,0]];
function openLetter(id) {
  const reader = document.querySelector('#letter-reader');
  const pages = letterPages[id];
  reader.querySelector('#reader-title').textContent = letterCode(id)+' · '+title(id);
  reader.querySelector('#reader-count').textContent = pages.length===1 ? '1 hoja del PDF' : pages.length+' hojas del PDF';
  const figures = pages.map((page,index)=>{
    const figure = element('figure');
    const img = element('img');
    img.src = assets['carta-pdf-'+page];
    img.alt = letterCode(id)+', hoja '+(index+1)+' de '+pages.length;
    img.loading = index===0 ? 'eager' : 'lazy';
    const caption = element('figcaption','Hoja '+(index+1)+' de '+pages.length+' · PDF, p. '+page);
    const link = element('a','Abrir imagen completa');
    link.href = img.src;
    link.target = '_blank';
    link.rel = 'noopener';
    caption.append(link);
    figure.append(img,caption);
    return figure;
  });
  reader.querySelector('.reader-pages').replaceChildren(...figures);
  reader.showModal();
  reader.scrollTop = 0;
}
function branchPiece(id,x,y,width,context) {
  const card = context ? control(null,()=>showBranch(id),'work') : element('div',null,'work central');
  if (letters.includes(id)) card.classList.add('letter');
  if (id==='E31') card.classList.add('collage');
  for (const [key,value] of Object.entries({x:x+'%',y:y+'%',w:width+'%'})) card.style.setProperty('--'+key,value);
  const src = image(id);
  const frame = element('div',null,src ? 'photo' : 'photo photo--document');
  if (src) {
    const img = photo(id);
    img.alt = '';
    img.addEventListener('load',drawBranch);
    if (!context && letterPages[id]?.length) {
      const open = control(null,()=>openLetter(id),'read-cover');
      open.setAttribute('aria-label','Leer carta '+letterCode(id)+' completa');
      open.append(img);
      frame.append(open);
    } else frame.append(img);
  } else frame.append(element('span','Reproducción pendiente'));
  card.append(frame,element('span',title(id)),
    element('small',yearLabel(id)));
  if (imageCredits[id]) card.append(element('small',imageCredits[id].label));
  if (context) {
    const edgeName = {documental:'Vínculo documentado',curatorial:'Lectura del grupo',proyecto:'Relación proyectual'};
    for (const thread of context.threads) {
      const tag = element('small',[thread.name,threadNote(id,thread)].filter(Boolean).join(' · '),'edge-type');
      tag.style.setProperty('color',thread.color);
      card.append(tag);
    }
    if (context.kind) card.append(element('small',edgeName[context.kind],'edge-type'),element('small',context.note));
  }
  return card;
}
function nextTowardsProject(id) {
  const queue = [{id,first:null}];
  const seen = new Set([id]);
  for (const item of queue) {
    if (item.id === 'E37') return item.first;
    for (const neighbor of neighbors(item.id)) {
      if (seen.has(neighbor.id)) continue;
      seen.add(neighbor.id);
      queue.push({id:neighbor.id,first:item.first||neighbor.id});
    }
  }
  return null;
}
function letterArchive() {
  const details = element('details',null,'letter-archive');
  const available = letters.filter(id=>image(id)).length;
  details.append(element('summary','Correspondencia del Museo · '+available+' de '+letters.length+' cartas'));
  details.append(element('p','Enciende o apaga los hilos para seguir distintas lecturas de las cartas.','meta'));
  const controls = element('div',null,'letter-controls');
  const list = element('div',null,'letter-grid');
  const lines = addCanvas(list);
  const nodes = new Map();
  const active = new Set(letterThreads);
  for (const id of letters) {
    const item = control(null,()=>showBranch(id));
    const frame = element('div',null,'letter-image');
    if (image(id)) {
      const img = photo(id);
      img.loading = 'lazy';
      img.alt = '';
      frame.append(img);
    } else frame.append(element('small','Reproducción pendiente'));
    const label = element('span',null,'letter-label');
    label.append(element('strong',letterCode(id)),element('small',date(id)));
    const tags = element('span',null,'letter-tags');
    for (const thread of letterThreads.filter(thread=>letterNote(id,thread))) {
      const mark = element('i');
      mark.style.setProperty('--thread',thread.color);
      mark.setAttribute('title',thread.name);
      tags.append(mark);
    }
    label.append(tags);
    item.setAttribute('aria-label',letterCode(id)+' · '+title(id));
    item.append(frame,label);
    nodes.set(id,item);
    list.append(item);
  }
  function draw() {
    if (!details.open) return;
    const start = list.getBoundingClientRect();
    lines.replaceChildren();
    for (const thread of active) {
      const route = thread.notes.map(([number])=>letterId(number));
      for (let index=1;index<route.length;index++) {
        const first = nodes.get(route[index-1]).querySelector('.letter-image').getBoundingClientRect();
        const second = nodes.get(route[index]).querySelector('.letter-image').getBoundingClientRect();
        const line = document.createElementNS('http://www.w3.org/2000/svg','line');
        const offset = (letterThreads.indexOf(thread)-1.5)*2;
        for (const [key,value] of Object.entries({
          x1:first.left+first.width/2-start.left+offset,y1:first.top+first.height/2-start.top+offset,
          x2:second.left+second.width/2-start.left+offset,y2:second.top+second.height/2-start.top+offset,
          stroke:thread.color,class:'letter-connection'
        })) line.setAttribute(key,String(value));
        lines.append(line);
      }
    }
  }
  for (const thread of letterThreads) {
    const toggle = control(thread.name,()=>{
      if (active.has(thread)) active.delete(thread);
      else active.add(thread);
      toggle.setAttribute('aria-pressed',String(active.has(thread)));
      draw();
    });
    toggle.style.setProperty('--thread',thread.color);
    toggle.setAttribute('aria-pressed','true');
    controls.append(toggle);
  }
  details.append(controls,list);
  details.addEventListener('toggle',draw);
  const observer = new ResizeObserver(draw);
  observer.observe(list);
  details.stopWatching = ()=>observer.disconnect();
  return details;
}
function showBranch(id,remember=true) {
  if (remember && current && current !== id) visited.push(current);
  current = id;
  home.hidden = true;
  branch.hidden = false;
  back.hidden = !visited.length;
  const intro = branch.querySelector('.branch-intro');
  intro.querySelector('.letter-archive')?.stopWatching();
  const titleNode = element('h2',title(id));
  titleNode.id = 'branch-title';
  titleNode.tabIndex = -1;
  const linked = neighbors(id);
  const primary = entryCategory(id);
  const memberships = categories.filter(category=>belongsTo(id,category)).map(category=>category.name);
  const context = projected(id) ? 'Encuentro hipotético · Propuesta del grupo' : [date(id),records.get(id).row[13]].filter(Boolean).join(' · ');
  intro.replaceChildren(element('p',context,'meta'),titleNode);
  if (memberships.length) intro.append(element('p',memberships.join(' · '),'meta'));
  if (primary) {
    intro.append(element('p',primary.question,'event-question'),
      element('p',eventNotes[id]||primary.note));
  }
  intro.append(sourceDetails(id));
  const actions = element('div',null,'branch-actions');
  const notes = letterThreads.filter(thread=>threadNote(id,thread));
  if (notes.length) {
    const picker = element('div',null,'thread-picker');
    picker.setAttribute('aria-label','Hilos de esta pieza');
    const value = element('p',null,'thread-value');
    value.id = 'thread-value';
    value.hidden = true;
    value.setAttribute('aria-live','polite');
    for (const thread of notes) {
      const button = control(thread.name,()=>{
        const expanded = button.getAttribute('aria-expanded')==='true';
        for (const item of picker.children) item.setAttribute('aria-expanded','false');
        value.hidden = expanded;
        if (!expanded) {
          button.setAttribute('aria-expanded','true');
          value.style.setProperty('--thread',thread.color);
          value.textContent = threadNote(id,thread);
        }
      });
      button.style.setProperty('--thread',thread.color);
      button.setAttribute('aria-expanded','false');
      button.setAttribute('aria-controls',value.id);
      picker.append(button);
    }
    intro.append(picker,value);
  }
  if (letters.includes(id)) {
    const count = letterPages[id]?.length;
    if (count) actions.append(control('Leer carta · '+count+(count===1 ? ' hoja' : ' hojas'),()=>openLetter(id),'read-letter'));
    if (id!=='E56') actions.append(control('Red de cartas',()=>showBranch('E56'),'next-link'));
  }
  const next = nextTowardsProject(id);
  if (next) {
    const nextLink = control('Hacia el encuentro',()=>showBranch(next),'next-link');
    nextLink.setAttribute('aria-label','Hacia el encuentro: '+title(next));
    actions.append(nextLink);
  }
  if (actions.children.length) intro.append(actions);
  if (id==='E56') intro.append(letterArchive());
  if (id==='E37') intro.append(element('p','Punto de encuentro del recorrido · Intervención hipotética.','branch-hint'));
  branchNodes.clear();
  branchGraph.classList.toggle('many-links',linked.length>4);
  branchNodes.set(id,branchPiece(id,36,24,28));
  linked.forEach((link,index)=>{
    const dense = linked.length > 4;
    const [x,y] = dense ? [index%2===0 ? 7 : 77, 3+Math.floor(index/2)*31] : branchSlots[index];
    branchNodes.set(link.id,branchPiece(link.id,x,y,dense ? 16 : 20,link));
  });
  branchGraph.replaceChildren(branchLines,...branchNodes.values());
  window.scrollTo(0,0);
  titleNode.focus({preventScroll:true});
  drawBranch();
}
new ResizeObserver(drawBranch).observe(branchGraph);
back.onclick = ()=>{
  const previous = visited.pop();
  if (previous) showBranch(previous,false);
};
document.querySelector('#open-network').onclick = ()=>{
  branch.querySelector('.letter-archive')?.stopWatching();
  current = undefined;
  branch.hidden = true;
  home.hidden = false;
  drawNetwork();
  window.scrollTo(0,homeScroll);
  origin?.focus({preventScroll:true});
};
