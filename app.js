'use strict';

const el = id => document.getElementById(id);
const LANG_KEY = 'pet-toxic-check.language';
const SAVED_KEY = 'pet-toxic-check.saved';
const QUICK_IDS = ['grapes-raisins', 'chocolate-dark', 'onion', 'xylitol-gum', 'lily-true', 'apple'];
const ICON_PATHS = {
  safe: '<circle cx="12" cy="12" r="9"/><path d="m8.2 12.2 2.6 2.6 5.2-5.4"/>',
  caution: '<path d="M12 3.2 2.8 19.6h18.4L12 3.2Z"/><path d="M12 9.4v4.6"/><circle cx="12" cy="16.8" r="0.7" fill="currentColor"/>',
  toxic: '<circle cx="12" cy="12" r="9"/><path d="m8.8 8.8 6.4 6.4M15.2 8.8l-6.4 6.4"/>',
  dog: '<path d="M7 10 4.5 7.5 3.5 11l2.5 2"/><path d="M17 10 19.5 7.5 20.5 11l-2.5 2"/><circle cx="12" cy="12" r="5.5"/><circle cx="10.2" cy="11.2" r="0.6" fill="currentColor"/><circle cx="13.8" cy="11.2" r="0.6" fill="currentColor"/><path d="M10.7 14.3h2.6l-1.3 1.2Z" fill="currentColor"/>',
  cat: '<path d="M6.8 10.2 6.2 4.8l4.1 2.7h3.4l4.1-2.7-.6 5.4"/><circle cx="12" cy="13.2" r="5.4"/><circle cx="10.2" cy="12.4" r="0.6" fill="currentColor"/><circle cx="13.8" cy="12.4" r="0.6" fill="currentColor"/><path d="M11 15h2l-1 1Z" fill="currentColor"/>',
  star: '<path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8-4.2-4.1 5.8-.8L12 3.6Z"/>'
};

const SVG_NS = 'http://www.w3.org/2000/svg';
function makeSvg(name, size = 14, filled = false) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', filled ? 'currentColor' : 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const inner = ICON_PATHS[name] || '';
  const tpl = document.createElementNS(SVG_NS, 'g');
  // Static built-in SVG path strings only (no user data).
  tpl.innerHTML = inner;
  svg.append(tpl);
  return svg;
}

const VALID_IDS = new Set(PET_FOODS.map(f => f.id));
const FOOD_BY_ID = new Map(PET_FOODS.map(f => [f.id, f]));
const CAT_BY_ID = new Map(FOOD_CATEGORIES.map(c => [c.id, c]));

const state = {
  langChoice: null,
  query: '',
  species: 'all', // 'all' | 'dog' | 'cat'
  status: 'all',  // 'all' | 'toxic' | 'caution' | 'safe' | 'saved'
  cat: 'all',
  saved: new Set(),
  activeFoodId: null
};

const languageSelect = el('language');
const helpDialog = el('helpDialog');
const detailDialog = el('detailDialog');
const emergencyDialog = el('emergencyDialog');
const searchInput = el('search');
const clearSearchBtn = el('clearSearch');
const foodList = el('foodList');
const emptyState = el('emptyState');
const toast = el('toast');
let toastTimer = 0;

function loadSaved() {
  const out = new Set();
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    if (!raw) return out;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      for (const id of parsed) {
        if (typeof id === 'string' && VALID_IDS.has(id)) out.add(id);
      }
    }
  } catch {}
  return out;
}

function persistSaved() {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify([...state.saved]));
  } catch {}
}

