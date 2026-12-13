'use strict';

const byId = (id) => document.getElementById(id);
const byModel = new Map(monitors.map((monitor) => [monitor.id, monitor]));
const currency = new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: 'RUB', maximumFractionDigits: 0,
});
const testRun = new URLSearchParams(location.search).get('test') === '1';
const sessionKey = testRun ? 'monitor-catalog-test-v1' : 'monitor-catalog-v1';
const filters = byId('filters');
const price = byId('price');
const resolution = byId('resolution');
const refresh = byId('refresh');
const displayport = byId('displayport');
let compared = new Set();
let chosen = null;
let events = [];
let lastScreen = null;
let committedPrice = '';

function restore() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(sessionKey));
    if (!saved) return;
    if (Array.isArray(saved.compared)) {
      compared = new Set(saved.compared.filter((id) => byModel.has(id)));
    }
    chosen = byModel.has(saved.chosen) ? saved.chosen : null;
    if (Array.isArray(saved.events) && saved.events[0]?.event === 'task_start') {
      events = saved.events;
      lastScreen = saved.screen;
    }
    price.value = saved.price ?? '';
    resolution.value = saved.resolution ?? '';
    refresh.value = saved.refresh ?? '';
    displayport.checked = saved.displayport === true;
  } catch {
    // В режиме с отключённым хранилищем подбор работает в открытой странице.
  }
}

function save() {
  try {
    sessionStorage.setItem(sessionKey, JSON.stringify({
      compared: [...compared], chosen, price: price.value,
      resolution: resolution.value, refresh: refresh.value, displayport: displayport.checked,
      events, screen: lastScreen,
    }));
  } catch {
    // Состояние остаётся в памяти, если браузер запрещает доступ к хранилищу.
  }
}

function currentScreen() {
  return location.hash === '#compare' ? 'comparison' : 'catalog';
}

function connectAnalytics() {
  if (location.origin !== 'https://alekseyea.github.io' || !location.pathname.startsWith('/monitor-catalog/')) return;

  const measurementId = 'G-FE6M2H722Q';
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }

  // Очередь принимает task_start, даже если скрипт Google ещё загружается.
  gtag('js', new Date());
  gtag('config', measurementId, testRun ? { debug_mode: true } : {});
  window.addEventListener('monitor-event', ({ detail }) => {
    const { event, model_ids, ...params } = detail;
    for (const [key, value] of Object.entries(params)) {
      if (value === null) delete params[key];
      if (typeof value === 'boolean') params[key] = String(value);
    }
    if (model_ids?.length) {
      // В GA4 предел значения параметра — 100 символов. Весь каталог занимает 107.
      params.model_ids = model_ids.slice(0, 6).join(',');
      if (model_ids.length > 6) params.model_ids_extra = model_ids.slice(6).join(',');
    }
    if (testRun) params.debug_mode = true;
    gtag('event', event, params);
  });

  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.append(tag);
}

function recordEvent(name, details = {}) {
  if ((!events.length && name !== 'task_start') || (chosen && name !== 'model_select')) return;
  const runId = events[0]?.run_id ?? Array.from(crypto.getRandomValues(new Uint32Array(4)),
    (word) => word.toString(16).padStart(8, '0')).join('');
  const entry = {
    event: name, run_id: runId, sequence: events.length + 1,
    timestamp: new Date().toISOString(), test_run: testRun, screen: currentScreen(),
    ...details,
  };
  events.push(entry);
  window.dispatchEvent(new CustomEvent('monitor-event', { detail: entry }));
}

function recordScreenVisit() {
  const screen = currentScreen();
  if (lastScreen === screen) return;
  lastScreen = screen;
  if (screen === 'catalog' && !events.length) recordEvent('task_start');
  if (screen === 'comparison') {
    recordEvent('compare_open', { model_ids: [...compared], model_count: compared.size });
  }
  save();
}

function choiceButton(model) {
  if (chosen) return chosen === model.id ? '<span class="selected">Выбрано</span>' : '';
  return `<button type="button" class="choose" data-choose="${model.id}"
    aria-label="Выбрать ${model.name}">Выбрать</button>`;
}

function productCard(model) {
  const marked = compared.has(model.id);
  return `<article data-product="${model.id}">
    <div class="card-heading"><h2>${model.name}</h2><strong class="price">${currency.format(model.price)}</strong></div>
    <p class="spec">${model.diagonal} · ${model.matrix} · ${model.resolution}</p>
    <p class="mode">${model.dpMode ? `DisplayPort · ${model.dpMode}` : `До ${model.refresh} Гц · ${model.inputs}`}</p>
    <div class="actions">
      <button type="button" class="mark" data-toggle="${model.id}" aria-pressed="${marked}"
        aria-label="В сравнение — ${model.name}"><span aria-hidden="true">${marked ? '✓' : '+'}</span> ${marked ? 'В сравнении' : 'В сравнение'}</button>
      ${choiceButton(model)}
    </div>
  </article>`;
}

function visibleMonitors() {
  return monitors.filter((model) =>
    (price.value === '' || model.price <= price.valueAsNumber) &&
    (!resolution.value || model.resolution === resolution.value) &&
    model.refresh >= Number(refresh.value) && (!displayport.checked || model.dpMode !== null)
  );
}

function renderCatalog() {
  const active = [price.value, resolution.value, refresh.value, displayport.checked].filter(Boolean).length;
  byId('active-filters').textContent = active ? ` · ${active}` : '';
  const visible = visibleMonitors();
  byId('results-count').textContent = `Найдено ${visible.length} из ${monitors.length}`;
  byId('products').innerHTML = visible.length ? visible.map(productCard).join('') :
    '<div class="empty"><h2>По этим условиям моделей нет</h2><p>Измените параметры или сбросьте фильтры.</p><button type="button" data-reset>Сбросить фильтры</button></div>';
}

