/* Static narrative report. Source amounts remain annual euros; the allocation
   study has its own fixed 2018/2024 perimeter and explicit 2024 price basis. */
(() => {
  'use strict';
  const D = window.PENSION_DATA || {}, T = window.PENSION_THEME;
  const list = value => Array.isArray(value) ? value : [];
  const finite = value => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value));
  const number = value => finite(value) ? Number(value) : null;
  const annual = list(D.annual).map(r => ({...r,year:Number(r.year)}));
  const salaries = list(D.salaries).map(r => ({...r,year:Number(r.year),bands:list(r.bands)}));
  const finance = list(D.finance).map(r => ({...r,year:Number(r.year)}));
  const sourceMap = new Map(list(D.sources).map(r => [r.id,r]));
  const charts = new Map(), visibleRows = new Map();
  const $ = id => document.getElementById(id);
  const esc = text => String(text ?? '').replace(/[&<>"']/g,c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const f = (v,digits=0) => finite(v) ? Number(v).toLocaleString(locale(),{maximumFractionDigits:digits,minimumFractionDigits:digits}) : t('No disponible','Unavailable');
  const short = v => !finite(v) ? '—' : Math.abs(v)>=1e9 ? f(v/1e9,1)+t(' mil M','bn') : Math.abs(v)>=1e6 ? f(v/1e6,1)+t(' M','m') : Math.abs(v)>=1e3 ? f(v/1e3)+t(' mil','k') : f(v);
  const percent = (v,digits=1) => finite(v) ? f(100*v,digits)+t(' %','%') : t('No disponible','Unavailable');
  const systemLabels = {ss:'SS contributiva',pnc:'No contributivas',cp:'Clases Pasivas',all:'Todos los sistemas'};
  const regimeLabels = {all:'Todos los regímenes',none:'Sin régimen',general:'Régimen General',self_employed:'Autónomos',sea:'Trabajadores del Mar',coal_mining:'Minería del Carbón',sovi:'SOVI',work_accidents:'Accidentes de trabajo y enfermedades profesionales',occupational_disease:'Enfermedades profesionales',agrarian:'Agrario',household_employees:'Empleados de hogar',other:'Otros regímenes'};
  const typeLabels = {all:'Todas las pensiones',retirement:'Jubilación',disability:'Incapacidad',widowhood:'Viudedad',orphanhood:'Orfandad',family_favour:'Favor de familiares',orphanhood_family_favour:'Orfandad y favor de familiares',survivors:'Familiares / supervivencia',other:'Otras pensiones y prestaciones',special_other:'Especiales y otras'};
  const colors = {pension:T.systems.ss,salary:T.salary,cp:T.systems.cp,pnc:T.systems.pnc,count:T.factors.count,revaluation:T.factors.revaluation,other:T.factors.substitution,ink:T.ink,muted:T.muted,grid:T.grid};
  const palette = [...Object.values(T.systems),T.salary,T.salaryFull,T.total];
  const enLabels={
    ss:'Contributory Social Security',pnc:'Non-contributory pensions',cp:'Clases Pasivas',none:'No scheme',general:'General Scheme',self_employed:'Self-employed',sea:'Maritime workers',coal_mining:'Coal mining',sovi:'SOVI',work_accidents:'Work accidents and occupational illnesses',occupational_disease:'Occupational illnesses',agrarian:'Agriculture',household_employees:'Domestic workers',retirement:'Retirement',disability:'Disability',widowhood:'Survivor pension',orphanhood:'Orphan pension',family_favour:'Family benefit',orphanhood_family_favour:'Orphans and other family benefits',survivors:'Survivor and family pensions',special_other:'Special and other pensions'
  };
  const label = (map,key) => state.lang==='es' ? map[key] || String(key || 'Sin detalle')
    : key==='all' ? (map===systemLabels?'All systems':map===regimeLabels?'All schemes':'All pensions')
    : key==='other' ? (map===regimeLabels?'Other schemes':'Other pensions and benefits')
    : enLabels[key] || String(key || 'No detail');
  const sum = (rows,key) => rows.length && rows.every(r => finite(r[key])) ? rows.reduce((a,r) => a+Number(r[key]),0) : null;
  const unique = values => [...new Set(values)];
  const orderedYears = rows => unique(rows.map(r => Number(r.year)).filter(y => y>=2013 && y<=2100)).sort((a,b)=>a-b);
  const bridgeFor = year => list(D.comparison_bridge).find(r => Number(r.year)===Number(year));
  const reportYear = 2025, historyStart = 2013;
  const pensionYears = orderedYears(annual).filter(y => y <= reportYear);
  const pensionBandYears=new Set(list(D.distributions).filter(r=>r.system==='ss'&&r.regime==='general'&&r.type==='retirement').map(r=>Number(r.year)));
  const distributionYear=orderedYears(salaries.filter(r=>r.jornada==='all'&&r.bands.length&&pensionBandYears.has(r.year))).at(-1);
  const pageLanguage=document.documentElement.lang==='en'?'en':'es';
  const defaults = {lang:pageLanguage,section:'compare',compositionYear:reportYear,pensionShareYear:reportYear,system:'all',regime:'all',type:'all',metric:'count',pensionShareView:'percent',pensionShareType:'all',growthSystem:'all',growthType:'all',growthUnit:'euros',financePeriod:'endpoints',financeMoney:'nominal'};
  const state = {...defaults};
  const t=(es,en)=>state.lang==='en'?en:es;
  const locale=()=>t('es-ES','en-GB');
  const localizedNodes=[];
  function registerTranslations() {
    for(const [attribute,dataKey] of [[null,'en'],['aria-label','enAriaLabel'],['title','enTitle']]) {
      const suffix=attribute?'-'+attribute:'';
      document.querySelectorAll('[data-en'+suffix+']').forEach(node=>{
        localizedNodes.push({node,attribute,es:attribute?node.getAttribute(attribute):node.textContent,en:node.dataset[dataKey]});
      });
    }
  }
  let appliedLanguage;
  function applyLanguage() {
    if(appliedLanguage===state.lang)return;
    appliedLanguage=state.lang;
    document.documentElement.lang=state.lang;
    document.title=t('Pensiones en España','Pensions in Spain');
    for(const {node,attribute,es,en} of localizedNodes) {
      const value=t(es,en);
      if(attribute)node.setAttribute(attribute,value);
      else node.textContent=value;
    }
    renderSources();
  }

  const sections = ['compare','overview','pensions','distribution','flows','evolution','finance'];
  const allowed = {lang:['es','en'],section:sections,system:['all','ss','pnc','cp'],type:Object.keys(typeLabels),metric:['count','spend'],pensionShareView:['percent','absolute'],pensionShareType:['all','retirement'],growthSystem:['all','ss','pnc','cp'],growthType:['all','retirement'],growthUnit:['euros','percent'],financePeriod:['endpoints','all'],financeMoney:['nominal','real']};
  const selectControls = {'composition-year':['compositionYear','pensions'],'pension-share-year':['pensionShareYear','pensions'],'pension-system':['system','pensions'],'pension-regime':['regime','pensions'],'pension-type':['type','pensions'],'growth-system':['growthSystem','evolution'],'growth-type':['growthType','evolution']};
  const cpi = new Map(list(D.cpi).map(r=>[Number(r.year),r]));
  const sourceNames = rows => unique(rows.flatMap(r=>String(r.source||'').split(/[;|]/)).filter(Boolean)).map(id=>sourceMap.get(id)?.name||id).join('; ');
  function setText(id,value) { if($(id)) $(id).textContent=value; }
  const announce = value => setText('dashboard-status',value);
  function note(id,value) { const node=document.querySelector(`[data-note="${id}"]`); if(node) node.textContent=value; }
  function kpis(id,items) {
    const node=$(id);if(!node)return;node.style.setProperty('--kpi-count',Math.min(4,items.length));
    node.replaceChildren(...items.map(item=>{const article=document.createElement('article');article.className='kpi';for(const key of ['label','value','detail']){const p=document.createElement('p');p.className='kpi-'+key;p.textContent=item[key]||'';article.append(p);}return article;}));
  }
  // Select one level of each hierarchy, never both aggregate and component rows.
  function pensionRows(year, filter = {}, detail = false) {
    const system = filter.system || 'all', regime = filter.regime || 'all', type = filter.type || 'retirement';
    let pool = annual.filter(r => r.year === Number(year) && (system === 'all' || r.system === system));
    const result = [];
    for (const sys of unique(pool.map(r => r.system))) {
      let rows = pool.filter(r => r.system === sys);
      if (regime !== 'all') rows = rows.filter(r => r.regime === regime);
      else if (detail !== true && rows.some(r => r.regime === 'all')) rows = rows.filter(r => r.regime === 'all');
      else if (detail === true && rows.some(r => !['all', 'none', null, undefined].includes(r.regime))) rows = rows.filter(r => r.regime !== 'all');
      for (const reg of unique(rows.map(r => r.regime))) {
        let items = rows.filter(r => r.regime === reg);
        if (type !== 'all') items = items.filter(r => r.type === type);
        else if (!detail && items.some(r => r.type === 'all')) items = items.filter(r => r.type === 'all');
        else if (items.some(r => r.type !== 'all')) items = items.filter(r => r.type !== 'all');
        const seen = new Set();
        for (const row of items) {
          const key = `${row.system}|${row.regime}|${row.type}`;
          if (!seen.has(key)) { seen.add(key); result.push(row); }
        }
      }
    }
    return result;
  }
  function pensionSummary(rows) {
    const count = sum(rows, 'count');
    const means = rows.length && rows.every(r => finite(r.count) && finite(r.mean_annual)) ? rows.reduce((a, r) => a + Number(r.count) * Number(r.mean_annual), 0) : null;
    return { count, spend: sum(rows, 'spend'), mean: finite(count) && count > 0 && finite(means) ? means / count : null };
  }

  const selectedFilter = () => ({system:state.system,regime:state.regime,type:state.type});
  function setOptions(id,items,value) { const node=$(id);if(!node)return;node.replaceChildren(...items.map(item=>{const o=document.createElement('option');o.value=String(item.value);o.textContent=item.label;o.disabled=Boolean(item.disabled);return o;}));node.value=String(value); }
  function readHash() {
    const raw=location.hash.slice(1),params=new URLSearchParams(raw);
    const requestedLanguage=new URLSearchParams(location.search).get('lang');
    if(['es','en'].includes(requestedLanguage))state.lang=requestedLanguage;
    if(sections.includes(raw) || raw==='definitions' || raw==='methodology') {state.section=raw;return;}
    const legacy=params.get('tab');
    if(legacy) state.section=legacy==='salaries'?'distribution':sections.includes(legacy)?legacy:state.section;
    for(const [key,choices] of Object.entries(allowed))if(choices.includes(params.get(key)))state[key]=params.get(key);
    if(['definitions','methodology'].includes(params.get('section'))) state.section=params.get('section');
    for(const key of ['compositionYear','pensionShareYear']) {
      const year=Number(params.get(key) || params.get('year'));
      if(pensionYears.includes(year))state[key]=year;
    }
    if(!params.has('financeMoney') && params.get('money')==='real') state.financeMoney='real';
    const regimes=unique(annual.map(r=>r.regime));
    if(regimes.includes(params.get('regime')))state.regime=params.get('regime');
    const chartSection=chartFromLink()?.closest('[data-section]')?.dataset.section;
    if(chartSection)state.section=chartSection;
  }
  function saveState(anchor) {
    const url=new URL(location.href);
    url.searchParams.delete('lang');
    if(anchor!==undefined)url.hash=anchor;
    else if(url.hash.includes('='))url.hash=chartFromLink()?.id||(state.section==='compare'?'':state.section);
    history.replaceState({...history.state,pensions:{...state}},'',url);
  }
  function syncIndex() {document.querySelectorAll('[data-section-link]').forEach(a=>{if(a.dataset.sectionLink===(state.section==='definitions'?'overview':state.section))a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}
  function syncControls(reason='') {
    const years=[...pensionYears].reverse().map(y=>({value:y,label:String(y)}));
    for(const [id,key] of [['composition-year','compositionYear'],['pension-share-year','pensionShareYear']])setOptions(id,years,state[key]);
    const regimes=unique(annual.filter(r=>r.system==='ss'&&r.year===state.compositionYear).map(r=>r.regime)).filter(r=>r&&r!=='none');
    if(state.system!=='ss'||!regimes.includes(state.regime))state.regime='all';
    setOptions('pension-regime',regimes.map(r=>({value:r,label:label(regimeLabels,r)})),state.regime);
    if($('pension-regime'))$('pension-regime').disabled=state.system!=='ss';
    const types=unique(annual.filter(r=>r.year===state.compositionYear&&(state.system==='all'||r.system===state.system)).map(r=>r.type));
    if(!types.includes(state.type))state.type='all';
    setOptions('pension-type',Object.keys(typeLabels).filter(t=>types.includes(t)).map(t=>({value:t,label:label(typeLabels,t)})),state.type);
    for(const [id,[key]] of Object.entries(selectControls))if($(id))$(id).value=state[key];
    document.querySelectorAll('button[data-control]').forEach(button=>button.setAttribute('aria-pressed',String(state[button.dataset.control]===button.dataset.value)));
    syncIndex();
    if(reason)announce(reason);
  }
  const englishColumns={
    año:'Year',
    sistema:'System',
    régimen:'Scheme',
    colectivo:'Group',
    prestación:'Benefit',
    tipo:'Type',
    media_euros:'Mean (€)',
    desde_euros_anuales:'Annual lower bound (€)',
    hasta_euros_anuales:'Annual upper bound (€)',
    proporción:'Share',
    tramo:'Band',
    tramo_original:'Published band',
    límite_superior_abierto:'Open upper bound',
    tramo_abierto:'Open-ended bracket',
    proporción_mínima:'Minimum share',
    proporción_máxima:'Maximum share',
    cola_acumulada:'Combined upper tail',
    origen_desde_euros_anuales:'Original lower bound (€)',
    origen_hasta_euros_anuales:'Original upper bound (€)',
    origen_proporción:'Original share',
    cruza_corte:'Crosses the cutoff',
    número_pensiones:'Number of pensions',
    gasto_anual_euros:'Annual spending (€)',
    en_selección:'Selected',
    proporción_número:'Share of pensions',
    proporción_gasto:'Share of spending',
    altas:'New pensions',
    bajas:'Ended pensions',
    cuantía_altas_euros:'Average new pension (€)',
    cuantía_bajas_euros:'Average ended pension (€)',
    unidad_cuantía:'Amount unit',
    efecto_número:'Number of pensions effect',
    revalorización:'Uprating',
    sustitución_y_otros:'Turnover and other changes',
    cambio_observado:'Observed change',
    cotizaciones:'Contributions',
    transferencias_estado:'State transfers',
    otros_ingresos_corrientes:'Other current income',
    ingresos_corrientes:'Current income',
    pensiones:'Pensions',
    pensiones_no_contributivas:'Non-contributory pensions',
    pensiones_contributivas:'Contributory pensions',
    otros_gastos_corrientes:'Other current expenditure',
    gastos_corrientes:'Current expenditure',
    diferencia_antes_de_transferencias:'Shortfall before transfers',
    saldo_corriente:'Current balance',
    pasivos_financieros_capítulo_9:'Financial liabilities (chapter 9)',
    disposiciones_fondo_reserva:'Reserve Fund withdrawals',
    unidad:'Unit',
    precios:'Prices',
    perímetro:'Scope',
    fuente:'Source',
    método:'Method',
    base_contable:'Accounting basis',
    estado:'Status',
    total:'Total',
    gasto_euros_2024:'Expenditure (2024 €)',
    cuotas_ss_euros_2024:'Social Security contributions (2024 €)',
    mei_euros_2024:'MEI contributions (2024 €)',
    cuotas_cp_euros_2024:'Civil service contributions (2024 €)',
    tasas_y_otros_euros_2024:'Fees and other income (2024 €)',
    transferencias_ss_euros_2024:'Social Security transfers (2024 €)',
    asignación_presupuesto_cp_imputada_euros_2024:'Imputed civil service budget allocation (2024 €)',
    transferencia_pnc_euros_2024:'Non-contributory pension transfers (2024 €)',
    ingresos_euros_2024:'Income (2024 €)',
    gap_contributivo_euros_2024:'Contributory gap (2024 €)',
    gap_contable_euros_2024:'Accounting gap (2024 €)',
    gasto_pnc_euros_2024:'Non-contributory pension expenditure (2024 €)',
    gap_contable_publicado_euros_nominales:'Published accounting gap (nominal €)',
    gap_contributivo_publicado_euros_nominales:'Published contributory gap (nominal €)',
    factor_ipc_a_2024:'CPI factor to 2024',
    versión:'Version'
  };
  function chartTable(id, rows) {
    const chartNode = $(id); if (!chartNode) return;
    let details = $(id + '-table');
    if (!details) {
      details = document.createElement('details'); details.id = id + '-table'; details.className = 'chart-table';
      const caption=document.querySelector(`[data-chart-caption="${id}"]`);
      (caption || chartNode).insertAdjacentElement('afterend', details);
    }
    details.replaceChildren();
    if (!rows.length) { details.hidden = true; return; }
    details.hidden = false;
    const summary = document.createElement('summary'); summary.textContent = t('Ver datos del gráfico','View chart data'); details.append(summary);
    const wrap = document.createElement('div'); wrap.className = 'table-scroll';
    const table = document.createElement('table');
    const keys = unique(rows.flatMap(Object.keys)).filter(k => !k.startsWith('_'));
    const head = document.createElement('thead'), hr = document.createElement('tr');
    for (const key of keys) { const th = document.createElement('th'); th.scope = 'col'; th.textContent = t(key.replace(/_/g,' '),englishColumns[key] || key.replace(/_/g,' ')); hr.append(th); } head.append(hr); table.append(head);
    const body = document.createElement('tbody');
    for (const row of rows) {
      const tr = document.createElement('tr');
      for (const key of keys) {
        const td=document.createElement('td'), value=row[key];
        if(value===null||value===undefined)td.textContent=t('No disponible','Unavailable');
        else if(typeof value==='number')td.textContent=f(value,Number.isInteger(value)?0:3);
        else if(typeof value==='boolean')td.textContent=value?t('Sí','Yes'):'No';
        else td.textContent=String(value);
        tr.append(td);
      }
      body.append(tr);
    }
    table.append(body); wrap.append(table); details.append(wrap);
  }
  function emptyChart(id, message) {
    const node = $(id); if (!node) return;
    const instance = charts.get(id); if (instance) { instance.dispose(); charts.delete(id); }
    node.replaceChildren(); const p = document.createElement('p'); p.className = 'chart-empty'; p.textContent = message; node.append(p);
    visibleRows.set(id, []); chartTable(id, []);
    for (const button of document.querySelectorAll(`[data-export="${id}"]`)) button.disabled = true;
  }
  const axis = { axisLine: { lineStyle: { color: colors.grid } }, axisTick: { show: false }, axisLabel: { color: colors.muted, fontSize: 12 }, splitLine: { lineStyle: { color: colors.grid } } };
  function chart(id, option, rows = []) {
    const node = $(id); if (!node) return;
    if (node.clientWidth === 0) {
      visibleRows.set(id, rows); chartTable(id, rows);
      for (const button of document.querySelectorAll(`[data-export="${id}"]`)) button.disabled = true;
      return;
    }
    if (!window.echarts) { emptyChart(id, t('No se ha podido cargar el motor de gráficos. Los datos siguen disponibles en CSV.','The chart could not load. The data is available in CSV.')); visibleRows.set(id, rows); chartTable(id, rows); return; }
    let instance = charts.get(id);
    if (!instance) { node.replaceChildren(); instance = echarts.init(node, null, { renderer: 'svg' }); charts.set(id, instance); }
    if (id !== 'chart-cdf' && option.yAxis?.type !== 'category') node.style.height = '';
    if (option.yAxis?.type === 'category') {
      const narrow = node.clientWidth < 540;
      const count = list(option.yAxis.data).length;
      const height = Math.max(id === 'chart-means' ? 270 : 310, count * (narrow ? 42 : 32) + 110);
      node.style.height = `${height}px`;
      option.grid = { ...option.grid, left: narrow ? 125 : option.grid?.left || 195, right: id === 'chart-means' && narrow ? 56 : option.grid?.right || 30 };
      option.yAxis.axisLabel = { ...option.yAxis.axisLabel, width: narrow ? 110 : 190, overflow: 'break', lineHeight: 13, fontSize: narrow ? 10 : option.yAxis.axisLabel?.fontSize || 12 };
      if (id === 'chart-means' && narrow) option.series.forEach(series => { if (series.label) series.label = { ...series.label, fontSize: 10 }; });
    }
    const narrowChart = node.clientWidth < 540;
    for (const key of ['xAxis', 'yAxis']) {
      const axes = Array.isArray(option[key]) ? option[key] : option[key] ? [option[key]] : [];
      for (const item of axes) {
        item.axisLabel = { ...item.axisLabel, hideOverlap: true };
        if (item.type === 'value') item.splitNumber = narrowChart ? (key === 'xAxis' ? 3 : 4) : 5;
      }
    }
    instance.setOption({ animationDuration: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 0 : 350, color: palette, textStyle: { fontFamily: 'Geist, sans-serif', color: colors.ink }, aria: { enabled: true, decal: { show: false } }, grid: { left: 76, right: 28, top: 48, bottom: 58, containLabel: false }, tooltip: { trigger: 'axis', confine: true, backgroundColor: '#FAFAF7', borderColor: colors.grid, textStyle: { color: colors.ink }, valueFormatter: value => f(value, 1) }, ...option }, { notMerge: true });
    visibleRows.set(id, rows); chartTable(id, rows);
    for (const button of document.querySelectorAll(`[data-export="${id}"]`)) button.disabled = !rows.length;
  }
  function gapAnnotation(pension,salary,narrow,gap) {
    const ink='#264c63';
    return {type:'custom',data:[0],encode:{x:-1,y:-1},z:7,silent:true,clip:false,tooltip:{show:false},
      renderItem:(_,api)=>{
        const pensionTip=api.coord(narrow?[pension,3]:[3,pension]);
        const salaryTip=api.coord(narrow?[salary,4]:[4,salary]);
        const start=narrow?[salaryTip[0]+5,salaryTip[1]-15]:[salaryTip[0]-6,salaryTip[1]-21];
        const end=narrow?[pensionTip[0]+4,pensionTip[1]+16]:[pensionTip[0]+6,pensionTip[1]-23];
        const midX=(start[0]+end[0])/2,midY=(start[1]+end[1])/2;
        const control=narrow?[midX+10,midY]:[midX,Math.min(start[1],end[1])-24];
        const theta=Math.atan2(end[1]-control[1],end[0]-control[0]);
        const tail=offset=>[end[0]-8*Math.cos(theta+offset),end[1]-8*Math.sin(theta+offset)];
        return {type:'group',children:[
          {type:'bezierCurve',shape:{x1:start[0],y1:start[1],x2:end[0],y2:end[1],cpx1:control[0],cpy1:control[1]},style:{stroke:ink,lineWidth:1.7,fill:null}},
          {type:'polyline',shape:{points:[tail(.55),end,tail(-.55)]},style:{stroke:ink,lineWidth:1.7,fill:null,lineCap:'round',lineJoin:'round'}},
          {type:'text',style:{x:narrow?control[0]-13:control[0],y:narrow?midY:control[1]+5,text:percent(gap/salary)+t(' menos',' lower'),fill:ink,align:narrow?'right':'center',verticalAlign:'bottom',fontSize:narrow?13:17,fontStyle:'italic',fontFamily:'Bradley Hand, Segoe Print, cursive'}}
        ]};
      }};
  }

  function renderCompare() {
    const row=bridgeFor(reportYear);
    const pension=number(row?.rg_cp_retirement_mean), salary=number(row?.salary_adjusted_all);
    const gap=finite(pension)&&salary>0?salary-pension:null;
    setText('compare-ratio',finite(gap)?percent(gap/salary):'—');
    const stages=[
      ['ss_all_mean',t('Todas las pensiones\nSS contributiva','All contributory\nSocial Security pensions'),T.systems.ss,.53],
      ['ss_retirement_mean',t('Jubilación\nSS contributiva','Social Security\nretirement pensions'),T.systems.ss,.68],
      ['rg_retirement_mean',t('Jubilación\nRégimen General','General Scheme\nretirement pensions'),T.systems.ss,.83],
      ['rg_cp_retirement_mean',t('Jubilación\nRG + Clases Pasivas','Retirement pensions\nGeneral + Clases Pasivas'),T.systems.ss,1],
      ['salary_adjusted_all',t('Salario sin la cotización\ndel trabajador','Wages less employee\ncontributions'),T.salary,1],
      ['salary_gross_all',t('Salario bruto','Gross wages'),T.salary,.65]
    ];
    const unit=t('€/año','€/year');
    const data=stages.map(([key,name,color,opacity])=>({name,value:number(row?.[key]),itemStyle:{color,opacity}}));
    const rows=data.map(({name,value})=>({año:reportYear,colectivo:name.replaceAll('\n',' · '),media_euros:value,unidad:unit,precios:t('euros nominales','nominal euros'),fuente:row?.source||''}));
    const narrow=($('chart-means')?.clientWidth||800)<700;
    const valueAxis={...axis,type:'value',min:0,max:narrow?32000:36000,interval:10000,name:unit,axisLabel:{showMaxLabel:false,formatter:v=>`${short(v)} €`,color:colors.muted}};
    const groupAxis={...axis,type:'category',data:data.map(r=>r.name),inverse:narrow,splitLine:{show:false},axisLabel:{color:colors.ink,fontSize:11,lineHeight:15,interval:0}};
    chart('chart-means',{
      grid:narrow?{left:135,right:56,top:22,bottom:40}:{left:68,right:15,top:35,bottom:75},xAxis:narrow?valueAxis:groupAxis,yAxis:narrow?groupAxis:valueAxis,
      tooltip:{trigger:'item',confine:true,formatter:p=>`<strong>${esc(p.name).replaceAll('\n','<br>')}</strong><br>${f(p.value)} ${unit}`},
      series:[{type:'bar',barMaxWidth:narrow?23:92,data,label:{show:true,position:narrow?'right':'top',fontSize:narrow?10:12,color:colors.ink,formatter:p=>`${f(p.value)} €`}},...(finite(gap)?[gapAnnotation(pension,salary,narrow,gap)]:[])]
    },rows);
    const sources=sourceNames([{source:'ss;mites;cp;ine_eacl;worker_ss_2025'}]);
    note('chart-means',t(
      `2025 · euros nominales al año. Media ponderada por número de pensiones en Régimen General y Clases Pasivas. Salario bruto EACL de todas las jornadas (actividades B–S y transporte marítimo), menos un 6,48 % orientativo: contingencias comunes, desempleo, formación y MEI. El ajuste simplifica topes y tipos por contrato. Fuentes: ${sources}.`,
      `2025 · nominal euros per year. General Scheme and Clases Pasivas pensions are weighted by the number of pensions. Gross EACL wages cover all working hours (sectors B–S and maritime transport), less an illustrative 6.48% for employee social security contributions. The adjustment simplifies ceilings and contract-specific rates. Sources: ${sources}.`
    ));
  }

  function renderOverview() {
    const rows=pensionRows(reportYear,{system:'all',regime:'all',type:'all'}),p=pensionSummary(rows);
    const gdp=list(D.gdp).find(row=>Number(row.year)===reportYear)?.value;
    const gdpShare=finite(p.spend)&&finite(gdp)&&gdp>0?` (${percent(p.spend/gdp)} ${t('del PIB','of GDP')})`:'';
    kpis('overview-kpis',[
      {label:t('Gasto total','Total spending'),value:finite(p.spend)?t(`${f(p.spend/1e9,1)} mil millones de €`,`€${f(p.spend/1e9,1)} billion`)+gdpShare:t('No disponible','Unavailable'),detail:t('Pagados durante 2025','Paid during 2025')},
      {label:t('Número de pensiones','Number of pensions'),value:finite(p.count)?f(p.count/1e6,2)+t(' millones',' million'):t('No disponible','Unavailable'),detail:t('Media de 2025','2025 average')}
    ]);
  }
  function renderGrowth() {
    const years=Array.from({length:reportYear-historyStart},(_,i)=>historyStart+i+1);
    const systems=state.growthSystem==='all'?['ss','cp','pnc']:[state.growthSystem];
    const asPercent=state.growthUnit==='percent';
    const unit=asPercent?'%':t('mil M €','€bn');
    const spending=year=>sum(systems.map(system=>({
      spend:sum(pensionRows(year,{system,regime:'all',type:state.growthType}),'spend')
    })),'spend');
    const rows=years.map(year=>{
      const chosen=list(D.growth).filter(r=>Number(r.year)===year&&r.price==='nominal'&&r.type===state.growthType&&r.regime==='all'&&systems.includes(r.system));
      const complete=systems.every(system=>chosen.some(r=>r.system===system&&finite(r.net)));
      const before=spending(year-1),current=spending(year);
      const scale=asPercent?(before>0?100/before:null):1e-9;
      const value=v=>finite(v)&&finite(scale)?v*scale:null;
      return {año:year,efecto_número:complete?value(sum(chosen,'count_effect')):null,revalorización:complete?value(sum(chosen,'revaluation_effect')):null,sustitución_y_otros:complete?value(sum(chosen,'other_effect')):null,cambio_observado:finite(before)&&finite(current)?value(current-before):null,colectivo:systems.map(s=>label(systemLabels,s)).join(' + '),prestación:label(typeLabels,state.growthType),unidad:unit,precios:t('euros nominales','nominal euros')};
    });
    const factors=[[t('Número de pensiones','Number of pensions'),'efecto_número',T.factors.count],[t('Revalorización de referencia','Benchmark uprating'),'revalorización',T.factors.revaluation],[t('Sustitución y otros cambios','Turnover and other changes'),'sustitución_y_otros',T.factors.substitution]];
    chart('chart-growth',{grid:{left:62,right:20,top:83,bottom:45},legend:{top:0,type:'scroll',textStyle:{fontSize:11}},xAxis:{...axis,type:'category',data:years.map(String)},yAxis:{...axis,type:'value',name:asPercent?t('% del gasto del año anterior','% of previous year’s spending'):t('Cambio anual · mil M €','Annual change · €bn'),axisLabel:{formatter:v=>f(v,1),color:colors.muted}},
      tooltip:{trigger:'axis',confine:true,formatter:ps=>{const r=rows[ps[0]?.dataIndex];return r?`<strong>${r.año}</strong><br>${ps.filter(p=>finite(p.value)).map(p=>`${p.marker}${esc(p.seriesName)}: ${f(p.value,2)} ${unit}`).join('<br>')}${!finite(r.efecto_número)?t('<br>Sin desglose por factores','<br>Breakdown unavailable'):''}`:'';}},
      series:[...factors.map(([name,key,color])=>({name,type:'bar',stack:'growth',data:rows.map(r=>r[key]),itemStyle:{color}})),{name:t('Cambio observado','Observed change'),type:'scatter',symbolSize:8,z:5,data:rows.map(r=>r.cambio_observado),itemStyle:{color:T.ink}}]},rows);
    const missing=rows.filter(r=>!finite(r.efecto_número)).map(r=>r.año);
    setText('growth-coverage',missing.length?t(`En ${missing.join(' y ')} solo se muestra el cambio total porque falta algún dato necesario para el desglose.`,`Only the total change is shown for ${missing.join(' and ')} because some data needed for the breakdown is missing.`):'');
    note('chart-growth',t('El desglose LMDI reparte el cambio observado entre el número de pensiones, la revalorización de referencia y el resto. En la vista porcentual, cada aporte se divide por el gasto del año anterior. Los puntos muestran el cambio total. Para Clases Pasivas en 2019 usamos los doce recuentos mensuales, incluido enero, recuperado del archivo oficial.','The LMDI breakdown allocates the observed change to the number of pensions, benchmark uprating and other changes. The percentage view divides each contribution by previous-year spending. Dots show the total observed change. The 2019 Clases Pasivas figure uses all twelve monthly counts, including January, recovered from the official archive.'));
  }
  function panelContext(scope,year=reportYear) {return {state,year,lang:state.lang,redraw:()=>render('',scope),chart,emptyChart,kpis,note,setText,pensionRows,pensionSummary,selectedFilter,sourceNames,axis};}
  function renderPensions() {
    const ctx=panelContext('pensions');
    window.PensionPanels.renderPensions(ctx);
    window.PensionPanels.renderShares(ctx);
  }
  function renderDistribution() {window.PensionPanels.renderDistribution(panelContext('distribution',distributionYear));}
  function renderFlows() {
    window.PensionPanels.renderFlows(panelContext('flows'));
    const r=list(D.flows).find(r=>Number(r.year)===reportYear);
    setText('flows-takeaway',r&&r.exit_mean_annual>0?t(`En ${reportYear}, la cuantía media de las altas supera a la de las bajas en un ${percent(r.entry_mean_annual/r.exit_mean_annual-1)}.`,`In ${reportYear}, the average new pension was ${percent(r.entry_mean_annual/r.exit_mean_annual-1)} higher than the average pension that ended.`):'');
  }
  function renderFinance() {
    const convert=(value,year)=>{const factor=state.financeMoney==='real'?number(cpi.get(Number(year))?.factor):1;return finite(value)&&finite(factor)?Number(value)*factor:null;};
    const financePrices=()=>state.financeMoney==='real'?t('euros de 2025','2025 euros'):t('euros nominales','nominal euros');
    window.PensionFinance.renderFinance({state,lang:state.lang,finance,financeAccounts:list(D.finance_accounts),cpi:list(D.cpi),money:convert,finite,number,sum,unique,orderedYears,sourceNames,setText,kpis,chart,emptyChart,note,axis,colors,short,percent,priceLabel:financePrices,f,esc});
  }
  function renderSources() {
    const node=$('source-list');if(node)node.replaceChildren(...list(D.sources).filter(s=>!['ine_wage_mass','ine_etcl_2024q4'].includes(s.id)).map(source=>{const p=document.createElement('p');const a=document.createElement('a');a.href=source.url;a.target='_blank';a.rel='noopener';a.textContent=source.name;p.append(a);return p;}));
    document.querySelectorAll('[data-color-system]').forEach(el=>{el.style.backgroundColor=T.systems[el.dataset.colorSystem];});
    const legend=$('type-legend');if(legend)legend.replaceChildren(...['retirement','disability','widowhood','orphanhood','family_favour','survivors','other'].map(type=>{const span=document.createElement('span'),i=document.createElement('i');i.className='swatch';i.style.backgroundColor=T.types[type];span.append(i,document.createTextNode(label(typeLabels,type)));return span;}));
  }
  function render(reason='',scope='all') {
    applyLanguage();
    syncControls(reason);
    const renderers={compare:renderCompare,overview:renderOverview,pensions:renderPensions,distribution:renderDistribution,flows:renderFlows,evolution:renderGrowth,finance:renderFinance};
    if(scope==='all')Object.values(renderers).forEach(fn=>fn());else renderers[scope]?.();
    saveState();
    requestAnimationFrame(()=>charts.forEach((instance,id)=>{if($(id)?.clientWidth>0)instance.resize();}));
  }
  function blobDownload(blob, filename) {
    const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  function csvText(rows) {
    const keys = unique(rows.flatMap(Object.keys));
    const cell = value => {
      if (value === null || value === undefined) return '';
      let text = typeof value === 'object' ? JSON.stringify(value) : String(value);
      if (typeof value === 'string' && /^[=+\-@]/.test(text)) text = "'" + text;
      return '"' + text.replace(/"/g, '""') + '"';
    };
    return '\uFEFF' + [keys.map(cell).join(';'), ...rows.map(row => keys.map(k => cell(row[k])).join(';'))].join('\r\n');
  }
  function exportCSV() {

    const rows = [];
    for (const [id, data] of visibleRows) if ($(id)) rows.push(...data.map(r => ({ gráfico: id, ...r })));
    if (!rows.length) { announce(t('No hay datos disponibles para descargar.','No data is available to download.')); return; }
    blobDownload(new Blob([csvText(rows)], { type: 'text/csv;charset=utf-8' }), `pensiones-informe.csv`);
    announce('CSV descargado con los datos del informe, sus unidades y cobertura.');
  }
  async function exportChart(id,format) {
    const instance = charts.get(id); if (!instance) return;
    const rawSVG = instance.renderToSVGString ? instance.renderToSVGString() : $(id)?.querySelector('svg')?.outerHTML;
    if (!rawSVG) { announce('Este gráfico no puede exportarse en el navegador actual.'); return; }
    const width = instance.getWidth(), plotHeight = instance.getHeight();
    const heading = $(id)?.closest('figure')?.querySelector('h3')?.textContent || 'Pensiones y salarios';
    const caption = document.querySelector(`[data-note="${id}"]`)?.textContent || `${reportYear} · euros nominales`;
    const wrapWords = (text, max) => {
      const result = []; let line = '';
      for (const word of text.split(/\s+/)) { if ((line + ' ' + word).length > max && line) { result.push(line); line = word; } else line += (line ? ' ' : '') + word; }
      if (line) result.push(line); return result;
    };
    const headingLines = wrapWords(heading, Math.max(20, Math.floor(width / 11)));
    const captionLines = wrapWords(caption, Math.max(28, Math.floor(width / 6.1)));
    const headerHeight = 25 + headingLines.length * 23;
    const height = headerHeight + plotHeight + 30 + captionLines.length * 15;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="#fffdf7"/>${headingLines.map((line, i) => `<text x="15" y="${25 + i * 23}" font-family="Arial,sans-serif" font-size="19" font-weight="600" fill="${colors.ink}">${esc(line)}</text>`).join('')}${rawSVG.replace(/<svg\b/, `<svg y="${headerHeight}"`)}${captionLines.map((line, i) => `<text x="15" y="${headerHeight + plotHeight + 20 + i * 15}" font-family="Arial,sans-serif" font-size="11" fill="#55594f">${esc(line)}</text>`).join('')}</svg>`;
    const year = $(id)?.closest('#distribution') ? distributionYear : id==='chart-pension-mix'?state.compositionYear:id==='chart-pension-shares'?state.pensionShareYear:reportYear;
    const financeYears=state.financePeriod==='all'?'2013-2025':'2018-2025';
    const title = id==='chart-finance'?'chart-finance-2018-2024-euros-2024':id==='chart-finance-official'?`${id}-${financeYears}-${state.financeMoney}`:`${id}-${year}`;
    if (format === 'svg') { blobDownload(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), title + '.svg'); return; }
    const svgURL = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
    try {
      const img = new Image();
      await new Promise((resolve, reject) => { img.onload = resolve; img.onerror = reject; img.src = svgURL; });
      const canvas = document.createElement('canvas'); canvas.width = width * 2; canvas.height = height * 2;
      const ctx = canvas.getContext('2d'); ctx.fillStyle = '#fffdf7'; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('El navegador no generó la imagen');
      blobDownload(blob, title + '.png');
    } catch (error) { announce(t('No se pudo crear el PNG. Selecciona SVG para descargar el gráfico.','The PNG could not be created. Choose SVG to download the chart.')); }
    finally { URL.revokeObjectURL(svgURL); }
  }

  let sharingChart;
  function chartFromLink() {
    const fragment=location.hash.slice(1);
    const id=fragment.includes('=')?new URLSearchParams(fragment).get('chart'):fragment;
    return id&&$(id)?.classList.contains('chart')?$(id):null;
  }
  function hostedEntry(language) {
    const canonical=document.querySelector('link[rel="canonical"]')?.href;
    if(!canonical||location.origin!==new URL(canonical).origin)return null;
    return new URL(language==='en'?'/pensiones/en/':'/pensiones/',canonical);
  }
  function shareUrl(anchor='') {
    const url=hostedEntry(state.lang)||new URL(location.pathname,location.href);
    url.hash=anchor;
    return url;
  }
  function navigateLanguage() {
    const url=hostedEntry(state.lang);
    if(!url||url.pathname===location.pathname)return false;
    const params=new URLSearchParams(state);
    const chart=chartFromLink();
    if(chart?.closest('[data-section]')?.dataset.section===state.section)params.set('chart',chart.id);
    url.hash=params.toString();
    location.replace(url.href);
    return true;
  }
  function showChartShare(id) {
    sharingChart=id;
    const node=$(id);
    const heading=node.closest('figure')?.querySelector('h3')?.textContent || document.title;
    const url=shareUrl(id);
    const publicLink=['https:','http:'].includes(url.protocol)&&!['localhost','0.0.0.0','[::1]'].includes(url.hostname)&&!url.hostname.startsWith('127.');
    const whatsapp=$('chart-share-whatsapp');
    const copy=$('chart-share-copy');
    const input=$('chart-share-url');
    whatsapp.hidden=copy.hidden=!publicLink;
    input.hidden=true;
    input.value=publicLink?url.href:'';
    if(publicLink)whatsapp.href=`https://wa.me/?text=${encodeURIComponent(heading+' · '+url.href)}`;
    else whatsapp.removeAttribute('href');
    setText('chart-share-heading',heading);
    setText('chart-share-note',publicLink?'':t('Puedes guardar la imagen. Los enlaces para otras personas estarán disponibles cuando el informe esté publicado.','You can save the image. Shareable links are available when the report is hosted online.'));
    $('chart-share').showModal();
  }
  function bindChartShare() {
    document.querySelectorAll('[data-export]').forEach(button=>button.addEventListener('click',()=>showChartShare(button.dataset.export)));
    document.querySelectorAll('[data-chart-download]').forEach(button=>button.addEventListener('click',()=>exportChart(sharingChart,button.dataset.chartDownload)));
    $('chart-share-copy').addEventListener('click',async()=>{
      const input=$('chart-share-url');
      try {
        await navigator.clipboard.writeText(input.value);
        setText('chart-share-note',t('Enlace copiado.','Link copied.'));
      } catch {
        input.hidden=false;
        input.select();
        setText('chart-share-note',t('Copia el enlace seleccionado.','Copy the selected link.'));
      }
    });
  }
  function navigateTo(id) {if(!$(id))return;state.section=[...sections,'definitions','methodology'].includes(id)?id:state.section;syncIndex();saveState(id==='compare'?'':id);$(id)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});}
  function setupEvents() {
    for(const [id,[key,scope]] of Object.entries(selectControls))$(id)?.addEventListener('change',e=>{state[key]=key.endsWith('Year')?Number(e.target.value):e.target.value;render('',scope);});
    document.querySelectorAll('button[data-control],button[data-pension-metric]').forEach(button=>button.addEventListener('click',()=>{
      const key=button.dataset.control||'metric';
      const value=button.dataset.value||button.dataset.pensionMetric;
      if(!allowed[key]?.includes(value))return;
      state[key]=value;
      if(key==='lang'&&navigateLanguage())return;
      render('',button.closest('[data-section]')?.dataset.section||'all');
    }));
    document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href').slice(1);if($(id)){e.preventDefault();navigateTo(id);}}));
    $('download-data')?.addEventListener('click',exportCSV);
    $('share-link')?.addEventListener('click',async()=>{
      const url=shareUrl().href;
      try{await navigator.clipboard.writeText(url);announce(t('Enlace del informe copiado.','Report link copied.'));}
      catch{window.prompt(t('Copia el enlace del informe','Copy the report link'),url);}
    });
    bindChartShare();
    document.addEventListener('toggle',e=>{if(e.target instanceof HTMLDetailsElement&&e.target.open&&e.target.querySelector('.chart'))requestAnimationFrame(()=>{const section=e.target.closest('[data-section]')?.dataset.section;render('',section||'all');});},true);
    window.addEventListener('hashchange',()=>{
      readHash();
      if(navigateLanguage())return;
      const target=chartFromLink()||$(state.section);
      render();
      target?.scrollIntoView({block:'start'});
    });
    let resize;window.addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(()=>render(),140);});
    if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{const active=entries.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top)[0];if(active&&state.section!==active.target.id){state.section=active.target.id;syncIndex();}},{rootMargin:'-18% 0px -63% 0px'});document.querySelectorAll('[data-section]').forEach(node=>observer.observe(node));}
  }
  function init() {const hadHash=Boolean(location.hash);Object.assign(state,history.state?.pensions);registerTranslations();readHash();const initial=state.section, target=chartFromLink()||$(initial);if(navigateLanguage())return;applyLanguage();setupEvents();if(!bridgeFor(reportYear)){announce(t('No hay datos anuales compatibles. Revisa el archivo de datos.','Compatible annual data is missing. Check the data file.'));return;}render();document.body.classList.add('ready');if(hadHash&&(initial!=='compare'||target!==$(initial)))Promise.resolve(document.fonts?.ready).then(()=>target?.scrollIntoView({block:'start'}));}
  window.PENSION_DASHBOARD=Object.freeze({pensionRows,pensionSummary,csvText,getState:()=>({...state}),redraw:()=>render()});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
