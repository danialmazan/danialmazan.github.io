/* Composition, original amount intervals, and annual pension flows. */
(() => {
  'use strict';
  const D = window.PENSION_DATA || {}, theme = window.PENSION_THEME || {};
  const list = value => Array.isArray(value) ? value : [];
  const finite = value => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value));
  const number = value => finite(value) ? Number(value) : null;
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  let lang = 'es';
  const useLanguage = ctx => {lang = ctx.lang || ctx.state?.lang || 'es';};
  const t = (es,en) => lang === 'en' ? en : es;
  const f = (v,digits=0) => finite(v) ? Number(v).toLocaleString(lang === 'en' ? 'en-GB' : 'es-ES',{minimumFractionDigits:digits,maximumFractionDigits:digits}) : t('No disponible','Unavailable');
  const percent = (v,digits=1) => finite(v) ? `${f(v*100,digits)} %` : t('No disponible','Unavailable');
  const short = value => !finite(value) ? '—' : Math.abs(value)>=1e9 ? `${f(value/1e9,1)} ${t('mil M','bn')}` : Math.abs(value)>=1e6 ? `${f(value/1e6,1)} M` : Math.abs(value)>=1e3 ? `${f(value/1e3)} ${t('mil','k')}` : f(value);
  const euros = value => f(value,Math.abs(Number(value)-Math.round(Number(value)))>1e-6 ? 2 : 0);
  const unit = () => t('€/año','€/year');
  const bandLabel = band => band.upper === null ? `${euros(band.lower)} € ${t('o más','or more')}` : `${euros(band.lower)}–${euros(band.upper)} €`;
  const unique = values => [...new Set(values)];
  const sum = (rows,key) => rows.length && rows.every(r=>finite(r[key])) ? rows.reduce((a,r)=>a+Number(r[key]),0) : null;
  const systemLabels = {ss:['SS contributiva','Contributory SS'],pnc:['SS no contributiva','Non-contributory SS'],cp:['Clases Pasivas','Clases Pasivas'],all:['Todos los sistemas','All systems']};
  const regimeLabels = {all:['Todos los regímenes','All regimes'],none:['Sin régimen','No regime'],general:['Régimen General','General Regime'],self_employed:['Autónomos','Self-employed'],sea:['Trabajadores del Mar','Seafarers'],coal_mining:['Minería del Carbón','Coal mining'],sovi:['SOVI','SOVI'],work_accidents:['Accidentes de trabajo y enfermedades profesionales','Work accidents and occupational disease'],occupational_disease:['Enfermedades profesionales','Occupational disease'],agrarian:['Agrario','Agricultural'],household_employees:['Empleados de hogar','Domestic employees'],other:['Otros regímenes','Other regimes']};
  const typeLabels = {all:['Todos los tipos','All types'],retirement:['Jubilación','Retirement'],disability:['Incapacidad','Disability'],widowhood:['Viudedad','Widowhood'],orphanhood:['Orfandad','Orphanhood'],family_favour:['Favor de familiares','Dependent relatives'],orphanhood_family_favour:['Orfandad y favor de familiares','Orphans and dependent relatives'],survivors:['Familiares / supervivencia','Relatives / survivors'],other:['Otras pensiones','Other pensions'],special_other:['Especiales y otras','Special and other']};
  const label = (map,key) => map[key]?.[lang === 'en' ? 1 : 0] || String(key || t('Sin detalle','No detail'));
  const systemColors = {ss:'#1864A6',cp:'#8656A3',pnc:'#2A9D8F',...theme.systems};
  const typeColors = {retirement:'#1864A6',disability:'#B58430',widowhood:'#8656A3',orphanhood:'#4C8B82',family_favour:'#B06875',orphanhood_family_favour:'#4C8B82',survivors:'#B06875',other:'#76838A',special_other:'#76838A',...theme.types};
  const ink = theme.ink || '#18242D', muted = theme.muted || '#68757E', salaryColor = theme.salary || '#C46335';
  const salaryRows = list(D.salaries).map(r=>({...r,year:Number(r.year)}));

  function publishedBands(rows) {
    const bands = list(rows).map(b=>({...b,lower:number(b.lower),upper:finite(b.upper)?Number(b.upper):null,share:number(b.share)}))
      .filter(b=>finite(b.lower)&&finite(b.share)&&b.share>=0).sort((a,b)=>a.lower-b.lower);
    const mass = bands.reduce((a,b)=>a+b.share,0);
    return bands.length && Math.abs(mass-1)<0.002 && bands.every(b=>b.upper===null || b.upper>b.lower) ? bands : [];
  }
  function selectionMatches(row,state) {
    return (state.system==='all'||row.system===state.system) && (state.regime==='all'||row.regime===state.regime) && (state.type==='all'||row.type===state.type);
  }

  function renderPensions(ctx) {
    useLanguage(ctx);
    const state = {...ctx.state,year:Number(ctx.state.compositionYear||ctx.state.year)};
    const rows = ctx.pensionRows(state.year,ctx.selectedFilter()), p = ctx.pensionSummary(rows);
    const scope = `${unique(rows.map(r=>r.system)).map(s=>label(systemLabels,s)).join(', ')} · ${label(typeLabels,state.type)}${state.system==='ss'?' · '+label(regimeLabels,state.regime):''}`;
    const people = rows.length===1&&finite(rows[0].people) ? rows[0].people : null;
    ctx.kpis('pension-kpis',[
      {label:t('Número de pensiones','Number of pensions'),value:f(p.count),detail:`${state.year} · ${t('media anual','annual average')}`},
      {label:t('Gasto anual','Annual expenditure'),value:finite(p.spend)?`${short(p.spend)} €`:t('No disponible','Unavailable'),detail:`${state.year} · ${t('euros nominales','nominal euros')}${rows.some(r=>r.spend_estimated)?t(' · estimado',' · estimated'):''}`},
      {label:t('Cuantía media equivalente','Equivalent average amount'),value:finite(p.mean)?`${f(p.mean)} €`:t('No disponible','Unavailable'),detail:`${unit()} · ${t('euros nominales','nominal euros')}`},
      {label:t('Personas pensionistas','Pension recipients'),value:finite(people)?f(people):t('Sin total','No combined total'),detail:finite(people)?`${t('Solo el perímetro publicado','Published coverage only')}: ${scope}`:t('Puede haber varias pensiones por persona y concurrencia entre sistemas.','One person may receive several pensions across different systems.')}
    ]);
    renderMix({...ctx,state});
  }

  function renderMix(ctx) {
    useLanguage(ctx);
    const {pensionRows,chart,emptyChart,note,sourceNames} = ctx;
    const state = {...ctx.state,year:Number(ctx.state.compositionYear||ctx.state.year)}, expense = state.metric==='spend';
    document.querySelectorAll('[data-pension-metric]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.pensionMetric===state.metric)));
    const universe = pensionRows(state.year,{system:'all',regime:'all',type:'all'},expense?'types':true)
      .filter(r=>finite(r[state.metric])&&Number(r[state.metric])>0).map(r=>({...r,value:Number(r[state.metric])}));
    if (!universe.length) {emptyChart('chart-pension-mix',t('No hay un desglose compatible para el año y la medida elegidos.','No compatible breakdown is available for this year and measure.'));return;}
    const regimeUnavailable = expense&&state.system==='ss'&&state.regime!=='all';
    const total = universe.reduce((a,r)=>a+r.value,0), nodes = new Map(), links = new Map();
    const addNode = (name,title,color) => {if(!nodes.has(name))nodes.set(name,{name,title,total:0,selected:0,color});return nodes.get(name);};
    const addLink = (source,target,row,selected) => {
      const key = `${source}>${target}`;
      if(!links.has(key))links.set(key,{source,target,value:0,selected:0});
      const link=links.get(key);link.value+=row.value;if(selected)link.selected+=row.value;
    };
    for (const row of universe) {
      const selected = !regimeUnavailable&&selectionMatches(row,state);
      const a=`system:${row.system}`,b=`regime:${row.system}:${row.regime}`,c=`type:${row.type}`;
      const regimeTitle = ['all','none',undefined,null].includes(row.regime) ? row.system==='cp'?'Clases Pasivas':row.system==='pnc'?t('No contributivas','Non-contributory'):t('Todos los regímenes','All regimes') : label(regimeLabels,row.regime);
      for(const node of [addNode(a,label(systemLabels,row.system),systemColors[row.system]||systemColors.ss),addNode(b,regimeTitle,theme.regime||'#A5B0B4'),addNode(c,label(typeLabels,row.type),typeColors[row.type]||typeColors.other)]) {node.total+=row.value;if(selected)node.selected+=row.value;}
      addLink(a,b,row,selected);addLink(b,c,row,selected);
    }
    const valueUnit = expense?t('€ anuales','€ per year'):t('pensiones','pensions');
    const selectedText = (selected,value) => regimeUnavailable||Math.abs(selected-value)<=Math.max(1,Math.abs(value))*1e-10 ? '' : selected>0?`<br>${t('Con los filtros','With filters')}: ${f(selected)} ${valueUnit}`:`<br>${t('Fuera de los filtros actuales','Outside the current filters')}`;
    const tooltip = p => {
      const r=p.data,edge=p.dataType==='edge',value=edge?r.value:r.total;
      const title=edge?`${nodes.get(r.source)?.title} → ${nodes.get(r.target)?.title}`:r.title;
      return `<strong>${esc(title)}</strong><br>${f(value)} ${valueUnit}<br>${percent(value/total)} ${t('del conjunto','of the total')}${selectedText(r.selected,value)}`;
    };
    const narrow=($('chart-pension-mix')?.clientWidth||800)<540;
    const noFilters=state.system==='all'&&state.regime==='all'&&state.type==='all';
    chart('chart-pension-mix',{animation:false,tooltip:{trigger:'item',confine:true,formatter:tooltip},series:[{
      type:'sankey',layoutIterations:0,left:8,right:narrow?108:155,top:20,bottom:20,nodeAlign:'justify',nodeWidth:narrow?10:14,nodeGap:narrow?15:18,draggable:false,
      data:[...nodes.values()].map(n=>({name:n.name,title:n.title,total:n.total,selected:n.selected,value:n.total,itemStyle:{color:n.color,opacity:noFilters||regimeUnavailable||n.selected>0?1:0.2},label:{formatter:n.title,color:noFilters||regimeUnavailable||n.selected>0?ink:'#9CA3AF',fontSize:narrow?9:11,width:narrow?98:148,overflow:'break',lineHeight:narrow?11:14}})),
      links:[...links.values()].map(r=>({...r,lineStyle:{opacity:regimeUnavailable||noFilters?0.32:r.selected>0?0.24+0.35*r.selected/r.value:0.045}})),
      emphasis:{focus:'adjacency',lineStyle:{opacity:0.7}},lineStyle:{color:'source',curveness:0.5},label:{color:ink}
    }]},universe.map(r=>({año:state.year,sistema:label(systemLabels,r.system),régimen:label(regimeLabels,r.regime),tipo:label(typeLabels,r.type),[expense?'gasto_anual_euros':'número_pensiones']:r.value,en_selección:!regimeUnavailable&&selectionMatches(r,state),proporción:r.value/total,fuente:sourceNames([r])})));
    note('chart-pension-mix',`${state.year} · ${expense?t('gasto anual en euros nominales','annual expenditure in nominal euros'):t('número de pensiones','number of pensions')}. ${t('Los filtros resaltan una parte y conservan el conjunto. La información emergente muestra el valor completo; «Con los filtros» aparece solo si la parte resaltada es menor.','Filters highlight one part while retaining the whole. Tooltips show the full value; “With filters” appears only when the highlighted part is smaller.')} ${expense?t('En gasto, SS se agrupa en todos los regímenes para conservar la nómina anual observada.','Expenditure combines all SS regimes to preserve the observed annual payroll.'):''} ${regimeUnavailable?t('El gasto del régimen elegido no puede aislarse; cambia a número de pensiones para resaltarlo.','Expenditure for the selected regime cannot be isolated; choose pension counts to highlight it.'):''} ${t('Fuente','Source')}: ${sourceNames(universe)}.`);
  }

  function renderShares(ctx) {
    useLanguage(ctx);
    const {pensionRows,chart,emptyChart,note,sourceNames,axis,setText} = ctx;
    const state={...ctx.state,year:Number(ctx.state.pensionShareYear||ctx.state.year)},scope=state.pensionShareType||'all',absolute=state.pensionShareView==='absolute';
    const raw=pensionRows(state.year,{system:'all',regime:'all',type:scope});
    const data=['pnc','ss','cp'].map(system=>{const rows=raw.filter(r=>r.system===system);return{system,count:sum(rows,'count'),spend:sum(rows,'spend'),rows};}).filter(r=>r.rows.length);
    const totalCount=sum(data,'count'),totalSpend=sum(data,'spend'),cp=data.find(r=>r.system==='cp'),pnc=data.find(r=>r.system==='pnc');
    const finding=cp&&pnc&&totalCount>0&&totalSpend>0&&cp.spend/totalSpend>cp.count/totalCount&&pnc.spend/totalSpend<pnc.count/totalCount;
    setText('pension-shares-description',finding?t('Clases Pasivas pesa más en el gasto que en el número de pensiones; en las no contributivas ocurre lo contrario.','Clases Pasivas accounts for a larger share of expenditure than of pensions; non-contributory pensions show the opposite pattern.'):t('Compara el peso de cada sistema en el número de pensiones y en el gasto anual.','Compare each system’s share of pensions and annual expenditure.'));
    if(!(totalCount>0)||!(totalSpend>0)){emptyChart('chart-pension-shares',t('Se necesitan número y gasto anual de los mismos sistemas para comparar el reparto.','Pension counts and annual expenditure must cover the same systems.'));return;}
    const narrow=($('chart-pension-shares')?.clientWidth||800)<540;
    if($('chart-pension-shares'))$('chart-pension-shares').style.height=narrow?'350px':'375px';
    const tooltip=p=>{const r=p.data,count=r.measure==='count';return `<strong>${esc(p.seriesName)}</strong><br>${count?t('Número de pensiones','Number of pensions'):t('Gasto anual','Annual expenditure')}: ${count?f(r.absolute):`${f(r.absolute/1e9,2)} ${t('mil M €','bn €')}`}<br>${percent(r.share)} ${t('del total','of the total')}`;};
    const series=(r,measure,index)=>{const count=measure==='count',value=count?r.count:r.spend,total=count?totalCount:totalSpend;return{
      name:label(systemLabels,r.system),type:'bar',stack:measure,xAxisIndex:index,yAxisIndex:index,barMaxWidth:narrow?90:180,itemStyle:{color:systemColors[r.system]},
      label:{show:value/total>0.035,position:'inside',color:r.system==='pnc'?ink:'#FFFFFF',fontSize:narrow?10:12,formatter:p=>absolute?(count?short(p.data.absolute):f(p.data.absolute/1e9,1)):percent(p.data.share)},
      data:[{value:absolute?(count?value/1e6:value/1e9):value/total*100,absolute:value,share:value/total,measure}]
    };};
    const valueAxis=(count,index)=>({...axis,type:'value',gridIndex:index,min:0,max:absolute?undefined:100,name:absolute?(count?t('Millones de pensiones','Million pensions'):t('Gasto anual · mil M €','Annual expenditure · bn €')):t('% del total','% of the total'),nameGap:18,nameTextStyle:{fontSize:narrow?9:11},axisLabel:{color:muted,fontSize:11,formatter:v=>absolute?f(v,count?1:0):`${f(v)} %`}});
    chart('chart-pension-shares',{grid:[{left:narrow?46:68,right:'56%',top:58,bottom:43},{left:'58%',right:narrow?8:20,top:58,bottom:43}],legend:{top:0,data:data.map(r=>label(systemLabels,r.system)),type:'scroll',textStyle:{fontSize:narrow?10:12}},tooltip:{trigger:'item',confine:true,formatter:tooltip},
      xAxis:[{...axis,type:'category',gridIndex:0,data:[t('Número de\npensiones','Number of\npensions')],axisLabel:{color:ink,fontSize:narrow?11:13,lineHeight:16},splitLine:{show:false}},{...axis,type:'category',gridIndex:1,data:[t('Gasto anual en\npensiones','Annual pension\nexpenditure')],axisLabel:{color:ink,fontSize:narrow?11:13,lineHeight:16},splitLine:{show:false}}],yAxis:[valueAxis(true,0),valueAxis(false,1)],series:data.flatMap(r=>[series(r,'count',0),series(r,'spend',1)])
    },data.map(r=>({año:state.year,sistema:label(systemLabels,r.system),tipo:label(typeLabels,scope),número_pensiones:r.count,gasto_anual_euros:r.spend,proporción_número:r.count/totalCount,proporción_gasto:r.spend/totalSpend,precios:t('euros nominales','nominal euros'),fuente:sourceNames(r.rows)})));
    note('chart-pension-shares',`${state.year} · ${scope==='all'?t('Todas las pensiones','All pensions'):t('Solo jubilación','Retirement only')} · ${absolute?t('Cada barra tiene su propia escala: millones de pensiones y gasto anual en miles de millones de euros.','Each bar has its own scale: million pensions and annual expenditure in billion euros.'):t('Cada barra suma 100 %: una reparte el número de pensiones y la otra el gasto anual.','Each bar adds up to 100%: one distributes pension counts and the other annual expenditure.')} ${t('Totales','Totals')}: ${f(totalCount)} ${t('pensiones','pensions')} · ${f(totalSpend/1e9,1)} ${t('mil M €','bn €')}, ${t('euros nominales','nominal euros')}. ${data.length<3?t('Cobertura parcial: falta un sistema.','Partial coverage: one system is unavailable.'):''} ${t('Fuente','Source')}: ${sourceNames(raw)}.`);
  }

  function mergeOpenEnding(bands,threshold) {
    // Only whole published intervals may be combined. Never cut a source band.
    if(!bands.length||bands.some(b=>b.lower<threshold&&(b.upper===null||b.upper>threshold)))return [];
    const before=bands.filter(b=>b.upper!==null&&b.upper<=threshold).map(b=>({...b,sourceBands:[b]}));
    const ending=bands.filter(b=>b.lower>=threshold);
    if(!ending.length)return [];
    return [...before,{lower:threshold,upper:null,share:ending.reduce((a,b)=>a+b.share,0),sourceBands:ending}];
  }

  function renderDistribution(ctx) {
    useLanguage(ctx);
    const pensionRows=list(D.distributions).filter(r=>r.system==='ss'&&r.regime==='general'&&r.type==='retirement');
    const year=ctx.year;
    if(!Number.isFinite(year)){ctx.emptyChart('chart-cdf',t('No hay un año común con tramos de ambas fuentes.','No common year has published brackets for both sources.'));return;}
    const raw=pensionRows.filter(r=>Number(r.year)===year),salary=salaryRows.find(r=>r.year===year&&r.jornada==='all');
    const pensionBands=publishedBands(raw),salaryBands=mergeOpenEnding(publishedBands(salary?.bands),95256);
    const groups=[{name:t('Pensiones','Pensions'),description:t('Jubilación · Régimen General','Retirement · General Regime'),bands:pensionBands.map(b=>({...b,sourceBands:[b]})),rows:raw,color:systemColors.ss},{name:t('Salarios brutos','Gross wages'),description:t('Todas las jornadas','All working hours'),bands:salaryBands,rows:salary?[salary]:[],color:salaryColor}];
    if(groups.some(g=>!g.bands.length)){ctx.emptyChart('chart-cdf',t('No hay tramos publicados compatibles con este año y el corte salarial de 95.256 €.','No published brackets match this year and the €95,256 wage threshold.'));return;}
    ctx.setText('distribution-description',t('Dos medias parecidas pueden esconder repartos muy distintos. Aquí se ve cuánto pesa cada tramo de pensiones y salarios.','Similar averages can hide very different distributions. Here you can see the share in each pension and wage bracket.'));
    ctx.setText('distribution-coverage',t(`Comparamos ${year}, el último año con tramos de ambas fuentes: jubilación del Régimen General y salarios de todas las jornadas. Son pensiones individuales y salarios por trabajador, no los ingresos totales de los pensionistas. No hay aquí tramos verificados de Clases Pasivas ni de pensiones no contributivas.`,`We compare ${year}, the latest year with published brackets in both sources: General Regime retirement pensions and wages across all working hours. These are individual pensions and wages per worker, not pensioners’ total income. Verified amount brackets for Clases Pasivas and non-contributory pensions are not available here.`));
    renderOriginalDistribution({...ctx,year,cap:100000},groups);
    ctx.setText('distribution-cap-note',t('El último tramo de pensiones conserva todos los importes superiores a 44.450,56 €. El salarial suma todos los tramos publicados desde 95.256 €. Ambos son abiertos: se dibujan hasta 100.000 €, pero su porcentaje incluye también los importes que puedan superar esa altura.','The final pension bracket retains all amounts above €44,450.56. The wage bracket combines every published bracket from €95,256 upwards. Both are open-ended: they are drawn up to €100,000, but their shares also include any amounts beyond that displayed height.'));
    ctx.note('chart-cdf',`${year} · ${t('importes anuales, euros nominales','annual amounts, nominal euros')}. ${t('Los dos ejes verticales son lineales y terminan en 100.000 €. Los tramos finitos de pensiones se conservan; el último empieza en 44.450,56 € y permanece abierto. Para salarios, los tramos desde 95.256 € se suman exactamente: 95.256–111.132 €, 111.132–127.008 € y 127.008 € o más. El bloque abierto se recorta únicamente para dibujarlo; su anchura representa toda su población, no solo la que está por debajo de 100.000 €. No se asigna un límite superior ni se reparte población dentro de los tramos. La anchura es porcentaje del colectivo, no densidad por euro. Los salarios son brutos.','Both vertical axes are linear and end at €100,000. Finite pension brackets are retained; the final bracket starts at €44,450.56 and remains open-ended. Wage brackets from €95,256 are summed exactly: €95,256–111,132, €111,132–127,008 and €127,008 or more. The open block is clipped only for drawing; its width represents its entire population, including amounts beyond €100,000. No upper limit or within-bracket distribution is assumed. Width is the cohort share, not a density per euro. Wages are gross.')} ${t('Fuente','Source')}: ${ctx.sourceNames(groups.flatMap(g=>g.rows))}.`);
  }

  function renderOriginalDistribution(ctx,groups) {
    const node=$('chart-cdf'),width=node?.clientWidth||900,narrow=width<540,height=narrow?620:680;
    if(node)node.style.height=`${height}px`;
    const left=narrow?58:76,right=16,gap=narrow?25:48,panel=(width-left-right-gap)/2;
    const positions=[left,left+panel+gap],shareMaximum=Math.max(10,Math.ceil(Math.max(...groups.flatMap(g=>g.bands.map(b=>b.share*100)))/10)*10);
    const tooltip=p=>{
      const b=p.data,open=b.upper===null;
      return `<strong>${esc(b.group)}</strong><br>${esc(bandLabel(b))} · ${unit()}<br><strong>${percent(b.share,2)}</strong> ${t('del colectivo','of this cohort')}${open?`<br>${t('Tramo abierto: incluye todos los importes superiores.<br>La altura se recorta solo para el dibujo.','Open-ended: includes all higher amounts.<br>Its height is clipped only for drawing.')}`:''}${b.sourceBands.length>1?`<br>${t('Suma exacta de','Exact sum of')} ${b.sourceBands.length} ${t('tramos publicados completos','whole published brackets')}.`:''}`;
    };
    const series=groups.map((g,index)=>({name:g.name,type:'custom',xAxisIndex:index,yAxisIndex:index,dimensions:['share','lower','display_upper'],encode:{x:0,y:[1,2]},
      renderItem:(params,api)=>{
        const d=g.bands[params.dataIndex],open=d.upper===null;
        const a=api.coord([0,api.value(1)]),b=api.coord([api.value(0),api.value(2)]);
        const rect={x:a[0],y:Math.min(a[1],b[1]),width:b[0]-a[0],height:Math.abs(b[1]-a[1])};
        const children=[{type:'rect',shape:rect,style:{fill:g.color,opacity:.84,stroke:'#FAFAF7',lineWidth:.35},emphasis:{style:{opacity:1,stroke:ink,lineWidth:1}}}];
        if(rect.height>=18&&(open||rect.width>=43))children.push({type:'text',silent:true,style:{text:open?`${percent(d.share,2)} · ≥${euros(d.lower)}`:`${f(api.value(0),1)} %`,x:open?rect.x+rect.width+5:rect.x+rect.width-5,y:rect.y+rect.height/2,align:open?'left':'right',verticalAlign:'middle',fill:open?ink:'#FFFFFF',fontSize:narrow?9:11}});
        return{type:'group',children};
      },data:g.bands.map(b=>({...b,value:[b.share*100,b.lower,b.upper===null?ctx.cap:b.upper],displayUpper:b.upper===null?ctx.cap:b.upper,group:`${g.name} · ${g.description}`}))}));
    const xAxis=index=>({...ctx.axis,type:'value',gridIndex:index,min:0,max:shareMaximum,splitNumber:narrow?2:3,name:t('% en cada tramo','% in each bracket'),nameLocation:'middle',nameGap:29,nameTextStyle:{fontSize:narrow?9:11},axisLabel:{color:muted,fontSize:narrow?9:11,formatter:v=>`${f(v)} %`}});
    const yAxis=index=>({...ctx.axis,type:'value',gridIndex:index,min:0,max:ctx.cap,inverse:true,interval:20000,name:index===0?unit():'',nameGap:15,nameTextStyle:{fontSize:narrow?10:12},axisLabel:{show:index===0,color:muted,fontSize:narrow?9:11,formatter:v=>`${short(v)} €`},axisLine:{show:false},splitLine:{show:true,lineStyle:{color:theme.grid||'#DFE4DF'}}});
    ctx.chart('chart-cdf',{animation:false,grid:positions.map(x=>({left:x,width:panel,top:88,bottom:62})),title:groups.map((g,index)=>({text:g.name,subtext:g.description.replace(' · ','\n'),left:positions[index],top:0,textStyle:{fontSize:narrow?13:16,color:ink},subtextStyle:{fontSize:narrow?9:11,color:muted,lineHeight:15}})),xAxis:[xAxis(0),xAxis(1)],yAxis:[yAxis(0),yAxis(1)],tooltip:{trigger:'item',confine:true,formatter:tooltip},series
    },groups.flatMap(g=>g.bands.map(b=>({año:ctx.year,colectivo:`${g.name} · ${g.description}`,desde_euros_anuales:b.lower,hasta_euros_anuales:b.upper,proporción:b.share,tramo_abierto:b.upper===null,tramos_originales_agrupados:b.sourceBands.length,límite_del_dibujo_euros:ctx.cap,unidad:unit(),precios:t('euros nominales','nominal euros'),fuente:ctx.sourceNames(g.rows)}))));
  }

  function renderFlows(ctx) {
    useLanguage(ctx);
    const {chart,emptyChart,note,setText,sourceNames,axis}=ctx,years=Array.from({length:13},(_,i)=>2013+i);
    const pool=list(D.flows).filter(r=>Number(r.year)>=2013&&Number(r.year)<=2025&&(!r.system||r.system==='ss')&&(!r.type||r.type==='retirement')&&(!r.regime||r.regime==='all'));
    const missing=years.filter(year=>!pool.some(r=>Number(r.year)===year));
    setText('flows-coverage',t('Seguridad Social contributiva · jubilación · todos los regímenes. Serie anual 2013–2025; cuantías anualizadas en euros nominales.','Contributory Social Security · retirement · all regimes. Annual series, 2013–2025; annualised amounts in nominal euros.')+(missing.length?` ${t('Sin observaciones en','No observations for')} ${missing.join(', ')}; ${t('no se representan como cero','not shown as zero')}.`:''));
    setText('flows-description',t('Cada año empiezan a cobrarse nuevas pensiones y otras dejan de pagarse. Las cuantías de unas y otras son diferentes.','Each year, new pensions begin and others stop being paid. Their average amounts differ.'));
    const rows=years.map(year=>{const r=pool.find(item=>Number(item.year)===year);return{año:year,altas:number(r?.entries),bajas:number(r?.exits),cuantía_altas_euros:number(r?.entry_mean_annual),cuantía_bajas_euros:number(r?.exit_mean_annual),sistema:label(systemLabels,'ss'),tipo:label(typeLabels,'retirement'),unidad_cuantía:unit(),precios:t('euros nominales','nominal euros')};});
    if(!pool.length){emptyChart('chart-flows',t('No hay altas y bajas verificadas para esta selección. Su ausencia no se interpreta como cero.','No verified entries and exits are available. Missing values do not mean zero.'));return;}
    const entryColor=theme.flows?.entries||systemColors.ss,exitColor=theme.flows?.exits||salaryColor;
    chart('chart-flows',{grid:{left:75,right:85,top:80,bottom:55},legend:{top:0,type:'scroll',textStyle:{fontSize:11}},xAxis:{...axis,type:'category',data:years.map(String)},
      yAxis:[{...axis,type:'value',name:t('Número de pensiones','Number of pensions'),axisLabel:{color:muted,formatter:short}},{...axis,type:'value',name:t('Cuantía media · €/año','Average amount · €/year'),axisLabel:{color:muted,formatter:short},splitLine:{show:false}}],
      tooltip:{trigger:'axis',confine:true,formatter:ps=>`<strong>${esc(ps[0]?.axisValue)}</strong><br>${ps.map(p=>`${p.marker}${esc(p.seriesName)}: ${finite(p.value)?`${f(p.value)} ${p.seriesIndex<2?t('pensiones','pensions'):unit()}`:t('No disponible','Unavailable')}`).join('<br>')}`},
      series:[{name:t('Altas','Entries'),type:'bar',data:rows.map(r=>r.altas),itemStyle:{color:entryColor,opacity:.65}},{name:t('Bajas','Exits'),type:'bar',data:rows.map(r=>r.bajas),itemStyle:{color:exitColor,opacity:.65}},{name:t('Cuantía media de altas','Average entry amount'),type:'line',yAxisIndex:1,symbol:'circle',data:rows.map(r=>r.cuantía_altas_euros),itemStyle:{color:entryColor},lineStyle:{width:2.5}},{name:t('Cuantía media de bajas','Average exit amount'),type:'line',yAxisIndex:1,symbol:'diamond',data:rows.map(r=>r.cuantía_bajas_euros),itemStyle:{color:exitColor},lineStyle:{width:2.5}}]
    },rows);
    note('chart-flows',`2013–2025 · ${t('Seguridad Social contributiva, jubilación, todos los regímenes. Altas iniciales y bajas definitivas anuales. Las cuantías son medias anualizadas, no los ingresos cobrados durante el año de alta o baja. Hasta 2020 se ponderan las cuantías mensuales por el número de altas o bajas; desde 2021 se utilizan los acumulados y medias anuales publicados.','Contributory Social Security, retirement, all regimes. Annual initial entries and definitive exits. Amounts are annualised averages, not income actually received during the entry or exit year. Through 2020, monthly amounts are weighted by entry or exit counts; from 2021, published annual totals and averages are used.')} ${t('Fuente','Source')}: ${sourceNames(pool)}.`);
  }
  window.PensionPanels={renderPensions,renderMix,renderShares,renderDistribution,renderFlows};
})();