function renderComparison() {
  const items = [...compared].map((id) => byModel.get(id));
  if (!items.length) {
    byId('comparison').innerHTML = '<div class="empty"><h2>Список сравнения пуст</h2><p>Добавьте интересующие модели кнопкой «В сравнение» в каталоге.</p><a href="#catalog">Перейти в каталог</a></div>';
    return;
  }
  const rows = [
    ['Цена', (m) => currency.format(m.price)],
    ['Диагональ', (m) => m.diagonal],
    ['Матрица', (m) => m.matrix],
    ['Разрешение', (m) => m.resolution],
    ['Частота через DisplayPort при этом разрешении', (m) => m.dpMode ?? 'Нет DisplayPort'],
    ['Максимальная частота экрана', (m) => `${m.refresh} Гц`],
    ['Видеовходы', (m) => m.inputs],
    ['Крепление VESA', (m) => m.mount],
    ['Штатная подставка', (m) => m.stand],
  ];
  const headings = items.map((m) =>
    `<th scope="col">${m.name}<button type="button" class="remove" data-toggle="${m.id}"
    aria-label="Убрать ${m.name} из сравнения">Убрать</button></th>`).join('');
  const body = rows.map(([label, value]) =>
    `<tr><th scope="row">${label}</th>${items.map((m) => `<td>${value(m)}</td>`).join('')}</tr>`).join('');
  const choice = items.map((m) => `<td>${choiceButton(m)}</td>`).join('');
  byId('comparison').innerHTML = `<div class="table-scroll" role="region" aria-label="Характеристики выбранных моделей" tabindex="0">
    <table style="--model-count: ${items.length}"><caption class="sr-only">Сравнение цен и характеристик мониторов</caption>
      <thead><tr><th scope="col">Модель</th>${headings}</tr></thead>
      <tbody>${body}<tr><th scope="row">Ваш выбор</th>${choice}</tr></tbody>
    </table></div>`;
}

function render() {
  const inComparison = currentScreen() === 'comparison';
  byId('catalog-view').hidden = inComparison;
  byId('compare-view').hidden = !inComparison;
  byId('compare-link').setAttribute('aria-current', inComparison ? 'page' : 'false');
  byId('catalog-link').setAttribute('aria-current', inComparison ? 'false' : 'page');
  byId('compared-count').textContent = compared.size;
  byId('receipt').hidden = !chosen;
  if (chosen) {
    const model = byModel.get(chosen);
    byId('chosen-model').textContent = `${model.name} · ${currency.format(model.price)}`;
  }
  document.title = inComparison ? 'Сравнение мониторов' : 'Каталог мониторов';
  if (inComparison) renderComparison();
  else renderCatalog();
}

function recordFilterChange(field, action = 'change') {
  recordEvent('filter_change', {
    field, action, max_price: price.value === '' ? null : price.valueAsNumber,
    resolution: resolution.value || null, min_hz: Number(refresh.value) || null,
    displayport: displayport.checked, result_count: visibleMonitors().length,
  });
  save();
}

function commitPrice() {
  if (price.value === committedPrice) return;
  committedPrice = price.value;
  recordFilterChange('price');
}

filters.addEventListener('input', () => {
  renderCatalog();
  save();
});
filters.addEventListener('change', (event) => {
  if (event.target === price) commitPrice();
  else recordFilterChange(event.target.id);
});
filters.addEventListener('submit', (event) => {
  event.preventDefault();
  commitPrice();
});

document.querySelector('main').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-reset')) {
    const hadFilters = Boolean(price.value || resolution.value || refresh.value || displayport.checked);
    filters.reset();
    committedPrice = '';
    renderCatalog();
    if (hadFilters) recordFilterChange('all', 'reset');
    const filterFocus = byId('filter-panel').open ? price : document.querySelector('#filter-panel summary');
    filterFocus.focus();
    return;
  }
  if (button.id === 'restart') {
    chosen = null;
    compared.clear();
    events = [];
    lastScreen = null;
    filters.reset();
    committedPrice = '';
    location.hash = 'catalog';
    render();
    recordScreenVisit();
    byId('catalog-title').focus();
    return;
  }
  if (button.dataset.choose && !chosen) {
    chosen = button.dataset.choose;
    render();
    recordEvent('model_select', { model_id: chosen });
    save();
    byId('receipt').focus();
    return;
  }
  const id = button.dataset.toggle;
  if (!id) return;
  const wasMarked = compared.has(id);
  if (wasMarked) compared.delete(id);
  else compared.add(id);
  recordEvent(wasMarked ? 'compare_remove' : 'compare_add', { model_id: id, model_count: compared.size });
  save();
  render();
  byId('announcement').textContent = `${byModel.get(id).name} ${wasMarked ? 'убран из сравнения' : 'добавлен в сравнение'}. В списке ${compared.size}.`;
  const nextFocus = location.hash === '#compare'
    ? document.querySelector('#comparison button, #comparison a')
    : document.querySelector(`#products [data-toggle="${id}"]`);
  nextFocus?.focus({ preventScroll: true });
});

window.addEventListener('hashchange', () => {
  render();
  recordScreenVisit();
  const heading = location.hash === '#compare' ? 'compare-title' : 'catalog-title';
  byId(heading).focus({ preventScroll: true });
  window.scrollTo(0, 0);
});

const narrowScreen = window.matchMedia('(max-width: 720px)');
byId('filter-panel').open = !narrowScreen.matches;
narrowScreen.addEventListener('change', (event) => {
  byId('filter-panel').open = !event.matches;
});
connectAnalytics();
restore();
committedPrice = price.value;
render();
recordScreenVisit();
