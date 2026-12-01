"use strict";

const copy = {
  es: {
    title: "Madrid, de urna a urna", kicker: "Madrid · Elecciones generales · 23J y 29N",
    dek: "Cómo han cambiado el voto y la participación en las Elecciones Generales entre 2023 y 2026, sección a sección.",
    original: "Leer Tres urnas, una ciudad ↗", provisional: "29N provisional · Corte del 30 de noviembre de 2026",
    cityTitle: "El cambio en la ciudad", turnoutFact: "Subida de participación", swingFact: "Giro hacia la derecha",
    constituency: "Circunscripción de Madrid · 29N", voteShare: "Voto válido", seats: "Escaños", otherResults: "Otros",
    showDistricts: "Mostrar todos los distritos", hideDistricts: "Mostrar solo cinco distritos",
    distribution: "Dispersión", distributionNote: "Cambio por sección comparable. La caja contiene la mitad central, la marca indica la mediana y los bigotes llegan al mínimo y al máximo.",
    boxLabel: "Mínimo, primer cuartil, mediana, tercer cuartil y máximo",
    mapTitle: "El mapa del cambio", mapIntro: "Selecciona una sección censal para ver cómo votó en las dos elecciones.",
    map: "Mapa electoral de Madrid", mapMetrics: "Variable del mapa", language: "Idioma",
    zoomHint: "Usa dos dedos para acercarte en el móvil, o ⌘/Ctrl + rueda en escritorio.",
    loading: "Cargando las secciones de Madrid…", error: "No se pudieron cargar todos los datos del reportaje.",
    margin: "Bloques 2026", margin2023: "Bloques 2023", swing: "Cambio entre bloques",
    turnout: "Cambio de participación", pp: "PP", psoe: "PSOE", vox: "Vox", alliance: "Sumar → FA + Podemos",
    left: "Izquierda", right: "Derecha", decrease: "Baja", increase: "Sube", noComparison: "Sin comparación",
    arrowSize: "El tamaño indica cuánto cambió el margen.", close: "Cerrar ficha de sección",
    section: "Sección censal", sectionMetric: "Resultado", oldElection: "23J 2023", newElection: "29N 2026",
    change: "Cambio", turnoutRow: "Participación", other: "Otras candidaturas", blank: "Votos en blanco",
    invalid: "Votos nulos", census: "Censo", valid: "Votos válidos", votes: "votos",
    sectionMissing: "La geometría de esta sección no permite una comparación fiable con 2023.",
    cardNote: "Los votos de cada bloque ya incluyen los de sus candidaturas. Los cambios de cuota se expresan en puntos porcentuales.",
    districtTitle: "El margen, distrito a distrito", district: "Distrito",
    districtIntro: "El margen es el porcentaje de la derecha menos el de la izquierda.",
    scatterTitle: "Participación, renta y cambio de voto",
    scatterIntro: "Cada punto es una sección censal. Elige qué resultado analizar y con qué variable compararlo.",
    axisGroup: "Variable horizontal", changeGroup: "Cambio electoral",
    turnoutAxis: "Participación · 23J 2023", turnout2026Axis: "Participación · 29N 2026",
    turnoutDeltaAxis: "Cambio de participación", incomeAxis: "Renta neta por hogar · 2023",
    madrid: "Madrid", madridIncome: "Renta media municipal",
    plotted: (count) => `${count} secciones`,
    blocks: "La izquierda suma PSOE y Sumar en 2023 y PSOE, Frente Amplio y Podemos en 2026. La derecha suma PP y Vox en ambos años, más SALF en 2026. Los porcentajes usan todos los votos válidos, incluidos los blancos. Sumar → FA + Podemos compara dos agrupaciones de candidaturas.",
    incomeNote: "La renta es la media neta anual por hogar del Atlas de renta del INE de 2023, la misma fuente que usa Tres urnas, una ciudad.",
    sourceText: "El recuento municipal del 23J procede de Datos Abiertos de Madrid. El recuento provisional del 29N por sección procede del Ministerio del Interior a través de votomunicipal.es. Los votos y escaños de la circunscripción de Madrid proceden de Política Comparada. El recuento por sección excluye el voto exterior. Geometrías del INE en 2023 y del Ayuntamiento de Madrid en 2026.",
    source2023: "Datos Abiertos de Madrid · 23J", sourceSeats: "Política Comparada · votos y escaños del 29N", incomeSource: "INE · Atlas de renta",
    methodTitle: "Fuentes y método", sources: "Fuentes y método", footerCredit: "Un proyecto de Daniel Almazán.",
    analysis: (s) => `La participación pasó del ${percent(s.city.previous.turnout)} al ${percent(s.city.current.turnout)}. El margen se movió hacia la derecha en ${number(s.rightGains)} secciones comparables y hacia la izquierda solo en ${number(s.leftGains)}.`,
    boundary: (s) => `Comparamos ${number(s.comparable)} de las ${number(s.sections)} secciones de 2026. Se exige el mismo código censal y al menos un ${s.minimumOverlap}% de solapamiento de ambas superficies. Los totales de ciudad y distrito incluyen todas las secciones de cada elección.`,
  },
  en: {
    title: "Madrid, ballot to ballot", kicker: "Madrid · General elections · 2023 and 2026",
    dek: "How voting and turnout changed from 2023 to 2026, census section by census section.",
    original: "Read Three ballots, one city ↗", provisional: "Provisional 2026 results · Snapshot from 30 November 2026",
    cityTitle: "How the city changed", turnoutFact: "Rise in turnout", swingFact: "Shift to the right",
    constituency: "Madrid constituency · 2026", voteShare: "Valid vote", seats: "Seats", otherResults: "Other",
    showDistricts: "Show all districts", hideDistricts: "Show only five districts",
    distribution: "Spread", distributionNote: "Change by comparable census section. The box spans the middle half, the marker is the median, and the whiskers show the minimum and maximum.",
    boxLabel: "Minimum, first quartile, median, third quartile and maximum",
    mapTitle: "Mapping the change", mapIntro: "Select a census section to see how it voted in both elections.",
    map: "Madrid election map", mapMetrics: "Map metric", language: "Language",
    zoomHint: "Pinch with two fingers on mobile, or hold Cmd/Ctrl while scrolling on desktop.",
    loading: "Loading Madrid’s census sections…", error: "Some of the story data could not be loaded.",
    margin: "2026 blocs", margin2023: "2023 blocs", swing: "Change in bloc margin",
    turnout: "Turnout change", pp: "PP", psoe: "PSOE", vox: "Vox", alliance: "Sumar → FA + Podemos",
    left: "Left", right: "Right", decrease: "Down", increase: "Up", noComparison: "No comparison",
    arrowSize: "Arrow size shows how far the margin moved.", close: "Close section results",
    section: "Census section", sectionMetric: "Result", oldElection: "2023", newElection: "2026",
    change: "Change", turnoutRow: "Turnout", other: "Other lists", blank: "Blank ballots",
    invalid: "Invalid ballots", census: "Electorate", valid: "Valid ballots", votes: "votes",
    sectionMissing: "Boundary changes prevent a reliable comparison with 2023 for this section.",
    cardNote: "Bloc totals include the votes of their component lists. Share changes are in percentage points.",
    districtTitle: "The margin, district by district", district: "District",
    districtIntro: "The margin is the right’s vote share minus the left’s.",
    scatterTitle: "Turnout, income and shifts in voting",
    scatterIntro: "Each dot is a census section. Choose the result and the variable to compare it with.",
    axisGroup: "Horizontal axis", changeGroup: "Electoral shift",
    turnoutAxis: "2023 turnout", turnout2026Axis: "2026 turnout", turnoutDeltaAxis: "Turnout change",
    incomeAxis: "Net household income · 2023", madrid: "Madrid", madridIncome: "Municipal mean income",
    plotted: (count) => `${count} census sections`,
    blocks: "The left includes PSOE and Sumar in 2023 and PSOE, Frente Amplio and Podemos in 2026. The right includes PP and Vox in both elections, plus SALF in 2026. Shares use all valid votes, including blank ballots. Sumar → FA + Podemos compares two groupings of electoral lists.",
    incomeNote: "Income is mean annual net household income from Spain’s 2023 INE income atlas, the same source used in Three ballots, one city.",
    sourceText: "Madrid Open Data provides the 2023 municipal-level count. The provisional 2026 results by census section come from Spain’s Ministry of the Interior via votomunicipal.es. Constituency votes and seats for Madrid come from Política Comparada. Section totals exclude overseas votes. Boundaries are from Spain’s INE in 2023 and Madrid City Council in 2026.",
    source2023: "Madrid Open Data · 2023", sourceSections: "Ministry of the Interior · votomunicipal.es", sourceSeats: "Política Comparada · 2026 votes and seats", incomeSource: "INE · Household income atlas",
    methodTitle: "Sources and method", sources: "Sources and method", footerCredit: "A project by Daniel Almazán.",
    analysis: (s) => `Turnout rose from ${percent(s.city.previous.turnout)} to ${percent(s.city.current.turnout)}. The margin moved to the right in ${number(s.rightGains)} comparable sections and to the left in only ${number(s.leftGains)}.`,
    boundary: (s) => `We compare ${number(s.comparable)} of the ${number(s.sections)} sections in 2026. The census code must match and the boundaries must overlap at least ${s.minimumOverlap}% of both areas. City and district totals include all sections in each election.`,
  },
};

