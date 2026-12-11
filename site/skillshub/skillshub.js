(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const el = {
    q: $('sl-q'), lede: $('sl-lede'), status: $('sl-status'),
    featured: $('sl-featured'), featuredGrid: $('sl-featured-grid'),
    browse: $('sl-browse'), cats: $('sl-cats'),
    platforms: $('sl-platforms'), results: $('sl-results'), grid: $('sl-grid'), empty: $('sl-empty')
  };
  const PLATFORMS = { claude: 'Claude', chatgpt: 'ChatGPT', gemini: 'Gemini' };
  const state = { skills: [], categories: [], cat: 'all', plat: 'all', q: '' };

  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const pad = (n) => String(n).padStart(2, '0');
  const plural = (n) => `${n.toLocaleString('en-US')} ${n === 1 ? 'skill' : 'skills'}`;
  const catLabel = (slug) => (state.categories.find((c) => c.slug === slug) || {}).label || '';

  function card(skill, number) {
    const art = make('article', 'sl-card');
    if (number || skill.creator) {
      const top = make('div', 'sl-card-top');
      top.append(make('span', 'sl-num', number ? pad(number) : ''));
      if (skill.creator) top.append(make('span', 'sl-badge', skill.creator));
      art.append(top);
    }
    art.append(make('h3', '', skill.title));
    if (skill.command) art.append(make('code', 'sl-cmd', skill.command));
    if (Array.isArray(skill.platforms) && skill.platforms.length) {
      const row = make('div', 'sl-plats');
      skill.platforms.forEach((id) => { if (PLATFORMS[id]) row.append(make('span', 'sl-plat', PLATFORMS[id])); });
      art.append(row);
    }
    art.append(make('p', '', skill.description || ''));
    const job = catLabel(skill.category);
    if (job) art.append(make('p', 'sl-job', job));
    if (skill.file) {
      const a = make('a', 'sl-download', 'Download');
      a.href = skill.file;
      a.setAttribute('download', '');
      a.setAttribute('aria-label', `Download ${skill.title}`);
      art.append(a);
    }
    return art;
  }

  function matches(skill) {
    if (state.cat !== 'all' && skill.category !== state.cat) return false;
    if (state.plat !== 'all' && !(skill.platforms || []).includes(state.plat)) return false;
    if (!state.q) return true;
    const hay = [skill.title, skill.command, skill.description, catLabel(skill.category), skill.creator].join(' ').toLowerCase();
    return state.q.split(/\s+/).every((word) => hay.includes(word));
  }

  function renderCats() {
    el.cats.replaceChildren();
    const counts = new Map();
    state.skills.forEach((s) => counts.set(s.category, (counts.get(s.category) || 0) + 1));
    const entries = [{ slug: 'all', label: 'All', count: state.skills.length }]
      .concat(state.categories.filter((c) => counts.has(c.slug)).map((c) => ({ slug: c.slug, label: c.label, count: counts.get(c.slug) })));
    entries.forEach((entry) => {
      const b = make('button', 'sl-cat');
      b.type = 'button';
      b.setAttribute('aria-pressed', String(state.cat === entry.slug));
      b.append(document.createTextNode(entry.label), make('span', '', entry.count.toLocaleString('en-US')));
      b.addEventListener('click', () => { state.cat = entry.slug; sync(); });
      el.cats.append(b);
    });
  }

  function renderPlatforms() {
    el.platforms.replaceChildren();
    const present = Object.keys(PLATFORMS).filter((id) => state.skills.some((s) => (s.platforms || []).includes(id)));
    el.platforms.hidden = present.length < 2;
    if (present.length < 2) return;
    [['all', 'All platforms']].concat(present.map((id) => [id, PLATFORMS[id]])).forEach(([id, label]) => {
      const b = make('button', 'sl-cat', label);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(state.plat === id));
      b.addEventListener('click', () => { state.plat = id; sync(); });
      el.platforms.append(b);
    });
  }

  function render() {
    const filtering = state.cat !== 'all' || state.plat !== 'all' || state.q !== '';
    const list = state.skills.filter(matches);
    const featured = state.skills.filter((s) => s.featured);

    el.featured.hidden = filtering || featured.length === 0;
    el.featuredGrid.replaceChildren(...featured.map((s, i) => card(s, i + 1)));

    el.results.hidden = false;
    $('sl-results-h').textContent = filtering ? 'Results' : 'All skills';
    el.grid.replaceChildren(...list.map((s) => card(s)));
    el.status.textContent = filtering
      ? (list.length ? `Showing ${list.length.toLocaleString('en-US')} of ${plural(state.skills.length)}.` : 'No skills match. Try another word or pick All.')
      : '';
    renderCats();
    renderPlatforms();
  }

  function sync() {
    try {
      const params = new URLSearchParams();
      if (state.cat !== 'all') params.set('job', state.cat);
      if (state.plat !== 'all') params.set('platform', state.plat);
      if (state.q) params.set('q', state.q);
      const hash = params.toString();
      history.replaceState(null, '', hash ? `#${hash}` : location.pathname + location.search);
    } catch (e) { /* history unavailable, state still applies */ }
    render();
  }

  function readHash() {
    const params = new URLSearchParams(location.hash.replace(/^#/, ''));
    const job = params.get('job');
    if (job && state.categories.some((c) => c.slug === job)) state.cat = job;
    const plat = params.get('platform');
    if (plat && PLATFORMS[plat]) state.plat = plat;
    state.q = (params.get('q') || '').trim().toLowerCase();
    el.q.value = params.get('q') || '';
  }

  fetch('skillshub/skills.json', { cache: 'no-cache' })
    .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then((data) => {
      state.skills = Array.isArray(data.skills) ? data.skills : [];
      state.categories = Array.isArray(data.categories) ? data.categories : [];
      if (!state.skills.length) {
        el.status.textContent = '';
        el.empty.hidden = false;
        return;
      }
      el.lede.textContent = `${plural(state.skills.length)} for Claude, ChatGPT and Gemini, sorted by job. Download one and add it to your assistant.`;
      if (data.featured_note) $('sl-featured-sub').textContent = data.featured_note;
      el.browse.hidden = false;
      el.q.disabled = false;
      readHash();
      render();
      el.q.addEventListener('input', () => { state.q = el.q.value.trim().toLowerCase(); sync(); });
    })
    .catch(() => { el.status.textContent = 'Skills could not load. Refresh the page to try again.'; });
})();
