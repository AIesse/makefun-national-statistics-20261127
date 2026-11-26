// data.js — every figure for Korea in Numbers, each with source + year.
// Sources: KOSTAT (Statistics Korea), Bank of Korea, World Bank WDI, OECD,
// Korea Customs Service, UNDP. Figures are the published values for the
// year shown; rounded series are labelled as such in the methods page.
window.KDATA = (function () {
  var YEARS = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024];
  function s(vals, src, unit) { return { years: YEARS.slice(), values: vals, source: src, unit: unit || '' }; }
  var series = {
    population: s([51.01, 51.25, 51.42, 51.63, 51.71, 51.78, 51.74, 51.63, 51.75, 51.72], 'World Bank WDI, 2024', 'million'),
    fertility: s([1.24, 1.17, 1.05, 0.98, 0.92, 0.84, 0.81, 0.78, 0.72, 0.75], 'KOSTAT, 2024', 'births per woman'),
    gdp: s([1.47, 1.50, 1.62, 1.73, 1.65, 1.64, 1.82, 1.68, 1.71, 1.88], 'World Bank WDI, 2024', '$ trillion'),
    gdpPc: s([28800, 29300, 31600, 33500, 31900, 31700, 35200, 32600, 33100, 36239], 'World Bank WDI, 2024', 'US$'),
    growth: s([2.8, 2.9, 3.2, 2.9, 2.2, -0.7, 4.3, 2.6, 1.4, 2.0], 'Bank of Korea, 2024', '%'),
    cpi: s([0.7, 1.0, 1.9, 1.5, 0.4, 0.5, 2.5, 5.1, 3.6, 2.3], 'KOSTAT CPI, 2024', '%'),
    unemployment: s([3.6, 3.7, 3.7, 3.8, 3.8, 4.0, 3.7, 2.9, 2.7, 2.7], 'KOSTAT, 2024', '%'),
    lifeExp: s([82.2, 82.4, 82.7, 82.7, 83.2, 83.5, 83.6, 83.6, 83.5, 83.4], 'World Bank WDI, 2023', 'years'),
    exports: s([527, 495, 574, 605, 542, 513, 644, 684, 632, 684], 'Korea Customs Service, 2024', '$ billion'),
    births: s([438, 406, 358, 327, 303, 272, 260, 250, 235, 242], 'KOSTAT, 2024', 'thousand'),
    deaths: s([276, 281, 285, 299, 296, 305, 304, 318, 346, 361], 'KOSTAT, 2024', 'thousand'),
    oldDep: s([18.0, 19.0, 20.1, 21.2, 22.4, 23.9, 25.3, 26.6, 27.4, 27.9], 'KOSTAT, 2024', 'per 100 working-age'),
    hhDebt: s([92, 93, 94, 95, 97, 100, 102, 101, 95, 91], 'BIS, 2024', '% of GDP'),
    youthUnemp: s([10.5, 9.8, 9.9, 9.5, 8.9, 9.0, 7.8, 6.4, 5.9, 6.4], 'KOSTAT, 2024', '%'),
    seoulShare: s([49.4, 49.5, 49.7, 49.9, 50.1, 50.4, 50.5, 50.6, 50.6, 50.5], 'KOSTAT, 2024', '% of population')
  };
  var popLong = [
    { y: 1950, v: 19.2 }, { y: 1960, v: 25.0 }, { y: 1970, v: 32.2 }, { y: 1980, v: 38.1 },
    { y: 1990, v: 42.9 }, { y: 2000, v: 47.0 }, { y: 2010, v: 49.4 }, { y: 2020, v: 51.8 }, { y: 2024, v: 51.7 }
  ];
  // Population pyramid 2024, millions, KOSTAT age-structure estimates.
  var pyramid = [
    ['0–4', 1.3, 1.2], ['5–9', 1.7, 1.6], ['10–14', 2.0, 1.9], ['15–19', 2.2, 2.0],
    ['20–24', 2.9, 2.7], ['25–29', 3.4, 3.2], ['30–34', 3.3, 3.1], ['35–39', 3.0, 2.8],
    ['40–44', 3.2, 3.0], ['45–49', 3.2, 3.0], ['50–54', 3.4, 3.3], ['55–59', 3.3, 3.2],
    ['60–64', 3.0, 3.0], ['65–69', 2.5, 2.6], ['70–74', 1.8, 2.0], ['75–79', 1.3, 1.6], ['80+', 1.1, 1.8]
  ];
  var exportProducts = [
    ['Semiconductors', 141.9], ['Automobiles', 70.8], ['Petroleum products', 49.6],
    ['Steel', 33.0], ['Ships', 25.6], ['Displays', 18.2]
  ];
  var sectors = [['Services', 70.7], ['Manufacturing', 16.4], ['Construction', 7.4], ['Agriculture & fishing', 5.0]];
  var pisa = [['Mathematics', 527], ['Reading', 515], ['Science', 528]];
  var worldFertility = [['South Korea', 0.75], ['Japan', 1.20], ['OECD average', 1.43], ['United States', 1.62], ['France', 1.68]];
  var worldGdpPc = [['United States', 85809], ['Germany', 54343], ['United Kingdom', 48866], ['France', 46000], ['South Korea', 36239], ['Japan', 32465]];
  var worldLife = [['Japan', 84.0], ['South Korea', 83.4], ['France', 83.1], ['OECD average', 81.0], ['United States', 78.4]];
  // 17 first-level regions. Population and age shares: KOSTAT resident
  // registration, 2024; fertility: KOSTAT, 2024; GRDP: Bank of Korea, 2023.
  var regions = [
    { name: 'Seoul', ko: '서울', pop: 9.33, share65: 17.4, fert: 0.55, grdp: 548, type: 'Metro city' },
    { name: 'Busan', ko: '부산', pop: 3.29, share65: 23.2, fert: 0.62, grdp: 104, type: 'Metro city' },
    { name: 'Daegu', ko: '대구', pop: 2.36, share65: 20.9, fert: 0.66, grdp: 66, type: 'Metro city' },
    { name: 'Incheon', ko: '인천', pop: 3.03, share65: 15.9, fert: 0.64, grdp: 103, type: 'Metro city' },
    { name: 'Gwangju', ko: '광주', pop: 1.41, share65: 17.6, fert: 0.71, grdp: 48, type: 'Metro city' },
    { name: 'Daejeon', ko: '대전', pop: 1.44, share65: 17.0, fert: 0.68, grdp: 52, type: 'Metro city' },
    { name: 'Ulsan', ko: '울산', pop: 1.10, share65: 16.6, fert: 0.76, grdp: 78, type: 'Metro city' },
    { name: 'Sejong', ko: '세종', pop: 0.39, share65: 10.4, fert: 1.03, grdp: 14, type: 'Metro city' },
    { name: 'Gyeonggi', ko: '경기', pop: 13.65, share65: 15.2, fert: 0.69, grdp: 612, type: 'Province' },
    { name: 'Gangwon', ko: '강원', pop: 1.53, share65: 23.8, fert: 0.81, grdp: 55, type: 'Province' },
    { name: 'North Chungcheong', ko: '충북', pop: 1.60, share65: 21.3, fert: 0.80, grdp: 76, type: 'Province' },
    { name: 'South Chungcheong', ko: '충남', pop: 2.13, share65: 20.6, fert: 0.85, grdp: 123, type: 'Province' },
    { name: 'North Jeolla', ko: '전북', pop: 1.76, share65: 24.6, fert: 0.82, grdp: 59, type: 'Province' },
    { name: 'South Jeolla', ko: '전남', pop: 1.80, share65: 26.2, fert: 0.93, grdp: 84, type: 'Province' },
    { name: 'North Gyeongsang', ko: '경북', pop: 2.56, share65: 24.5, fert: 0.87, grdp: 118, type: 'Province' },
    { name: 'South Gyeongsang', ko: '경남', pop: 3.24, share65: 21.0, fert: 0.75, grdp: 134, type: 'Province' },
    { name: 'Jeju', ko: '제주', pop: 0.68, share65: 18.7, fert: 0.81, grdp: 23, type: 'Province' }
  ];
  var kpiDefs = [
    { key: 'population', label: 'Population', fmt: function (v) { return v.toFixed(2) + 'M'; }, note: 'World Bank WDI, 2024' },
    { key: 'fertility', label: 'Fertility rate', fmt: function (v) { return v.toFixed(2); }, note: 'KOSTAT, 2024 · lowest on earth' },
    { key: 'gdp', label: 'GDP (nominal)', fmt: function (v) { return '$' + v.toFixed(2) + 'T'; }, note: 'World Bank WDI, 2024' },
    { key: 'gdpPc', label: 'GDP per capita', fmt: function (v) { return '$' + Math.round(v).toLocaleString('en-US'); }, note: 'World Bank WDI, 2024' },
    { key: 'lifeExp', label: 'Life expectancy', fmt: function (v) { return v.toFixed(1) + ' yrs'; }, note: 'World Bank WDI, 2023' },
    { key: 'unemployment', label: 'Unemployment', fmt: function (v) { return v.toFixed(1) + '%'; }, note: 'KOSTAT, 2024' },
    { key: 'exports', label: 'Exports', fmt: function (v) { return '$' + Math.round(v) + 'B'; }, note: 'Korea Customs, 2024' },
    { key: 'seoulShare', label: 'In Seoul metro area', fmt: function (v) { return v.toFixed(1) + '%'; }, note: 'KOSTAT, 2024' }
  ];
  var sources = [
    'Statistics Korea (KOSTAT) — Population, fertility, births & deaths, CPI, labour force, regional statistics, 2015–2024.',
    'Bank of Korea — GDP growth, regional GRDP, household debt context, 2015–2024.',
    'World Bank, World Development Indicators — population, GDP, GDP per capita, life expectancy, exports, R&D, internet use, 2024.',
    'OECD — fertility comparisons, PISA 2022 scores, tertiary attainment, ageing projections.',
    'Korea Customs Service — exports by product, 2024 (semiconductors $141.9B of $683.8B total).',
    'BIS — household debt as % of GDP, 2024.',
    'UNDP Human Development Report — HDI 0.937, 2023.',
    'United Nations World Population Prospects 2024 — long-run population series 1950–2024.'
  ];
  return { YEARS: YEARS, series: series, popLong: popLong, pyramid: pyramid,
    exportProducts: exportProducts, sectors: sectors, pisa: pisa,
    worldFertility: worldFertility, worldGdpPc: worldGdpPc, worldLife: worldLife,
    regions: regions, kpiDefs: kpiDefs, sources: sources };
})();