const metrics = {
  swing: { property: "margin_change", limit: 15 },
  margin: { property: "left_right_margin_pp", limit: 55, bloc: true },
  margin2023: { property: "prior_margin", limit: 55, bloc: true },
  turnout: { property: "turnout_change", limit: 15 },
  pp: { property: "pp_change", limit: 10 },
  psoe: { property: "psoe_change", limit: 10 },
  vox: { property: "vox_change", limit: 10 },
  alliance: { property: "alliance_change", limit: 10 },
};
const changeKeys = ["swing", "turnout", "pp", "psoe", "vox", "alliance"];
const palette = {
  left: "#ae374d", right: "#216a9d", down: "#b54141", up: "#24734e",
  middle: "#f4e39a", blocMiddle: "#ede9e0", missing: "#caccc4",
};
const byId = (id) => document.getElementById(id);
const dataPath = new URL("./", document.currentScript.src).href;
const state = {
  language: new URLSearchParams(location.search).get("lang") === "en" || document.documentElement.lang === "en" ? "en" : "es",
  metric: "swing", scatter: "swing", axis: "turnoutAxis", section: null, sort: "change", ascending: false, allDistricts: false,
};
const t = () => copy[state.language];
const number = (value, digits = 0) => new Intl.NumberFormat(state.language, {
  maximumFractionDigits: digits, useGrouping: "always",
}).format(value);
const percent = (value) => number(value, 1) + (state.language === "es" ? " %" : "%");
const signed = (value, digits = 1) => (value > 0 ? "+" : "") + number(Object.is(value, -0) ? 0 : value, digits);
const points = (value) => signed(value) + " pp";
const margin = (result) => result.right - result.left;
const escape = (text) => String(text).replace(/[&<>"']/g, (character) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
const currency = (value) => new Intl.NumberFormat(state.language, {
  style: "currency", currency: "EUR", maximumFractionDigits: 0,
}).format(value);

let geometry, sections, summary, map, plotPoints = [];
let layersReady = false;
let swingPoints = [];
let mapLoaded = false;
let failed = false;

function buttonGroup(id, keys, key, callback) {
  const group = byId(id);
  for (const value of keys) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.value = value;
    button.addEventListener("click", () => { state[key] = value; callback(); });
    group.append(button);
  }
}

function updateButtons(id, current) {
  for (const button of byId(id).children) {
    const value = button.dataset.value;
    const partyChange = id === "metrics" && ["pp", "psoe", "vox", "alliance"].includes(value);
    button.textContent = partyChange ? `${t().change} · ${t()[value]}` : t()[value];
    button.setAttribute("aria-pressed", String(value === current));
  }
}

function applyMapMetric() {
  updateButtons("metrics", state.metric);
  const metric = metrics[state.metric];
  const isSwing = state.metric === "swing";
  const [low, middle, high] = metric.bloc
    ? [palette.left, palette.blocMiddle, palette.right] : [palette.down, palette.middle, palette.up];
  if (layersReady) {
    const property = ["get", metric.property];
    const fills = isSwing
      ? ["case", ["==", property, null], palette.missing, "rgba(246,244,237,0)"]
      : ["case", ["==", property, null], palette.missing,
        ["interpolate", ["linear"], ["number", property, 0], -metric.limit, low, 0, middle, metric.limit, high]];
    map.setPaintProperty("voting", "fill-color", fills);
    byId("swing-arrows").hidden = !isSwing;
    drawArrows();
  }
  const missing = `<span class="missing-key"><i></i>${t().noComparison}</span>`;
  byId("legend").innerHTML = isSwing
    ? `<div class="arrows-key"><span><b class="left">↖</b> ${t().left}</span><span><b class="right">↗</b> ${t().right}</span><small>${t().arrowSize}</small></div>${missing}`
    : `<span>${t()[state.metric]}</span><div class="gradient-bar" style="--legend-gradient:linear-gradient(90deg,${low},${middle},${high})"></div><div class="gradient-labels"><span>${metric.bloc ? t().left : t().decrease} · −${metric.limit}</span><span>${metric.bloc ? t().right : t().increase} · +${metric.limit} pp</span></div>${state.metric === "margin" ? "" : missing}`;
}

const partyColors = {
  pp: "#169bd5", psoe: "#d62e3f", vox: "#56973e", sumar: "#d84d94",
  fa: "#ba407b", podemos: "#703a96", salf: "#a46c38", other: "#7f8581",
};
const partyLabels = { pp: "PP", psoe: "PSOE", vox: "Vox", fa: "FA" };

function gauge(label, value, kind, before, after) {
  const limit = 15;
  const angle = 90 * Math.max(-1, Math.min(1, value / limit));
  return `<figure class="city-gauge gauge-${kind}">
    <figcaption>${label}</figcaption>
    <div class="gauge-visual" aria-hidden="true">
      <div class="gauge-arc"></div><i class="gauge-needle" style="--angle:${angle}deg"></i><i class="gauge-hub"></i>
    </div>
    <div class="gauge-ticks" aria-hidden="true"><span>−${limit}</span><span>0</span><span>+${limit} pp</span></div>
    <strong>${points(value)}</strong>
    <p>${before} <span aria-hidden="true">→</span> ${after}</p>
  </figure>`;
}

function renderSummary() {
  if (!summary) return;
  const current = summary.city.current;
  const previous = summary.city.previous;
  byId("city-gauges").innerHTML =
    gauge(t().turnoutFact, current.turnout - previous.turnout, "turnout", percent(previous.turnout), percent(current.turnout)) +
    gauge(t().swingFact, margin(current) - margin(previous), "swing", points(margin(previous)), points(margin(current)));
  byId("constituency-results").innerHTML = summary.constituency.map(({ id, share, seats }) =>
    `<div class="constituency-row" style="--party-color:${partyColors[id]}">
      <strong>${partyLabels[id] ?? t().otherResults}</strong>
      <div class="constituency-vote"><div class="constituency-track" aria-hidden="true"><i style="width:${share}%"></i></div><span>${percent(share)}</span></div>
      <div class="seat-group"><span class="seat-count">${seats}<span class="sr-only"> ${t().seats.toLowerCase()}</span></span><span class="seat-dots" aria-hidden="true">${"<i></i>".repeat(seats)}</span></div>
    </div>`).join("");
  byId("city-analysis").textContent = t().analysis(summary);
  byId("boundary-note").textContent = t().boundary(summary);
}

function districtBox(distribution, limit) {
  const { min, lower, median, upper, max } = distribution;
  const position = (value) => 50 + 50 * value / limit;
  const label = `${t().boxLabel} · ${[min, lower, median, upper, max].map(points).join(" / ")}`;
  return `<span class="district-box" role="img" tabindex="0" aria-label="${label}" title="${label}"
    style="--min:${position(min)}%;--max:${position(max)}%;--q1:${position(lower)}%;--q3:${position(upper)}%;--median:${position(median)}%">
    <i class="box-zero"></i><i class="box-range"></i><i class="box-middle"></i><i class="box-median"></i></span>`;
}

function renderDistricts() {
  if (!summary) return;
  const value = (row) => state.sort === "change"
    ? margin(row.current) - margin(row.previous) : margin(row[state.sort]);
  const alphabetic = (a, b) => a.district.localeCompare(b.district, state.language);
  const direction = state.ascending ? 1 : -1;
  const districts = [...summary.districts].sort((a, b) =>
    direction * (state.sort === "district" ? alphabetic(a, b) : value(a) - value(b)) || alphabetic(a, b));
  const limit = Math.ceil(Math.max(...districts.flatMap(({ swingDistribution }) =>
    [Math.abs(swingDistribution.min), Math.abs(swingDistribution.max)])) / 5) * 5;
  const shown = state.allDistricts ? districts : districts.slice(0, 5);
  byId("district-table").innerHTML = shown.map(({ district, previous, current, swingDistribution }) =>
    `<tr><th scope="row">${escape(district)}</th>${[margin(previous), margin(current), margin(current) - margin(previous)]
      .map((item) => `<td class="${item > 0 ? "right" : item < 0 ? "left" : ""}">${points(item)}</td>`).join("")}<td class="distribution-col">${districtBox(swingDistribution, limit)}</td></tr>`).join("");
  const toggle = byId("toggle-districts");
  toggle.textContent = state.allDistricts ? t().hideDistricts : t().showDistricts;
  toggle.setAttribute("aria-expanded", String(state.allDistricts));
  for (const button of document.querySelectorAll("[data-sort]")) {
    if (button.dataset.sort === state.sort) button.parentElement.setAttribute("aria-sort", state.ascending ? "ascending" : "descending");
    else button.parentElement.removeAttribute("aria-sort");
  }
}

function renderSection() {
  const card = byId("section-card");
  const data = sections?.[state.section];
  card.hidden = !data;
  if (!data) return;
  const rows = [
    ["cast", t().turnoutRow, "primary"], ["left", t().left, "primary"], ["right", t().right, "primary"],
    ["pp", "PP", "divider"], ["psoe", "PSOE"], ["vox", "Vox"],
    ["fa", "Frente Amplio"], ["podemos", "Podemos"], ["salf", "SALF"], ["other", t().other], ["sumar", "Sumar"],
    ["blank", t().blank], ["valid", t().valid, "primary"], ["null", t().invalid, "divider"], ["census", t().census, "divider"],
  ];
  function measure(result, key) {
    if (!result) return null;
    if (key === "cast") return { count: result.cast, share: 100 * result.cast / result.census };
    if (key === "valid" || key === "census") return { count: result[key], share: null };
    const count = result.votes[key];
    return count == null ? null : { count, share: 100 * count / (key === "null" ? result.cast : result.valid) };
  }
  function resultCell(value, key) {
    if (!value) return "—";
    const track = partyColors[key] && value.share !== null
      ? `<span class="party-bar-mini" aria-hidden="true"><i style="--share:${value.share}%;--bar-color:${partyColors[key]}"></i></span>` : "";
    const label = `<span class="cell-value">${number(value.count)}${value.share === null ? "" : ` <small>${percent(value.share)}</small>`}</span>`;
    return track ? `<span class="party-cell">${track}${label}</span>` : label;
  }

  function blocBar(result, year) {
    if (!result) return "";
    const left = 100 * result.votes.left / result.valid;
    const right = 100 * result.votes.right / result.valid;
    const remainder = Math.max(0, 100 - left - right);
    return `<div class="bloc-row"><strong>${year}</strong><div class="bloc-track" role="img" aria-label="${t().left} ${percent(left)}, ${t().right} ${percent(right)}">
      <span class="bloc-left" style="width:${left}%">${percent(left)}</span><span class="bloc-rest" style="width:${remainder}%"></span><span class="bloc-right" style="width:${right}%">${percent(right)}</span>
    </div></div>`;
  }
  function changeCell(prior, current) {
    if (!prior || !current) return "—";
    const votes = current.count - prior.count;
    const share = current.share === null ? null : current.share - prior.share;
    const trend = (value) => value > 1e-9 ? "increase" : value < -1e-9 ? "decrease" : "";
    return `<span class="${trend(votes)}">${signed(votes, 0)}</span>${share === null ? "" : ` <small class="${trend(share)}">${points(share)}</small>`}`;
  }
  card.innerHTML = `<div class="card-title"><div><h3>${escape(data.name)}</h3><p>${t().section} · ${escape(state.section)}${data.income == null ? "" : ` · ${t().incomeAxis}: ${currency(data.income)}`}</p></div><button type="button" id="close-section" aria-label="${t().close}">×</button></div>
    ${data.previous ? "" : `<p class="card-note">${t().sectionMissing}</p>`}
    <div class="bloc-bars"><div class="bloc-bar-legend"><span class="left">${t().left}</span><span class="right">${t().right}</span></div>
      ${blocBar(data.previous, t().oldElection)}${blocBar(data.current, t().newElection)}</div>
    <div class="table-wrap"><table class="section-results"><thead><tr><th scope="col">${t().sectionMetric}</th><th scope="col">${t().oldElection}</th><th scope="col">${t().newElection}</th><th scope="col">${t().change}</th></tr></thead><tbody>
    ${rows.map(([key, label, className = ""]) => {
      const old = measure(data.previous, key);
      const current = measure(data.current, key);
      return `<tr class="${className}"><th scope="row">${label}</th><td>${resultCell(old, key)}</td><td>${resultCell(current, key)}</td><td>${changeCell(old, current)}</td></tr>`;
    }).join("")}</tbody></table></div><p class="card-note">${t().cardNote}</p>`;
  byId("close-section").addEventListener("click", () => { selectSection(null); byId("map").focus({ preventScroll: true }); });
}

function selectSection(id) {
  state.section = id;
  if (layersReady) map.setFilter("selected", ["==", ["get", "section_id"], id ?? ""]);
  renderSection();
}

function drawArrows() {
  if (!map || state.metric !== "swing" || !layersReady) return;
  const canvas = byId("swing-arrows");
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const dpr = window.devicePixelRatio || 1;
  const pixelsWide = Math.round(width * dpr);
  const pixelsHigh = Math.round(height * dpr);
  if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
    canvas.width = pixelsWide;
    canvas.height = pixelsHigh;
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.lineWidth = 1.15;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const zoomFactor = Math.min(2.1, 0.55 + 0.25 * (map.getZoom() - 8));
  for (const { centroid, change } of swingPoints) {
    const { x, y } = map.project(centroid);
    if (x < -25 || x > width + 25 || y < -25 || y > height + 25) continue;
    const length = (3.2 + 0.58 * Math.abs(change)) * zoomFactor;
    const dx = Math.sign(change) * Math.SQRT1_2;
    const dy = -Math.SQRT1_2;
    const tipX = x + dx * length / 2;
    const tipY = y + dy * length / 2;
    const head = Math.min(3.7, length * 0.36);
    ctx.strokeStyle = change > 0 ? palette.right : palette.left;
    ctx.beginPath();
    ctx.moveTo(x - dx * length / 2, y - dy * length / 2);
    ctx.lineTo(tipX, tipY);
    ctx.moveTo(tipX - dx * head - dy * head * 0.65, tipY - dy * head + dx * head * 0.65);
    ctx.lineTo(tipX, tipY);
    ctx.lineTo(tipX - dx * head + dy * head * 0.65, tipY - dy * head - dx * head * 0.65);
    ctx.stroke();
  }
}

function tuneBasemap() {
  for (const layer of map.getStyle().layers) {
    const id = layer.id.toLowerCase();
    if (layer.type === "background") map.setPaintProperty(layer.id, "background-color", "#f5f4ef");
    if (layer.type === "fill" && /park|wood|grass|landcover/.test(id)) {
      map.setPaintProperty(layer.id, "fill-color", "#dfe9df");
      map.setPaintProperty(layer.id, "fill-opacity", 0.7);
    }
    if (layer.type === "fill" && /water/.test(id)) map.setPaintProperty(layer.id, "fill-color", "#c8dfe9");
    if (layer.type === "line" && /road|street|highway/.test(id)) map.setPaintProperty(layer.id, "line-color", "#d8d5cd");
    if (layer.type === "symbol" && /poi|transit/.test(id)) map.setLayoutProperty(layer.id, "visibility", "none");
  }
}

function createMap(style) {
  map = new maplibregl.Map({
    container: "map", style,
    bounds: [[-3.89, 40.30], [-3.51, 40.64]], fitBoundsOptions: { padding: 18 },
    minZoom: 8, maxZoom: 17, scrollZoom: false, cooperativeGestures: true, attributionControl: false,
  });
  map.touchZoomRotate.disableRotation();
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
  const surface = map.getCanvasContainer();
  surface.addEventListener("wheel", (event) => {
    if (!(event.ctrlKey || event.metaKey) || event.deltaY === 0) return;
    event.preventDefault();
    const rect = surface.getBoundingClientRect();
    const around = map.unproject([event.clientX - rect.left, event.clientY - rect.top]);
    const base = map.getZoom();
    const delta = Math.max(0.08, Math.min(0.65, Math.abs(event.deltaY) * (event.deltaMode ? 0.15 : 0.012)));
    map.zoomTo(Math.min(17, Math.max(8, base - Math.sign(event.deltaY) * delta)), { around, duration: 0 });
  }, { passive: false });
  map.once("load", () => {
    tuneBasemap();
    const firstLabel = map.getStyle().layers.find((layer) => layer.type === "symbol")?.id;
    map.addSource("sections", { type: "geojson", data: geometry });
    map.addLayer({ id: "voting", type: "fill", source: "sections",
      paint: { "fill-antialias": false, "fill-opacity": 0.72 } }, firstLabel);
    map.addLayer({ id: "selected", type: "fill", source: "sections", filter: ["==", ["get", "section_id"], ""],
      paint: { "fill-color": "#222823", "fill-opacity": 0.27, "fill-antialias": false } }, firstLabel);
    swingPoints = geometry.features.flatMap(({ properties }) =>
      properties.margin_change != null && Math.abs(properties.margin_change) > 1e-9
        ? [{ centroid: sections[properties.section_id].centroid, change: properties.margin_change }] : []);
    map.on("render", drawArrows);
    map.on("click", (event) => {
      const [feature] = map.queryRenderedFeatures(event.point, { layers: ["voting"] });
      if (feature) selectSection(feature.properties.section_id);
    });
    map.on("mouseenter", "voting", () => { surface.style.cursor = "pointer"; });
    map.on("mouseleave", "voting", () => { surface.style.cursor = ""; });
    layersReady = true;
    applyMapMetric();
    map.once("idle", () => { mapLoaded = true; byId("map-status").textContent = ""; });
  });
}

function median(values) {
  const middle = Math.floor(values.length / 2);
  return values.length % 2 ? values[middle] : (values[middle - 1] + values[middle]) / 2;
}

function renderScatter() {
  updateButtons("scatter-axis", state.axis);
  updateButtons("scatter-metrics", state.scatter);
  if (!geometry) return;
  const canvas = byId("scatter");
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width || !height) return;
  const metric = metrics[state.scatter];
  const axis = state.axis;
  const income = axis === "incomeAxis";
  const delta = axis === "turnoutDeltaAxis";
  const formatX = income ? currency : delta ? points : percent;
  const participation = (result) => result.cast / result.census * 100;
  const data = geometry.features.flatMap(({ properties }) => {
    const section = sections[properties.section_id];
    if (!section.previous) return [];
    const previous = participation(section.previous);
    const current = participation(section.current);
    const x = income ? section.income : delta ? current - previous : axis === "turnout2026Axis" ? current : previous;
    const y = properties[metric.property];
    return Number.isFinite(x) && Number.isFinite(y) ? [{ x, y, name: section.name }] : [];
  }).sort((a, b) => a.x - b.x);
  const label = state.scatter === "swing" || state.scatter === "turnout" ? t()[state.scatter] : `${t().change} · ${t()[state.scatter]}`;
  byId("scatter-heading").textContent = label;
  byId("scatter-count").innerHTML = `${t().plotted(number(data.length))} <span class="madrid-key">◆ ${t().madrid}</span>`;
  canvas.setAttribute("aria-label", `${label} · ${t()[state.axis]} · ${t().plotted(number(data.length))}`);
  byId("plot-tooltip").hidden = true;

  const dpr = window.devicePixelRatio || 1;
  canvas.width = width * dpr; canvas.height = height * dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  if (!data.length) return;
  const inset = { left: width < 560 ? 48 : 62, right: 18, top: 15, bottom: 60 };
  const base = summary.city.previous;
  const latest = summary.city.current;
  const cityX = income ? summary.city.meanHouseholdIncome2023
    : delta ? latest.turnout - base.turnout : axis === "turnout2026Axis" ? latest.turnout : base.turnout;
  const cityY = state.scatter === "swing" ? margin(latest) - margin(base)
    : state.scatter === "turnout" ? latest.turnout - base.turnout
    : state.scatter === "alliance" ? 100 * ((latest.candidateVotes.fa + latest.candidateVotes.podemos)
      / latest.valid - base.candidateVotes.sumar / base.valid)
    : 100 * (latest.candidateVotes[state.scatter] / latest.valid - base.candidateVotes[state.scatter] / base.valid);
  const xStep = income ? 10000 : delta ? 5 : 10;
  const xMin = Math.floor(Math.min(data[0].x, cityX) / xStep) * xStep;
  const xMax = Math.ceil(Math.max(data[data.length - 1].x, cityX) / xStep) * xStep;
  const yLimit = Math.max(5, Math.ceil(Math.max(Math.abs(cityY), ...data.map((point) => Math.abs(point.y))) / 5) * 5);
  const xScale = (x) => inset.left + (x - xMin) / (xMax - xMin) * (width - inset.left - inset.right);
  const yScale = (y) => inset.top + (yLimit - y) / (2 * yLimit) * (height - inset.top - inset.bottom);
  ctx.font = "11px system-ui"; ctx.fillStyle = "#49514c";
  for (const value of [-yLimit, -yLimit / 2, 0, yLimit / 2, yLimit]) {
    ctx.strokeStyle = value === 0 ? "#858d85" : "#dedfd8";
    ctx.beginPath(); ctx.moveTo(inset.left, yScale(value)); ctx.lineTo(width - inset.right, yScale(value)); ctx.stroke();
    ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillText(points(value), inset.left - 6, yScale(value));
  }
  const ticks = width < 500 ? 3 : 5;
  for (let index = 0; index <= ticks; index++) {
    const value = xMin + index * (xMax - xMin) / ticks;
    ctx.textAlign = index === 0 ? "left" : index === ticks ? "right" : "center";
    ctx.fillText(formatX(value), xScale(value), height - inset.bottom + 15);
  }
  ctx.textAlign = "center"; ctx.fillText(t()[state.axis], (inset.left + width - inset.right) / 2, height - 13);
  plotPoints = data.map((point) => ({ ...point, px: xScale(point.x), py: yScale(point.y) }));
  ctx.globalAlpha = 0.37;
  for (const point of plotPoints) {
    ctx.fillStyle = state.scatter === "swing"
      ? (point.y >= 0 ? palette.right : palette.left) : (point.y >= 0 ? palette.up : palette.down);
    ctx.beginPath(); ctx.arc(point.px, point.py, width < 560 ? 1.7 : 2.15, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  const groupCount = 10;
  ctx.strokeStyle = "#202321"; ctx.lineWidth = 2; ctx.beginPath();
  for (let group = 0; group < groupCount; group++) {
    const slice = data.slice(Math.floor(group * data.length / groupCount), Math.floor((group + 1) * data.length / groupCount));
    const x = median(slice.map((point) => point.x));
    const y = median(slice.map((point) => point.y).sort((a, b) => a - b));
    if (group === 0) ctx.moveTo(xScale(x), yScale(y));
    else ctx.lineTo(xScale(x), yScale(y));
  }
  ctx.stroke();
  const mx = xScale(cityX);
  const my = yScale(cityY);
  plotPoints.unshift({ name: income ? `${t().madrid} · ${t().madridIncome}` : t().madrid,
    x: cityX, y: cityY, px: mx, py: my });
  ctx.beginPath();
  ctx.moveTo(mx, my - 7); ctx.lineTo(mx + 7, my); ctx.lineTo(mx, my + 7);
  ctx.lineTo(mx - 7, my); ctx.closePath();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#181f1b"; ctx.fill();
}

function renderLanguage() {
  document.documentElement.lang = state.language;
  document.title = `${t().title} · Daniel Almazán`;
  for (const item of document.querySelectorAll("[data-copy]")) item.textContent = t()[item.dataset.copy];
  byId("original").href = `https://danielalmazan.com/elections/madrid_elections_2023.html?lang=${state.language}`;
  for (const [id, key] of [["language", "language"], ["map", "map"], ["metrics", "mapMetrics"],
    ["scatter-axis", "axisGroup"], ["scatter-metrics", "changeGroup"]]) byId(id).setAttribute("aria-label", t()[key]);
  byId("map-status").textContent = failed ? t().error : mapLoaded ? "" : t().loading;
  for (const button of document.querySelectorAll("[data-lang]")) {
    button.setAttribute("aria-pressed", String(button.dataset.lang === state.language));
  }
  applyMapMetric();
  renderSummary();
  renderDistricts();
  renderSection();
  renderScatter();
}

buttonGroup("metrics", Object.keys(metrics), "metric", applyMapMetric);
buttonGroup("scatter-axis", ["turnoutAxis", "turnout2026Axis", "turnoutDeltaAxis", "incomeAxis"], "axis", renderScatter);
buttonGroup("scatter-metrics", changeKeys, "scatter", renderScatter);
function openMethod() {
  byId("method-details").open = true;
}

byId("method-link").addEventListener("click", openMethod);
if (location.hash === "#metodo") openMethod();

byId("toggle-districts").addEventListener("click", () => {
  state.allDistricts = !state.allDistricts;
  renderDistricts();
});
for (const button of document.querySelectorAll("[data-sort]")) {
  button.addEventListener("click", () => {
    const key = button.dataset.sort;
    state.ascending = key === state.sort ? !state.ascending : key === "district";
    state.sort = key;
    renderDistricts();
  });
}
for (const button of document.querySelectorAll("[data-lang]")) {
  button.addEventListener("click", () => {
    state.language = button.dataset.lang;
    const url = new URL(location.href);
    url.pathname = state.language === "en" ? "/madrid-urna-a-urna/en/" : "/madrid-urna-a-urna/";
    url.searchParams.delete("lang");
    if (url.href !== location.href) location.assign(url);
  });
}
const plot = byId("scatter");
const plotTooltip = byId("plot-tooltip");
plot.addEventListener("pointermove", (event) => {
  let closest;
  let distance = 9 ** 2;
  for (const point of plotPoints) {
    const candidate = (point.px - event.offsetX) ** 2 + (point.py - event.offsetY) ** 2;
    if (candidate < distance) { closest = point; distance = candidate; }
  }
  plotTooltip.hidden = !closest;
  if (closest) {
    const formatX = state.axis === "incomeAxis" ? currency : state.axis === "turnoutDeltaAxis" ? points : percent;
    plotTooltip.textContent = `${closest.name} · ${formatX(closest.x)} · ${points(closest.y)}`;
  }
});
plot.addEventListener("pointerleave", () => { plotTooltip.hidden = true; });
new ResizeObserver(renderScatter).observe(plot);

async function fetchJson(file) {
  const response = await fetch(dataPath + file);
  if (!response.ok) throw new Error(`Could not load ${file}`);
  return response.json();
}
async function initialise() {
  try {
    [geometry, sections, summary] = await Promise.all([
      fetchJson("madrid-29n.geojson"), fetchJson("sections.json"), fetchJson("summary.json"),
    ]);
    renderLanguage();
    const basemap = "https://tiles.openfreemap.org/styles/positron";
    const fallback = { version: 8, sources: {}, layers: [
      { id: "background", type: "background", paint: { "background-color": "#e5e5dc" } },
    ] };
    const style = await fetch(basemap, { signal: AbortSignal.timeout(5000) })
      .then((response) => response.ok ? response.json() : fallback).catch(() => fallback);
    createMap(style);
    if (style !== fallback) map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");
  } catch (error) {
    console.error(error);
    failed = true;
    renderLanguage();
  }
}
renderLanguage();
void initialise();
