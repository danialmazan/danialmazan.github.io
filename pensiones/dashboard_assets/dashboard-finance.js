/* Financing view: observed resources stay separate from unallocated State funding. */
(() => {
  'use strict';

  function renderOfficialFinance(api) {
    const { state, finance, money, finite, orderedYears, sourceNames,
      setText, kpis, chart, emptyChart, note, axis, colors, short, priceLabel, f, esc } = api;
    const t = (es, en) => api.lang === 'en' ? en : es;
    const prices = () => t(priceLabel(), state?.financeMoney === 'real' ? '2025 euros' : 'nominal euros');
    const systems = window.PENSION_THEME?.systems || { ss: '#1864A6', pnc: '#2A9D8F', cp: '#8656A3' };
    const revenue = window.PENSION_THEME?.revenue || { contributions: '#8F2D2A', transfers: '#E27823', other: '#D4AA32' };
    const ss = finance.filter(r => r.system === 'ss');
    const years = orderedYears(ss);
    if (!years.length) {
      emptyChart('chart-finance-official', t('No hay cuentas anuales observadas de la Seguridad Social.', 'No observed annual Social Security accounts are available.'));
      kpis('finance-observed-kpis', []);
      return;
    }
    const first = years[0], last = years.at(-1);
    const allRows = Array.from({ length: last - first + 1 }, (_, i) => {
      const year = first + i, source = ss.find(r => r.year === year);
      const value = key => finite(source?.[key]) ? money(source[key], year, false) : null;
      const contributions = value('contributions'), transfers = value('state_transfers'), otherIncome = value('other_revenue');
      const pension = value('pension_spend'), otherExpense = value('other_spend');
      const income = [contributions, transfers, otherIncome].every(finite) ? contributions + transfers + otherIncome : null;
      const expense = [pension, otherExpense].every(finite) ? pension + otherExpense : null;
      return {
        año: year, cotizaciones: contributions, transferencias_estado: transfers, otros_ingresos_corrientes: otherIncome,
        ingresos_corrientes: income, pensiones: pension, pensiones_no_contributivas: value('noncontributory_pension_spend'),
        pensiones_contributivas: value('contributory_pension_spend'), otros_gastos_corrientes: otherExpense,
        gastos_corrientes: expense,
        diferencia_antes_de_transferencias: [expense, contributions, otherIncome].every(finite) ? expense - contributions - otherIncome : null,
        saldo_corriente: finite(income) && finite(expense) ? income - expense : null,
        pasivos_financieros_capítulo_9: value('loans'), disposiciones_fondo_reserva: value('reserve_draw'),
        unidad: t('euros anuales', 'annual euros'), precios: prices(), perímetro: t('Sistema de la Seguridad Social; sin Clases Pasivas', 'Social Security system; excluding civil service pensions'),
        fuente: source?.source_url || sourceNames(source ? [source] : []), base_contable: source?.basis ? t(source.basis, 'Net recognised revenue rights and expenditure obligations; final annual liquidation; current euros. Reserve Fund withdrawals are a separate cash flow.') : '',
        estado: source?.status || (source ? t('Liquidación anual publicada', 'Published annual liquidation') : t('No disponible', 'Unavailable'))
      };
    });
    const endpointsOnly = state?.financePeriod !== 'all';
    const rows = endpointsOnly ? allRows.filter(row => [2018, last].includes(row.año)) : allRows;
    const current = allRows.at(-1), formatAmount = value => finite(value) ? `${short(value)} €` : t('No disponible', 'Unavailable');
    const uncovered = finite(current.diferencia_antes_de_transferencias) && current.diferencia_antes_de_transferencias > 0 && finite(current.saldo_corriente) && current.saldo_corriente < 0
      ? -current.saldo_corriente / current.diferencia_antes_de_transferencias : null;
    const covered = finite(uncovered)
      ? t(` En ${last} cubrieron el ${f(100 * (1 - uncovered), 1)} % de esa diferencia. El ${f(100 * uncovered, 1)} % restante (${formatAmount(-current.saldo_corriente)}) es el saldo corriente negativo de estas cuentas. Su cobertura requiere financiación, como préstamos, que no se contabiliza como ingreso corriente.`, ` In ${last}, transfers covered ${f(100 * (1 - uncovered), 1)}% of that difference. The remaining ${f(100 * uncovered, 1)}% (${formatAmount(-current.saldo_corriente)}) is the current shortfall in these accounts. Covering it requires financing, such as borrowing, which is recorded separately from current revenue.`) : '';
    setText('finance-description', t('Las cotizaciones de trabajadores y empresas son la principal entrada de dinero. Con ellas se pagan pensiones, otras prestaciones y el funcionamiento del sistema. El Estado aporta transferencias para cubrir buena parte de lo que falta.', 'Contributions from workers and employers are the main source of revenue. They pay for pensions, other benefits and the running of the system. State transfers cover much of the difference.') + covered);
    const displayedYears = endpointsOnly ? t(`2018 y ${last}`, `2018 and ${last}`) : t(`Todos los años · ${first}–${last}`, `All years · ${first}–${last}`);
    setText('finance-official-description', t(`${displayedYears} · importes anuales, ${prices()}. «Otros gastos» incluye bajas por enfermedad, nacimiento y cuidado de menores, otras prestaciones y funcionamiento.`, `${displayedYears} · annual amounts, ${prices()}. Other expenditure includes sickness and parental leave benefits, other benefits and operating costs.`));
    kpis('finance-observed-kpis', [
      { label: t('Ingresos corrientes SS', 'Social Security current revenue'), value: formatAmount(current.ingresos_corrientes), detail: t(`${last} · cotizaciones, transferencias y otros ingresos corrientes`, `${last} · contributions, transfers and other current revenue`) },
      { label: t('Gastos corrientes SS', 'Social Security current expenditure'), value: formatAmount(current.gastos_corrientes), detail: t(`${last} · pensiones, otras prestaciones y funcionamiento`, `${last} · pensions, other benefits and operating costs`) },
      { label: t('Diferencia antes de transferencias', 'Shortfall before transfers'), value: formatAmount(current.diferencia_antes_de_transferencias), detail: t(`${last} · gastos menos cotizaciones y otros ingresos de toda SS`, `${last} · expenditure less contributions and other revenue of the whole system`) },
      { label: t('Saldo corriente tras transferencias', 'Current balance after transfers'), value: finite(current.saldo_corriente) ? `${current.saldo_corriente > 0 ? '+' : ''}${formatAmount(current.saldo_corriente)}` : t('No disponible', 'Unavailable'), detail: t(`${last} · ingresos menos gastos del conjunto del sistema`, `${last} · revenue less expenditure of the whole system`) }
    ]);
    const node = document.getElementById('chart-finance-official'), narrow = node && node.clientWidth < 540;
    const splitPNC = rows.every(r => finite(r.pensiones_contributivas) && finite(r.pensiones_no_contributivas));
    const components = [
      { name: t('Cotizaciones', 'Contributions'), key: 'cotizaciones', stack: 'income', color: revenue.contributions },
      { name: t('Transferencias del Estado', 'State transfers'), key: 'transferencias_estado', stack: 'income', color: revenue.transfers },
      { name: t('Otros ingresos corrientes', 'Other current revenue'), key: 'otros_ingresos_corrientes', stack: 'income', color: revenue.other },
      ...(splitPNC ? [
        { name: t('Pensiones contributivas', 'Contributory pensions'), key: 'pensiones_contributivas', stack: 'expense', color: systems.ss },
        { name: t('Pensiones no contributivas', 'Noncontributory pensions'), key: 'pensiones_no_contributivas', stack: 'expense', color: systems.pnc }
      ] : [{ name: t('Pensiones SS (incluye PNC)', 'Social Security pensions (including noncontributory)'), key: 'pensiones', stack: 'expense', color: systems.ss }]),
      { name: t('Otros gastos corrientes', 'Other current expenditure'), key: 'otros_gastos_corrientes', stack: 'expense', color: '#727C85' }
    ];
    const chartSeries = components.map(component => ({ name: component.name, type: 'bar', stack: component.stack, barMaxWidth: endpointsOnly ? 95 : 26,
      barGap: endpointsOnly ? '24%' : '12%', data: rows.map(r => r[component.key]), itemStyle: { color: component.color },
      emphasis: { focus: 'self', itemStyle: { borderColor: colors.ink, borderWidth: 1.5 } }, blur: { itemStyle: { opacity: 0.3 } } }));
    if (endpointsOnly) {
      for (const [name, stack, key] of [[t('Total ingresos', 'Total revenue'), 'income', 'ingresos_corrientes'], [t('Total gastos', 'Total expenditure'), 'expense', 'gastos_corrientes']]) {
        chartSeries.push({ name, type: 'bar', stack, silent: true, data: rows.map(() => 0), barMaxWidth: 95,
          itemStyle: { color: 'transparent' }, tooltip: { show: false },
          label: { show: true, position: 'top', color: colors.ink, fontSize: narrow ? 11 : 13, fontWeight: 600,
            formatter: params => finite(rows[params.dataIndex][key]) ? f(rows[params.dataIndex][key] / 1e9, 1) : t('Sin dato', 'No data') } });
      }
    }
    chart('chart-finance-official', {
      grid: { left: narrow ? 49 : 70, right: 13, top: narrow ? 110 : 75, bottom: 48 },
      legend: { top: 0, data: components.map(component => component.name), itemWidth: 12, itemHeight: 9, itemGap: narrow ? 9 : 15, textStyle: { fontSize: narrow ? 10 : 11 } },
      xAxis: { ...axis, type: 'category', data: rows.map(r => String(r.año)), axisLabel: { ...axis.axisLabel, fontSize: narrow ? 10 : 11 } },
      yAxis: { ...axis, type: 'value', name: t('Mil M € anuales', '€bn a year'), nameLocation: 'middle', nameGap: narrow ? 35 : 47, nameRotate: 90,
        axisLabel: { formatter: value => f(value / 1e9, 0), color: colors.muted }, nameTextStyle: { fontSize: narrow ? 10 : 11 } },
      tooltip: { trigger: 'item', confine: true, formatter: params => {
        const row = rows[params.dataIndex];
        if (!row) return '';
        return `<strong>${row.año} · ${esc(params.seriesName)}</strong><br>${params.marker || ''}${esc(formatAmount(params.value))}<br><small>${esc(row.precios)} · ${t('al año', 'per year')}</small>`;
      } },
      series: chartSeries
    }, rows);
    const financingDetail = finite(current.pasivos_financieros_capítulo_9)
      ? t(` En ${last} se reconocieron ${formatAmount(current.pasivos_financieros_capítulo_9)} de pasivos financieros en el capítulo 9. No se equiparan al saldo corriente: la financiación atiende también operaciones y movimientos de tesorería fuera de este perímetro.`, ` In ${last}, chapter 9 recorded ${formatAmount(current.pasivos_financieros_capítulo_9)} in financial liabilities. This amount is not equated to the current balance: financing also serves operations and cash movements outside this perimeter.`) : '';
    setText('finance-official-context', t('La diferencia antes de transferencias resta de los gastos las cotizaciones y otros ingresos corrientes. El saldo corriente incorpora también las transferencias del Estado. Ambas medidas corresponden al conjunto de SS; no son el gap contributivo exclusivo de pensiones. Se excluyen las partidas internas identificadas y las operaciones de capital. Préstamos y disposiciones del Fondo de Reserva se conservan aparte en la tabla porque son financiación, no ingresos corrientes.', 'The shortfall before transfers is expenditure less contributions and other current revenue. The current balance also includes State transfers. Both measures cover the whole Social Security system; neither is the contributory gap of pensions alone. Identified internal items and capital operations are excluded. Borrowing and Reserve Fund withdrawals remain separate in the table because they are financing, not current revenue.') + financingDetail);
    note('chart-finance-official', t(`${displayedYears} · Sistema de la Seguridad Social: entidades gestoras, servicios comunes y mutuas; sin Clases Pasivas, SEPE ni FOGASA. Capítulos corrientes 1–5, excluidos los cobros y pagos internos identificados de cada lado. El saldo es ingresos menos gastos de este perímetro; sus diferencias internas de clasificación se conservan en la auditoría. Importes anuales, ${prices()}. Fuente: IGSS, liquidaciones anuales publicadas; detalle y enlaces de cada año en la tabla.`, `${displayedYears} · Social Security system: managing bodies, common services and mutual insurers; excluding civil service pensions, SEPE and FOGASA. Current chapters 1–5, with identified internal receipts and payments excluded separately. The balance is revenue less expenditure within this perimeter; differences in the classification of internal items remain in the audit. Annual amounts, ${prices()}. Source: IGSS published annual liquidations; each year's details and links are in the table.`));
    const cp = finance.filter(r => r.system === 'cp' && finite(r.pension_spend) && finite(r.contributions)).sort((a, b) => a.year - b.year).at(-1);
    kpis('finance-cp-kpis', cp ? [
      { label: t('Pensiones de Clases Pasivas', 'Civil service pensions'), value: formatAmount(money(cp.pension_spend, cp.year, false)), detail: t(`${cp.year} · programa 211M, obligaciones reconocidas`, `${cp.year} · programme 211M, recognised expenditure obligations`) },
      { label: t('Cuotas efectivas de derechos pasivos', 'Actual civil service contributions'), value: formatAmount(money(cp.contributions, cp.year, false)), detail: t(`${cp.year} · recaudación observada, sin cotizaciones imputadas`, `${cp.year} · observed revenue, excluding imputed contributions`) }
    ] : []);
    setText('finance-cp-context', cp ? t(`${cp.year} · importes anuales, ${prices()}. Clases Pasivas se financia en el presupuesto general del Estado. Se muestran su gasto en pensiones y sus cuotas efectivas. No hay una transferencia finalista observada que permita construir una cuenta independiente de ingresos y gastos de CP; no se interpreta esa ausencia como cero ni como un déficit de ese régimen.`, `${cp.year} · annual amounts, ${prices()}. Civil service pensions are financed through the State's general budget. Pension expenditure and actual contributions are shown here. No observed earmarked transfer allows a standalone revenue and expenditure account to be constructed for this scheme; its absence is not treated as zero or as a scheme deficit.`) : t('No hay cifras de Clases Pasivas compatibles con estas cuentas.', 'No compatible civil service pension figures are available.'));
  }

  function renderFinance(api) {
    const { finite, number, chart, emptyChart, setText, note, axis, colors, f, esc } = api;
    const t = (es, en) => api.lang === 'en' ? en : es;
    const accounts = api.financeAccounts || window.PENSION_DATA?.finance_accounts || [];
    const cpi = api.cpi || window.PENSION_DATA?.cpi || [];
    const systems = window.PENSION_THEME?.systems || { ss: '#1864A6', cp: '#8656A3', pnc: '#2A9D8F' };
    const revenue = window.PENSION_THEME?.revenue || { contributions: '#8F2D2A', cpQuotas: '#B94C40', mei: '#CD6B5A', transfers: '#E27823', other: '#D4AA32' };
    const index2024 = cpi.find(row => Number(row.year) === 2024);
    const factor = year => {
      if (Number(year) === 2024) return 1;
      const row = cpi.find(item => Number(item.year) === Number(year));
      if (finite(row?.index) && row.index > 0 && finite(index2024?.index)) return index2024.index / row.index;
      if (finite(row?.factor) && finite(index2024?.factor) && index2024.factor > 0) return row.factor / index2024.factor;
      return null;
    };
    const valueKeys = ['ss_spend', 'pnc_spend', 'cp_spend', 'ss_contributions', 'cp_contributions', 'mei',
      'other_revenue', 'pacto_transfers', 'minimum_transfers', 'cp_budget_allocation', 'pnc_transfers'];
    const endpoints = [2018, 2024].map(year => {
      const source = accounts.find(item => Number(item.year) === year), multiplier = factor(year);
      if (!source || !finite(multiplier) || valueKeys.some(key => !finite(source[key]))) return null;
      const result = { year, source, price_factor: multiplier };
      for (const key of valueKeys) result[key] = Number(source[key]) * multiplier;
      result.spend = result.ss_spend + result.cp_spend + result.pnc_spend;
      result.contributions = result.ss_contributions + result.cp_contributions + result.mei;
      result.transfers = result.pacto_transfers + result.minimum_transfers + result.cp_budget_allocation + result.pnc_transfers;
      result.income = result.contributions + result.transfers + result.other_revenue;
      result.accountingGap = result.spend - result.income;
      result.contributoryGap = result.ss_spend + result.cp_spend - result.contributions - result.other_revenue;
      return result;
    });
    setText('finance-estimate-description', t('El método de Miguel Ángel García Díaz financia primero las otras prestaciones, asigna el resto de cotizaciones a pensiones y añade las aportaciones del Estado. Así estima una cuenta conjunta de SS y Clases Pasivas y distingue dos gaps.', 'Miguel Ángel García Díaz first allocates contributions to other benefits, assigns the remainder to pensions and adds State funding. His method estimates a combined account for Social Security and civil service pensions, distinguishing two gaps.'));
    if (endpoints.some(item => !item)) {
      emptyChart('chart-finance', t('Falta una cuenta de pensiones o el IPC anual necesario para comparar 2018 y 2024 en euros de 2024.', 'A pension account or the annual CPI needed to compare 2018 and 2024 in 2024 euros is missing.'));
      setText('finance-context', t('Esta comparación requiere los dos años de la fuente y el IPC completo de cada año. No se interpola una serie de financiación.', 'This comparison requires both source years and a complete annual CPI for each. No financing series is interpolated.'));
      renderOfficialFinance(api);
      return;
    }
    const [before, current] = endpoints;
    const amount = value => t(`${f(value / 1e9, 1)} mil M €`, `€${f(value / 1e9, 1)}bn`);
    const columns = endpoints.flatMap(item => [{ ...item, kind: 'income' }, { ...item, kind: 'spend' }]);
    const node = document.getElementById('chart-finance');
    const narrow = node && node.clientWidth < 540;
    const components = [
      { name: t('Pensiones SS', 'Social Security pensions'), kind: 'spend', key: 'ss_spend', color: systems.ss },
      { name: t('Clases Pasivas', 'Civil service pensions'), kind: 'spend', key: 'cp_spend', color: systems.cp },
      { name: t('No contributivas', 'Noncontributory pensions'), kind: 'spend', key: 'pnc_spend', color: systems.pnc },
      { name: t('Cuotas SS asignadas (incluye MEI)', 'Allocated SS contributions (including MEI)'), kind: 'income', key: 'ss_total_contributions', color: revenue.contributions },
      { name: t('Cuotas CP según el informe', 'Civil service contributions in the report'), kind: 'income', key: 'cp_contributions', color: revenue.cpQuotas },
      { name: t('Tasas y otros ingresos', 'Fees and other revenue'), kind: 'income', key: 'other_revenue', color: revenue.other },
      { name: t('Aportaciones del Estado asignadas', 'Allocated State funding'), kind: 'income', key: 'transfers', color: revenue.transfers }
    ];
    for (const item of columns) item.ss_total_contributions = item.ss_contributions + item.mei;
    const total = item => item.kind === 'spend' ? item.spend : item.income;
    const plotLeft = narrow ? 50 : 70, plotWidth = (node?.clientWidth || 800) - plotLeft - 12;
    const barWidth = Math.min(95, plotWidth / columns.length * 0.6);
    const chartSeries = components.map(component => ({
      name: component.name, type: 'bar', stack: 'pension_account', barWidth,
      data: columns.map(item => item.kind === component.kind ? item[component.key] : null),
      itemStyle: { color: component.color }, emphasis: { focus: 'self', itemStyle: { borderColor: colors.ink, borderWidth: 1.5 } }, blur: { itemStyle: { opacity: 0.3 } }
    }));
    chartSeries.push({ name: t('Total', 'Total'), type: 'bar', stack: 'pension_account', barWidth,
      data: columns.map(() => 0), silent: true, itemStyle: { color: 'transparent' }, tooltip: { show: false },
      label: { show: true, position: 'top', distance: 8, fontWeight: 650, fontSize: narrow ? 11 : 13, color: colors.ink,
        formatter: params => f(total(columns[params.dataIndex]) / 1e9, 1) }
    });
    const rows = endpoints.map(item => ({
      año: item.year, gasto_euros_2024: item.spend, cuotas_ss_euros_2024: item.ss_contributions,
      mei_euros_2024: item.mei, cuotas_cp_euros_2024: item.cp_contributions,
      tasas_y_otros_euros_2024: item.other_revenue, transferencias_ss_euros_2024: item.pacto_transfers + item.minimum_transfers,
      asignación_presupuesto_cp_imputada_euros_2024: item.cp_budget_allocation, transferencia_pnc_euros_2024: item.pnc_transfers,
      ingresos_euros_2024: item.income, gap_contributivo_euros_2024: item.contributoryGap,
      gap_contable_euros_2024: item.accountingGap, gasto_pnc_euros_2024: item.pnc_spend,
      gap_contable_publicado_euros_nominales: number(item.source.reported_accounting_gap),
      gap_contributivo_publicado_euros_nominales: number(item.source.reported_contributory_gap),
      factor_ipc_a_2024: item.price_factor, estado: t(item.source.status, item.year === 2024 ? "Author's estimate based on preliminary 2024 liquidation" : "Author's retrospective estimate"),
      fuente: item.source.source_url, versión: t(item.source.source_version, 'Miguel Ángel García Díaz / Instituto Santalucía, May 2025; Tables 1–3, pp. 13–16')
    }));
    // The lower arrow compares own revenue with contributory expenditure;
    // the upper arrow compares all allocated income with all pension spending.
    // Fees precede State funding in the income stack so both starts are visible
    // component boundaries, and PNC remains the top expenditure component.
    const gapData = endpoints.flatMap((item, index) => [
      [index * 2, index * 2 + 1, item.contributions + item.other_revenue, item.ss_spend + item.cp_spend, 0, item.contributoryGap],
      [index * 2, index * 2 + 1, item.income, item.spend, 1, item.accountingGap]
    ]);
    chartSeries.push({
      name: t('Gaps estimados', 'Estimated gaps'), type: 'custom', coordinateSystem: 'cartesian2d',
      silent: true, clip: false, z: 20, tooltip: { show: false },
      dimensions: ['income_column', 'expenditure_column', 'income_euros', 'expenditure_euros', 'gap_kind', 'gap_euros'],
      encode: { x: [0, 1], y: [2, 3] }, data: gapData,
      renderItem: (params, coord) => {
        const start = coord.coord([coord.value(0), coord.value(2)]);
        const end = coord.coord([coord.value(1), coord.value(3)]);
        start[0] += barWidth / 2 + 2;
        end[0] -= barWidth / 2 + 2;
        const angle = Math.atan2(end[1] - start[1], end[0] - start[0]), size = narrow ? 5 : 7;
        const accounting = Number(coord.value(4)) === 1;
        const stroke = accounting ? '#78543B' : '#344D63';
        const label = accounting ? t('Contable', 'Accounting') : t('Contributivo', 'Contributory');
        return { type: 'group', children: [
          { type: 'line', shape: { x1: start[0], y1: start[1], x2: end[0], y2: end[1] },
            style: { stroke, lineWidth: 1.5, lineDash: accounting ? [] : [4, 3] } },
          { type: 'polygon', shape: { points: [end,
            [end[0] - size * Math.cos(angle - 0.5), end[1] - size * Math.sin(angle - 0.5)],
            [end[0] - size * Math.cos(angle + 0.5), end[1] - size * Math.sin(angle + 0.5)]] }, style: { fill: stroke } },
          { type: 'text', style: { x: (start[0] + end[0]) / 2,
            y: (start[1] + end[1]) / 2 + (accounting ? -17 : 17),
            text: `${label}\n${f(Number(coord.value(5)) / 1e9, 1)}`,
            fill: stroke, font: `${narrow ? 10 : 11}px Geist, sans-serif`, lineHeight: narrow ? 13 : 15,
            align: 'center', verticalAlign: 'middle', backgroundColor: 'rgba(250,250,247,0.96)', padding: [2, 3] } }
        ] };
      }
    });
    chart('chart-finance', {
      grid: { left: plotLeft, right: 12, top: narrow ? 110 : 75, bottom: 62 },
      legend: { top: 0, data: components.map(item => item.name), itemHeight: 10, itemWidth: 13,
        itemGap: narrow ? 9 : 16, textStyle: { fontSize: narrow ? 10 : 11 } },
      xAxis: { ...axis, type: 'category', data: columns.map(item => `${item.kind === 'spend' ? t('Gasto', 'Expenditure') : t('Ingresos', 'Income')}\n${item.year}`),
        axisLabel: { fontSize: narrow ? 11 : 12, color: colors.ink, lineHeight: 18, interval: 0 }, splitLine: { show: false } },
      yAxis: { ...axis, type: 'value', name: t('Mil M € de 2024', '€bn in 2024 euros'), nameLocation: 'middle', nameGap: narrow ? 35 : 45, nameRotate: 90, nameTextStyle: { fontSize: narrow ? 10 : 11 },
        max: value => value.max * 1.18, axisLabel: { formatter: value => f(value / 1e9, 0), color: colors.muted } },
      tooltip: { trigger: 'item', confine: true, formatter: params => {
        const item = columns[params.dataIndex];
        if (!item) return '';
        return `<strong>${item.year} · ${esc(params.seriesName)}</strong><br>${params.marker || ''}${esc(amount(params.value))}<br><small>${t('Euros de 2024 · asignación del estudio', '2024 euros · allocated in the study')}</small>`;
      } }, series: chartSeries
    }, rows);
    if (node) {
      let growthContext = document.getElementById('finance-growth-context');
      if (!growthContext) {
        growthContext = document.createElement('p');
        growthContext.id = 'finance-growth-context';
        growthContext.className = 'inline-note';
        node.insertAdjacentElement('afterend', growthContext);
      }
      const spendGrowth = f(100 * (current.spend / before.spend - 1), 1);
      const incomeGrowth = f(100 * (current.income / before.income - 1), 1);
      growthContext.textContent = t(`De 2018 a 2024, el gasto estimado en pensiones creció un ${spendGrowth} % y los ingresos asignados un ${incomeGrowth} % en términos reales acumulados durante esos seis años, en euros de 2024.`, `From 2018 to 2024, estimated pension expenditure rose ${spendGrowth}% and allocated income ${incomeGrowth}% in cumulative real terms over the six-year period, in 2024 euros.`);
    }
    setText('finance-context', t('La flecha contributiva va de las cuotas y tasas asignadas a las pensiones contributivas a su gasto, excluidas las PNC. La flecha contable va de todos los ingresos asignados a todo el gasto en pensiones. Las aportaciones incluyen Pacto de Toledo, mínimos, PNC y financiación imputada de Clases Pasivas; esta última no es una transferencia finalista observada. Ambos gaps incluyen MEI.', 'The contributory arrow connects contributions and fees allocated to contributory pensions with their expenditure, excluding noncontributory pensions. The accounting arrow connects all allocated income with all pension expenditure. State funding includes the Toledo Pact, minimum supplements, noncontributory pensions and imputed civil service funding; the latter is not an observed earmarked transfer. Both gaps include the Intergenerational Equity Mechanism (MEI).'));
    note('chart-finance', t('Fuente: Miguel Ángel García Díaz, Instituto Santalucía, mayo de 2025, tablas 1–3 (pp. 13–16). Cuenta estimada de pensiones con administración atribuida; 2024 es un avance, no la liquidación definitiva. Dos años publicados en esa edición, sin interpolación. Importes en euros de 2024. Gaps recalculados para que cierren con los componentes publicados, redondeados a millones.', 'Source: Miguel Ángel García Díaz, Instituto Santalucía, May 2025, Tables 1–3 (pp. 13–16). Estimated pension account including allocated administration costs; 2024 is preliminary, rather than the final liquidation. Two years published in that edition, with no interpolation. Amounts are in 2024 euros. Gaps are recalculated to reconcile with the published components, rounded to millions.'));
    renderOfficialFinance(api);
  }

  window.PensionFinance = { renderFinance };
})();