function currentLang() {
  return state.langChoice || detectLanguage(navigator.languages, navigator.language);
}
function isZh(code = currentLang()) {
  return code === 'zh-TW';
}
function t(key, vars) {
  const dict = messages[currentLang()] || messages.en;
  let str = dict[key] ?? messages.en[key] ?? '';
  if (vars) {
    for (const [k, v] of Object.entries(vars)) str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}

function showToast(message, durationMs = 1800) {
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.textContent = String(message ?? '');
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function primaryName(food, code = currentLang()) {
  return isZh(code) ? food.zh : food.en;
}
function secondaryName(food, code = currentLang()) {
  return isZh(code) ? food.en : food.zh;
}
function foodSummary(food, code = currentLang()) {
  return isZh(code) ? food.zhSum : food.enSum;
}
function foodTip(food, code = currentLang()) {
  return isZh(code) ? food.zhTip : food.enTip;
}
function foodSym(food, code = currentLang()) {
  return isZh(code) ? food.zhSym : food.enSym;
}
function categoryName(catId, code = currentLang()) {
  const c = CAT_BY_ID.get(catId);
  return c ? (isZh(code) ? c.zh : c.en) : catId;
}
function statusText(entry) {
  if (entry.s === 'safe') return t('statusSafe');
  if (entry.s === 'caution') return t('statusCaution');
  return entry.sev === 2 ? t('statusEmergency') : t('statusToxic');
}

function itemMatchesSpeciesStatus(food, species, statusFilter) {
  if (statusFilter === 'all') return true;
  if (statusFilter === 'saved') return state.saved.has(food.id);
  if (species === 'dog') return food.dog.s === statusFilter;
  if (species === 'cat') return food.catS.s === statusFilter;
  if (statusFilter === 'toxic') return food.dog.s === 'toxic' || food.catS.s === 'toxic';
  if (statusFilter === 'caution') return food.dog.s === 'caution' || food.catS.s === 'caution';
  return food.dog.s === 'safe' && food.catS.s === 'safe';
}

function normalizeQuery(str) {
  return String(str || '').trim().toLowerCase().normalize('NFKC');
}

function matchesSearch(food, q) {
  if (!q) return true;
  const hay = [
    food.zh, food.en, food.alias, food.zhSum, food.enSum,
    food.zhTip, food.enTip, food.zhSym, food.enSym,
    categoryName(food.cat, 'zh-TW'), categoryName(food.cat, 'en')
  ].join(' ').toLowerCase().normalize('NFKC');
  return q.split(/\s+/).every(tok => hay.includes(tok));
}

function filteredBase() {
  const q = normalizeQuery(state.query);
  return PET_FOODS.filter(food => {
    if (state.cat !== 'all' && food.cat !== state.cat) return false;
    return matchesSearch(food, q);
  });
}

function sortFoods(list) {
  return [...list].sort((a, b) => {
    if (state.species === 'dog') {
      if (a.pop !== b.pop && (a.pop <= 30 || b.pop <= 30)) return a.pop - b.pop;
      return a.dog.rank - b.dog.rank || a.pop - b.pop;
    }
    if (state.species === 'cat') {
      if (a.pop !== b.pop && (a.pop <= 30 || b.pop <= 30)) return a.pop - b.pop;
      return a.catS.rank - b.catS.rank || a.pop - b.pop;
    }
    return a.pop - b.pop;
  });
}

function renderQuickChips() {
  const wrap = el('quickWrap');
  const box = el('quickChips');
  const show = !state.query.trim();
  wrap.hidden = !show;
  if (!show) return;
  box.replaceChildren();
  for (const id of QUICK_IDS) {
    const food = FOOD_BY_ID.get(id);
    if (!food) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip-quick';
    const shortLabel = primaryName(food).split(/\s*[\/（(]/)[0].trim();
    btn.textContent = shortLabel;
    btn.onclick = () => {
      state.query = shortLabel;
      state.status = 'all';
      state.cat = 'all';
      searchInput.value = state.query;
      syncUrlQuery();
      renderAll();
    };
    box.append(btn);
  }
}

function renderSpeciesTabs() {
  const box = el('speciesTabs');
  box.replaceChildren();
  const options = [
    { id: 'all', label: t('speciesAll'), icon: null },
    { id: 'dog', label: t('speciesDog'), icon: 'dog' },
    { id: 'cat', label: t('speciesCat'), icon: 'cat' }
  ];
  for (const opt of options) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'seg-btn';
    btn.setAttribute('aria-pressed', String(state.species === opt.id));
    if (opt.icon) btn.append(makeSvg(opt.icon, 15));
    const span = document.createElement('span');
    span.textContent = opt.label;
    btn.append(span);
    btn.onclick = () => {
      state.species = opt.id;
      renderAll();
    };
    box.append(btn);
  }
}

function renderStatusTabs(baseList) {
  const box = el('statusTabs');
  box.replaceChildren();
  const defs = [
    { id: 'all', label: t('statusAll'), dot: null },
    { id: 'toxic', label: t('statusToxic'), dot: 'dot-toxic' },
    { id: 'caution', label: t('statusCaution'), dot: 'dot-caution' },
    { id: 'safe', label: t('statusSafe'), dot: 'dot-safe' },
    { id: 'saved', label: t('statusSaved'), dot: null }
  ];
  for (const def of defs) {
    const count = baseList.filter(f => itemMatchesSpeciesStatus(f, state.species, def.id)).length;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'status-chip';
    btn.dataset.status = def.id;
    btn.setAttribute('aria-pressed', String(state.status === def.id));
    if (def.dot) {
      const dot = document.createElement('span');
      dot.className = 'dot ' + def.dot;
      dot.setAttribute('aria-hidden', 'true');
      btn.append(dot);
    }
    const label = document.createElement('span');
    label.textContent = def.label;
    const num = document.createElement('span');
    num.className = 'num';
    num.textContent = String(count);
    btn.append(label, num);
    btn.onclick = () => {
      state.status = def.id;
      renderAll();
    };
    box.append(btn);
  }
}

function renderCategoryTabs() {
  const box = el('categoryTabs');
  box.replaceChildren();
  for (const c of FOOD_CATEGORIES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cat-chip';
    btn.setAttribute('aria-pressed', String(state.cat === c.id));
    btn.textContent = isZh() ? c.zh : c.en;
    btn.onclick = () => {
      state.cat = c.id;
      renderAll();
    };
    box.append(btn);
  }
}

function makeBadge(speciesKey, entry) {
  const span = document.createElement('span');
  const isEmergency = entry.s === 'toxic' && entry.sev === 2;
  span.className = `badge badge-${entry.s}` + (isEmergency ? ' badge-emergency' : '');
  span.append(makeSvg(entry.s, 13));
  const label = document.createElement('span');
  label.textContent = `${t(speciesKey)} · ${statusText(entry)}`;
  span.append(label);
  return span;
}

function renderFoodList(list) {
  foodList.replaceChildren();
  el('resultCount').textContent = t('countLabel', { n: list.length });
  clearSearchBtn.hidden = !state.query;

  if (!list.length) {
    emptyState.hidden = false;
    if (state.status === 'saved' && !state.saved.size) {
      el('emptyTitle').textContent = t('savedEmpty');
      el('emptyHint').textContent = '';
    } else {
      el('emptyTitle').textContent = t('noResults');
      el('emptyHint').textContent = t('noResultsHint');
    }
    return;
  }
  emptyState.hidden = true;

  const frag = document.createDocumentFragment();
  for (const food of list) {
    const card = document.createElement('article');
    const emergency = (state.species !== 'cat' && food.dog.sev === 2) ||
                      (state.species !== 'dog' && food.catS.sev === 2);
    card.className = 'food-card' + (emergency ? ' card-emergency' : '');

    const mainBtn = document.createElement('button');
    mainBtn.type = 'button';
    mainBtn.className = 'food-card-main';
    mainBtn.onclick = () => openDetail(food.id);

    const top = document.createElement('div');
    top.className = 'card-top';
    const title = document.createElement('strong');
    title.className = 'food-name';
    title.textContent = primaryName(food);
    const alt = document.createElement('span');
    alt.className = 'food-alt';
    alt.textContent = `${secondaryName(food)} · ${categoryName(food.cat)}`;
    top.append(title, alt);

    const badges = document.createElement('div');
    badges.className = 'badges';
    if (state.species === 'dog') {
      badges.append(makeBadge('dogLabel', food.dog), makeBadge('catLabel', food.catS));
    } else if (state.species === 'cat') {
      badges.append(makeBadge('catLabel', food.catS), makeBadge('dogLabel', food.dog));
    } else {
      badges.append(makeBadge('dogLabel', food.dog), makeBadge('catLabel', food.catS));
    }

    const sum = document.createElement('p');
    sum.className = 'food-summary';
    sum.textContent = foodSummary(food);

    mainBtn.append(top, badges, sum);

    const fav = document.createElement('button');
    fav.type = 'button';
    fav.className = 'fav-btn';
    const isSaved = state.saved.has(food.id);
    fav.setAttribute('aria-pressed', String(isSaved));
    fav.setAttribute('aria-label', `${isSaved ? t('favRemove') : t('favAdd')}: ${primaryName(food)}`);
    fav.append(makeSvg('star', 18, isSaved));
    fav.onclick = () => toggleSave(food.id);

    card.append(mainBtn, fav);
    frag.append(card);
  }
  foodList.append(frag);
}

function toggleSave(id) {
  if (!VALID_IDS.has(id)) return;
  if (state.saved.has(id)) state.saved.delete(id);
  else state.saved.add(id);
  persistSaved();
  renderAll();
  if (state.activeFoodId === id && detailDialog.open) renderDetail(FOOD_BY_ID.get(id));
}

function verdictCard(speciesKey, iconName, entry) {
  const box = document.createElement('div');
  box.className = `verdict-box verdict-${entry.s}`;
  const sp = document.createElement('div');
  sp.className = 'verdict-species';
  sp.append(makeSvg(iconName, 16));
  const spText = document.createElement('span');
  spText.textContent = t(speciesKey);
  sp.append(spText);
  const lb = document.createElement('div');
  lb.className = 'verdict-label';
  lb.append(makeSvg(entry.s, 17));
  const lbText = document.createElement('span');
  lbText.textContent = statusText(entry);
  lb.append(lbText);
  box.append(sp, lb);
  return box;
}

function renderDetail(food) {
  if (!food) return;
  el('detailCat').textContent = categoryName(food.cat);
  el('detailTitle').textContent = primaryName(food);
  el('detailSub').textContent = secondaryName(food);
  el('detailSummary').textContent = foodSummary(food);
  el('detailTip').textContent = foodTip(food);

  const verdicts = el('detailVerdicts');
  verdicts.replaceChildren(
    verdictCard('dogLabel', 'dog', food.dog),
    verdictCard('catLabel', 'cat', food.catS)
  );

  const sym = foodSym(food);
  el('detailSymBlock').hidden = !sym;
  el('detailSym').textContent = sym;

  const isRisky = food.dog.s === 'toxic' || food.catS.s === 'toxic';
  el('detailEmergencyBtn').hidden = !isRisky;

  const saveBtn = el('detailSaveBtn');
  const saved = state.saved.has(food.id);
  saveBtn.replaceChildren(makeSvg('star', 16, saved));
  const st = document.createElement('span');
  st.textContent = saved ? t('savedBtn') : t('saveBtn');
  saveBtn.append(st);
  saveBtn.classList.toggle('is-saved', saved);
}

function openDetail(id) {
  const food = FOOD_BY_ID.get(id);
  if (!food) return;
  state.activeFoodId = id;
  renderDetail(food);
  if (!detailDialog.open) detailDialog.showModal();
}

function buildFoodText(food) {
  const dogLabel = `${t('dogLabel')}: ${statusText(food.dog)}`;
  const catLabel = `${t('catLabel')}: ${statusText(food.catS)}`;
  const lines = [
    `${primaryName(food)} (${secondaryName(food)})`,
    `${dogLabel} | ${catLabel}`,
    foodSummary(food),
    `${t('detailTipTitle')}: ${foodTip(food)}`
  ];
  const sym = foodSym(food);
  if (sym) lines.push(`${t('detailSymTitle')}: ${sym}`);
  return lines.join('\n');
}

function fallbackCopy(text) {
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

async function copyText(text, successMsg) {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
      return;
    }
  } catch {}
  showToast(fallbackCopy(text) ? successMsg : t('copyFailed'));
}

async function shareFood(food) {
  const text = buildFoodText(food);
  let url = '';
  if (location.protocol !== 'file:') {
    const u = new URL(location.href);
    u.searchParams.set('q', food.en.split(' (')[0].split(' / ')[0]);
    url = u.href;
  }
  try {
    if (typeof navigator.share === 'function') {
      await navigator.share({ title: `${t('shareTitle')} · ${primaryName(food)}`, text, ...(url ? { url } : {}) });
      return;
    }
  } catch (err) {
    if (err?.name === 'AbortError') return;
  }
  await copyText(url ? `${text}\n${url}` : text, url ? t('shared') : t('copied'));
}

function syncUrlQuery() {
  if (location.protocol === 'file:') return;
  try {
    const url = new URL(location.href);
    if (state.query.trim()) url.searchParams.set('q', state.query.trim());
    else url.searchParams.delete('q');
    history.replaceState(null, '', url);
  } catch {}
}

function exportBackup() {
  const payload = {
    app: 'pet-toxic-check',
    version: RELEASE,
    exportedAt: new Date().toISOString(),
    savedIds: [...state.saved]
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  const day = payload.exportedAt.slice(0, 10);
  const blobUrl = URL.createObjectURL(blob);
  a.setAttribute('href', blobUrl);
  a.download = `pet-safe-foods-saved-${day}.json`;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 2000);
  el('backupStatus').textContent = t('exportDone');
  showToast(t('exportDone'));
}

async function importBackup(file) {
  if (!file) return;
  try {
    const text = await file.text();
    const data = JSON.parse(text);
    const ids = Array.isArray(data?.savedIds) ? data.savedIds : Array.isArray(data) ? data : null;
    if (!ids) throw Error('Invalid schema');
    let added = 0;
    for (const id of ids) {
      if (typeof id === 'string' && VALID_IDS.has(id)) {
        state.saved.add(id);
        added++;
      }
    }
    persistSaved();
    renderAll();
    const msg = t('importDone', { n: added });
    el('backupStatus').textContent = msg;
    showToast(msg);
  } catch {
    el('backupStatus').textContent = t('importFailed');
    showToast(t('importFailed'));
  } finally {
    el('importJsonFile').value = '';
  }
}

const confirmDialog = el('confirmDialog');
let confirmResolver = null;
function openConfirmDialog(message) {
  return new Promise(resolve => {
    confirmResolver = resolve;
    el('confirmMessage').textContent = message;
    confirmDialog.showModal();
  });
}
function finishConfirm(ok) {
  if (confirmDialog.open) confirmDialog.close();
  const r = confirmResolver;
  confirmResolver = null;
  if (r) r(ok);
}

async function clearSaved() {
  if (!state.saved.size) {
    el('backupStatus').textContent = t('savedEmpty');
    return;
  }
  const ok = await openConfirmDialog(t('clearSavedConfirm', { n: state.saved.size }));
  if (!ok) return;
  state.saved.clear();
  persistSaved();
  renderAll();
  el('backupStatus').textContent = t('clearSavedDone');
  showToast(t('clearSavedDone'));
}

function renderAll() {
  renderQuickChips();
  renderSpeciesTabs();
  const base = filteredBase();
  renderStatusTabs(base);
  renderCategoryTabs();
  const shown = sortFoods(base.filter(f => itemMatchesSpeciesStatus(f, state.species, state.status)));
  renderFoodList(shown);
}

function translate() {
  const code = currentLang();
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  document.title = t('appTitle');
  languageSelect.options[0].textContent = t('auto');
  languageSelect.value = state.langChoice || 'auto';
  el('language').setAttribute('aria-label', t('language'));
  el('help').setAttribute('aria-label', t('help'));
  for (const closeId of ['close', 'closeDetail', 'closeEmergency']) {
    el(closeId).setAttribute('aria-label', t('close'));
  }
  searchInput.placeholder = t('searchPlaceholder');
  searchInput.setAttribute('aria-label', t('searchLabel'));
  clearSearchBtn.setAttribute('aria-label', t('clearSearch'));
  el('speciesTabs').setAttribute('aria-label', t('speciesLabel'));
  for (const node of document.querySelectorAll('[data-text]')) {
    node.textContent = t(node.dataset.text);
  }
  const fb = el('feedback');
  if (fb) {
    const params = new URLSearchParams({ app: 'pet-toxic-check', v: RELEASE, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  renderAll();
  if (detailDialog.open && state.activeFoodId) renderDetail(FOOD_BY_ID.get(state.activeFoodId));
}

function closeOnBackdrop(dlg) {
  dlg.addEventListener('click', ev => {
    if (ev.target === dlg) dlg.close();
  });
}

// Init
el('version').textContent = RELEASE + ' · Beta';
state.saved = loadSaved();
const initParams = new URLSearchParams(location.search);
state.langChoice = matchLanguage(initParams.get('lang'));
try { state.langChoice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}
const initQ = initParams.get('q');
if (initQ) {
  state.query = initQ;
  searchInput.value = initQ;
}

languageSelect.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) languageSelect.add(new Option(text.name, code));
languageSelect.onchange = () => {
  state.langChoice = matchLanguage(languageSelect.value);
  try {
    if (state.langChoice) localStorage.setItem(LANG_KEY, state.langChoice);
    else localStorage.removeItem(LANG_KEY);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};
window.addEventListener('languagechange', () => { if (!state.langChoice) translate(); });

searchInput.addEventListener('input', () => {
  state.query = searchInput.value;
  syncUrlQuery();
  renderAll();
});
clearSearchBtn.onclick = () => {
  state.query = '';
  searchInput.value = '';
  syncUrlQuery();
  renderAll();
  searchInput.focus();
};
el('resetFilters').onclick = () => {
  state.query = '';
  state.species = 'all';
  state.status = 'all';
  state.cat = 'all';
  searchInput.value = '';
  syncUrlQuery();
  renderAll();
};

el('help').onclick = () => helpDialog.showModal();
el('openInstallHint').onclick = () => {
  helpDialog.showModal();
  el('backupSection')?.scrollIntoView({ block: 'start' });
};
el('emergencyBtn').onclick = () => emergencyDialog.showModal();
el('detailEmergencyBtn').onclick = () => {
  detailDialog.close();
  emergencyDialog.showModal();
};
el('detailSaveBtn').onclick = () => {
  if (state.activeFoodId) toggleSave(state.activeFoodId);
};
el('detailCopyBtn').onclick = () => {
  const food = FOOD_BY_ID.get(state.activeFoodId);
  if (food) copyText(buildFoodText(food), t('copied'));
};
el('detailShareBtn').onclick = () => {
  const food = FOOD_BY_ID.get(state.activeFoodId);
  if (food) shareFood(food);
};
el('exportJson').onclick = exportBackup;
el('importJsonBtn').onclick = () => el('importJsonFile').click();
el('importJsonFile').onchange = ev => importBackup(ev.target.files?.[0]);
el('helpShareBtn').onclick = async () => {
  const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : 'https://peterkuo.github.io/pet-toxic-check/';
  const title = t('appTitle');
  if (typeof navigator.share === 'function') {
    try { await navigator.share({ title, url }); return; } catch (err) { if (err?.name === 'AbortError') return; }
  }
  copyText(url, t('copied'));
};
el('confirmOkBtn').onclick = () => finishConfirm(true);
el('confirmCancelBtn').onclick = () => finishConfirm(false);
confirmDialog.addEventListener('close', () => { if (confirmResolver) finishConfirm(false); });
el('clearSaved').onclick = clearSaved;

for (const d of [helpDialog, detailDialog, emergencyDialog, confirmDialog]) closeOnBackdrop(d);

document.addEventListener('keydown', ev => {
  if (ev.key === '/' && document.activeElement !== searchInput && ![helpDialog, detailDialog, emergencyDialog, confirmDialog].some(d => d.open)) {
    ev.preventDefault();
    searchInput.focus();
  }
});

translate();
