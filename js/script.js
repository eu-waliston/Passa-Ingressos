const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = n => (Number(n) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const clone = o => JSON.parse(JSON.stringify(o));
const rnd = n => Math.random().toString(36).slice(2, 2 + n).toUpperCase();
const nowISO = () => new Date().toISOString();
const ago = d => new Date(Date.now() - d * 86400000).toISOString();

const _dtf = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const fdate = s => { if (!s) return '—'; const d = new Date(s); return isNaN(d) ? '—' : _dtf.format(d).replace('.', ''); };
const dshort = s => { const d = new Date(s); return { day: d.getDate(), mon: d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '').toUpperCase() }; };

let _tt;
function toast(msg, type = 'ok') {
    const el = $('#toast');
    el.textContent = msg;
    el.className = 'toast show ' + type;
    clearTimeout(_tt);
    _tt = setTimeout(() => { el.className = 'toast'; }, 2800);
}

/* ------------------------- QR visual ------------------------- */
function qrSvg(seed) {
    const N = 25;
    let h = 2166136261 >>> 0;
    for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    const rand = () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; };
    const finder = (x, y) => {
        const fx = x >= N - 7 ? x - (N - 7) : x;
        const fy = y >= N - 7 ? y - (N - 7) : y;
        return fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx >= 2 && fx <= 4 && fy >= 2 && fy <= 4);
    };
    let d = '';
    for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
            const inFinder = (x < 7 && y < 7) || (x >= N - 7 && y < 7) || (x < 7 && y >= N - 7);
            const on = inFinder ? finder(x, y) : rand() > 0.5;
            if (on) d += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
        }
    }
    return `<svg viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges" fill="#0b1220" role="img" aria-label="QR Code do ingresso">${d}</svg>`;
}

/* ------------------------- constantes ------------------------- */
const EMOJI = { Música: '🎶', Tecnologia: '💻', Teatro: '🎭', Esporte: '🏃', Gastronomia: '🍽️', Curso: '📚' };
const EMOJIS_PICK = ['🎶', '💻', '🎭', '🏃', '🥩', '📷', '🎤', '🎨', '🎬', '🍺', '⚽', '🎪', '🎓', '🎉', '🎫', '🌊', '🚀', '🍕'];
const GRADS = [
    '#4338ca,#6d28d9', '#3b5bfd,#00c6ff', '#c2410c,#f59e0b', '#12a150,#7ddc8a',
    '#8a3ffc,#d946ef', '#0ea5e9,#6366f1', '#ff7a59,#ffb347', '#1e1b4b,#4338ca'
];
const STATUS_LABEL = { published: 'Publicado', pending: 'Pendente', draft: 'Rascunho', archived: 'Arquivado' };

const EVENT_COVERS = {
    Música: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=1200&q=85',
    Tecnologia: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=85',
    Teatro: 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=85',
    Esporte: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=85',
    Gastronomia: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=85',
    Curso: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=85',
    default: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=85'
};
function eventImage(ev) {
    return EVENT_COVERS[ev?.cat] || EVENT_COVERS.default;
}


const DEFAULT_SETTINGS = {
    platformName: 'Passa Ingressos',
    feePct: 8,
    maxPerOrder: 6,
    maintenance: false,
    maintenanceMsg: 'Estamos realizando uma manutenção rápida. As compras voltam em instantes.',
    announcement: '',
    paymentMethods: { pix: true, card: true, boleto: true },
    featuredEventId: 'e1'
};

const SEED_EVENTS = [
    {
        id: 'e1', title: 'Festival Sol & Mar', cat: 'Música', city: 'Florianópolis, SC', venue: 'Praia do Campeche',
        date: '2027-01-24T18:00', emoji: '🎶', grad: '#ff7a59,#ffb347', orgId: 'demo', status: 'published', createdAt: ago(120),
        desc: 'Dois palcos, 12 atrações e o melhor pôr do sol da ilha. Praça de alimentação, área premium, estacionamento e acesso totalmente digital.',
        tiers: [{ id: 'e1t1', name: 'Pista', price: 120, qty: 300 }, { id: 'e1t2', name: 'VIP', price: 280, qty: 80 }]
    },

    {
        id: 'e2', title: 'DevConf Brasil 2027', cat: 'Tecnologia', city: 'São Paulo, SP', venue: 'Centro de Convenções Expo',
        date: '2027-03-12T09:00', emoji: '💻', grad: '#3b5bfd,#00c6ff', orgId: 'demo', status: 'published', createdAt: ago(110),
        desc: 'Palestras sobre IA, desenvolvimento web e nuvem com especialistas de todo o país. Inclui coffee break e certificado de participação.',
        tiers: [{ id: 'e2t1', name: 'Estudante', price: 90, qty: 100 }, { id: 'e2t2', name: 'Profissional', price: 260, qty: 200 }]
    },

    {
        id: 'e3', title: 'O Auto da Compadecida', cat: 'Teatro', city: 'Porto Alegre, RS', venue: 'Theatro São Pedro',
        date: '2026-12-20T20:00', emoji: '🎭', grad: '#8a3ffc,#d946ef', orgId: 'demo', status: 'published', createdAt: ago(90),
        desc: 'O clássico de Ariano Suassuna em montagem especial com figurinos originais e trilha ao vivo.',
        tiers: [{ id: 'e3t1', name: 'Inteira', price: 80, qty: 120 }, { id: 'e3t2', name: 'Meia-entrada', price: 40, qty: 60 }]
    },

    {
        id: 'e4', title: 'Corrida da Cidade 10K', cat: 'Esporte', city: 'Santa Maria, RS', venue: 'Parque Itaimbé',
        date: '2027-02-07T07:00', emoji: '🏃', grad: '#12a150,#7ddc8a', orgId: 'demo', status: 'published', createdAt: ago(80),
        desc: 'Percursos de 5K e 10K com kit do atleta, medalha de participação e hidratação em todo o trajeto.',
        tiers: [{ id: 'e4t1', name: '5K', price: 70, qty: 400 }, { id: 'e4t2', name: '10K', price: 95, qty: 400 }]
    },

    {
        id: 'e5', title: 'Noite do Churrasco Gaúcho', cat: 'Gastronomia', city: 'Santa Maria, RS', venue: 'Galpão do Parque',
        date: '2027-01-09T19:30', emoji: '🥩', grad: '#c2410c,#f59e0b', orgId: 'demo', status: 'published', createdAt: ago(70),
        desc: 'Rodízio de cortes nobres com música ao vivo, open de bebidas não alcoólicas e sobremesa colonial.',
        tiers: [{ id: 'e5t1', name: 'Individual', price: 110, qty: 150 }, { id: 'e5t2', name: 'Mesa para 4', price: 400, qty: 30 }]
    },

    {
        id: 'e6', title: 'Workshop de Fotografia', cat: 'Curso', city: 'Online', venue: 'Transmissão ao vivo',
        date: '2026-12-18T19:00', emoji: '📷', grad: '#0ea5e9,#6366f1', orgId: 'demo', status: 'published', createdAt: ago(60),
        desc: 'Aprenda composição, luz e edição em 3 horas de aula prática, com certificado digital incluso.',
        tiers: [{ id: 'e6t1', name: 'Acesso ao vivo', price: 49, qty: 200 }]
    }
];

const SEED_ORDERS = [
    {
        id: 'ING-A1B2C3', eventId: 'e3', userId: 'u-cli',
        buyer: { name: 'Ana Souza', email: 'ana@cliente.com', cpf: '12345678900' },
        items: [{ tierId: 'e3t1', name: 'Inteira', price: 80, qty: 2 }],
        tickets: [
            { code: 'TK8F2A9C1D', tierId: 'e3t1', name: 'Inteira', used: false, usedAt: null },
            { code: 'TK5E7B3A2C', tierId: 'e3t1', name: 'Inteira', used: true, usedAt: ago(2) }
        ],
        subtotal: 160, discount: 0, fee: 12.8, total: 172.8,
        method: 'Pix', status: 'pago', createdAt: ago(45)
    },

    {
        id: 'ING-D4E5F6', eventId: 'e2', userId: 'u-cli',
        buyer: { name: 'Ana Souza', email: 'ana@cliente.com', cpf: '12345678900' },
        items: [{ tierId: 'e2t2', name: 'Profissional', price: 260, qty: 1 }],
        tickets: [{ code: 'TK1A2B3C4D', tierId: 'e2t2', name: 'Profissional', used: false, usedAt: null }],
        subtotal: 260, discount: 0, fee: 20.8, total: 280.8,
        method: 'Cartão', status: 'pago', createdAt: ago(20)
    },

    {
        id: 'ING-G7H8I9', eventId: 'e6', userId: 'u-cli',
        buyer: { name: 'Ana Souza', email: 'ana@cliente.com', cpf: '12345678900' },
        items: [{ tierId: 'e6t1', name: 'Acesso ao vivo', price: 49, qty: 1 }],
        tickets: [{ code: 'TK9Z8Y7X6W', tierId: 'e6t1', name: 'Acesso ao vivo', used: false, usedAt: null }],
        subtotal: 49, discount: 0, fee: 3.92, total: 52.92,
        method: 'Boleto', status: 'aguardando', createdAt: ago(3)
    }
];

/* ------------------------- banco local ------------------------- */
const KEY = 'passa.ingressos.v3';
const OLD_KEY = 'passa.ingressos.v2';

function freshDB() {
    return {
        users: [
            { id: 'demo', name: 'Organizador Demo', email: 'demo@passa.com', pass: 'demo123', role: 'admin', active: true, createdAt: ago(180) },
            { id: 'u-org', name: 'Rafa Promoções', email: 'rafa@org.com', pass: 'org12345', role: 'organizer', active: true, createdAt: ago(90) },
            { id: 'u-cli', name: 'Ana Souza', email: 'ana@cliente.com', pass: 'cliente123', role: 'customer', active: true, createdAt: ago(60) }
        ],
        session: null,
        events: clone(SEED_EVENTS),
        orders: clone(SEED_ORDERS),
        cart: null,
        settings: clone(DEFAULT_SETTINGS),
        logs: []
    };
}

function loadDB() {
    try {
        const raw = localStorage.getItem(KEY);
        if (raw) {
            const d = JSON.parse(raw);
            if (d && Array.isArray(d.users) && Array.isArray(d.events) && Array.isArray(d.orders)) {
                d.settings = { ...clone(DEFAULT_SETTINGS), ...(d.settings || {}) };
                d.settings.paymentMethods = { ...DEFAULT_SETTINGS.paymentMethods, ...(d.settings.paymentMethods || {}) };
                d.logs = Array.isArray(d.logs) ? d.logs : [];
                d.users.forEach(u => { if (!u.role) u.role = u.email === 'demo@passa.com' ? 'admin' : 'customer'; if (u.active === undefined) u.active = true; });
                d.events.forEach(e => { if (!e.status) e.status = 'published'; });
                return d;
            }
        }
        /* migração da versão anterior */
        const old = localStorage.getItem(OLD_KEY);
        if (old) {
            const o = JSON.parse(old);
            let users = (o.users && o.users.length ? o.users : [{ id: 'demo', name: 'Organizador Demo', email: 'demo@passa.com', pass: 'demo123' }])
                .map((u, i) => ({
                    ...u,
                    role: u.role || (u.email === 'demo@passa.com' ? 'admin' : (i === 0 ? 'admin' : 'customer')),
                    active: u.active !== false,
                    createdAt: u.createdAt || nowISO()
                }));
            if (!users.some(u => u.role === 'admin')) users[0].role = 'admin';
            const events = (o.events || clone(SEED_EVENTS)).map(e => ({
                ...e,
                status: e.status || 'published',
                featured: !!e.featured,
                createdAt: e.createdAt || nowISO()
            }));
            const migrated = {
                users, session: o.session || null, events,
                orders: Array.isArray(o.orders) ? o.orders : [],
                cart: null, settings: clone(DEFAULT_SETTINGS), logs: []
            };
            try { localStorage.removeItem(OLD_KEY); } catch (e) { }
            return migrated;
        }
    } catch (e) { /* ignora */ }
    return freshDB();
}

let db = loadDB();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { } };

/* ------------------------- helpers de domínio ------------------------- */
const currentUser = () => db.users.find(u => u.id === db.session) || null;
const isAdmin = () => currentUser()?.role === 'admin';
const publicEvents = () => db.events.filter(e => e.status === 'published');
const adminCount = () => db.users.filter(u => u.role === 'admin' && u.active !== false).length;

const soldOf = (evId, tierId) => db.orders
    .filter(o => o.eventId === evId && o.status !== 'cancelado')
    .reduce((acc, o) => acc + o.items.filter(i => i.tierId === tierId).reduce((a, i) => a + i.qty, 0), 0);

const soldTotal = evId => db.orders
    .filter(o => o.eventId === evId && o.status !== 'cancelado')
    .reduce((a, o) => a + o.tickets.length, 0);

const statusBadge = s => {
    const cls = s === 'published' ? 'ok' : s === 'pending' ? 'warn' : s === 'archived' ? 'err' : 'off';
    return `<span class="badge ${cls}">${STATUS_LABEL[s] || s}</span>`;
};
const orderBadge = s => s === 'pago'
    ? '<span class="badge ok">Pago</span>'
    : s === 'aguardando'
        ? '<span class="badge warn">Aguardando</span>'
        : '<span class="badge err">Cancelado</span>';

function log(action, detail) {
    db.logs.push({ id: 'l' + Date.now() + rnd(3), at: nowISO(), userId: db.session || null, action, detail });
    if (db.logs.length > 300) db.logs = db.logs.slice(-300);
}

/* ------------------------- carrinho ------------------------- */
function cartItems() {
    const ev = db.events.find(e => e.id === db.cart?.eventId);
    if (!ev) return [];
    return ev.tiers
        .map(t => ({ tierId: t.id, name: t.name, price: t.price, qty: db.cart.qty[t.id] || 0 }))
        .filter(i => i.qty > 0);
}
const cartTotal = () => cartItems().reduce((a, i) => a + i.price * i.qty, 0);

/* ------------------------- tema ------------------------- */
(function initTheme() {
    const saved = localStorage.getItem('passa.theme');
    const dark = saved ? saved === 'dark' : false;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
})();

function toggleTheme() {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('passa.theme', next);
    $$('[data-act="theme"]').forEach(b => {
        b.textContent = next === 'dark' ? '☀️' : '🌙';
        b.setAttribute('aria-label', next === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro');
        b.setAttribute('title', next === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro');
        b.setAttribute('aria-pressed', String(next === 'dark'));
    });
}

/* ------------------------- rotas ------------------------- */
let redirectAfterAuth = null;

function parseHash() {
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    return { parts, page: parts[0] || 'eventos', arg: parts[1], sub: parts[2] };
}
function go(h) { if (location.hash === h) render(); else location.hash = h; }

function render() {
    const { parts, page, arg } = parseHash();
    const adminPage = page === 'admin';
    document.body.classList.add('premium-mode');
    document.body.classList.toggle('admin-mode', adminPage);
    document.body.classList.toggle('public-mode', !adminPage);
    document.body.classList.toggle('home-mode', !adminPage && page === 'eventos');

    if (adminPage) { renderAdmin(parts.slice(1)); return; }

    renderHeader(page);
    window.scrollTo(0, 0);

    switch (page) {
        case 'eventos': return viewHome();
        case 'evento': return viewEvent(arg);
        case 'checkout': return viewCheckout();
        case 'pedido': return viewOrder(arg);
        case 'ingressos': return viewTickets();
        case 'organizador': return viewOrg();
        case 'entrar': return viewAuth();
        default: return viewHome();
    }
}

const SVG_TICKET = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 6h16a1 1 0 0 1 1 1v3a2 2 0 0 0 0 4v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a2 2 0 0 0 0-4V7a1 1 0 0 1 1-1z"/><path d="M14 6v12" stroke-dasharray="2 2"/></svg>`;

function renderHeader(page) {
    const u = currentUser();
    const on = p => page === p ? 'on' : '';
    const dark = document.documentElement.dataset.theme === 'dark';
    $('#hdr').innerHTML = `
    <div class="nav">
      <a class="logo" href="#/eventos" aria-label="${esc(db.settings.platformName)} - página inicial">${SVG_TICKET}<span class="brand-copy"><strong>${esc(db.settings.platformName)}</strong><small>Encontre. Viva. Compartilhe.</small></span></a>
      <nav>
        <a class="${on('eventos') || on('evento')}" href="#/eventos">Eventos</a>
        <a class="${on('ingressos')}" href="#/ingressos">Meus ingressos</a>
        <a class="${on('organizador')}" href="#/organizador">Organizar evento</a>
        ${u?.role === 'admin' ? `<a class="${on('admin')}" href="#/admin">Admin</a>` : ''}
      </nav>
      <div class="navright">
        <button class="iconbtn" data-act="theme" title="${dark ? 'Ativar tema claro' : 'Ativar tema escuro'}" aria-label="${dark ? 'Ativar tema claro' : 'Ativar tema escuro'}" aria-pressed="${dark}">${dark ? '☀️' : '🌙'}</button>
        ${u
            ? `<div class="userchip"><span class="avatar">${esc((u.name.trim()[0] || '?').toUpperCase())}</span>
               <span class="uname">${esc(u.name.split(' ')[0])}</span></div>
             <button class="btn ghost sm" data-act="logout">Sair</button>`
            : `<a class="btn sm" href="#/entrar">Entrar</a>`}
      </div>
    </div>`;
}

function doLogout() {
    db.session = null; save();
    toast('Você saiu da conta');
    if (parseHash().page === 'admin') go('#/eventos'); else render();
}

/* =====================================================================
   VIEWS PÚBLICAS
   ===================================================================== */
const F = { q: '', cat: 'Todos', city: 'Todas', sort: 'date' };

function viewHome() {
    const pubs = publicEvents();
    const cities = ['Todas', ...new Set(pubs.map(e => e.city))].sort((a, b) => a.localeCompare(b));
    const cats = ['Todos', ...new Set(pubs.map(e => e.cat))];
    const feat = pubs.find(e => e.id === db.settings.featuredEventId);
    const annActive = db.settings.announcement && sessionStorage.getItem('passa.annDismissed') !== db.settings.announcement;

    $('#app').innerHTML = `
    ${db.settings.maintenance
            ? `<div class="banner warn">🔧 ${esc(db.settings.maintenanceMsg)}</div>` : ''}
    ${annActive
            ? `<div class="banner info">📣 ${esc(db.settings.announcement)}
           <a href="#" data-act="dismissAnn">Fechar</a></div>` : ''}

    <section class="hero hero-premium">
      <span class="pill">DESCUBRA&nbsp; · &nbsp;ESCOLHA&nbsp; · &nbsp;VIVA</span>
      <h1>O próximo grande momento <span>começa aqui.</span></h1>
      <p>De encontros intimistas a grandes festivais: descubra experiências que merecem entrar para a sua história.</p>
      <div class="search">
        <input id="q" type="search" placeholder="Busque por evento, cidade ou local..." value="${esc(F.q)}" aria-label="Buscar eventos">
      </div>
      <div class="hstats">
        <div><b>${pubs.length}</b><span>eventos ativos</span></div>
        <div><b>${db.orders.length}</b><span>pedidos realizados</span></div>
        <div><b>Pix · Cartão · Boleto</b><span>formas de pagamento</span></div>
      </div>
    </section>

    ${feat ? `
      <a class="feat" href="#/evento/${feat.id}">
        <div class="feat-cover" role="img" aria-label="Imagem ilustrativa de ${esc(feat.cat)}" style="background:linear-gradient(135deg,${feat.grad});background-image:linear-gradient(180deg,rgba(17,18,35,.04),rgba(17,18,35,.62)),url('${eventImage(feat)}');background-size:cover;background-position:center">${feat.emoji}</div>
        <div class="feat-body">
          <span class="badge plain">⭐ Evento em destaque</span>
          <h2>${esc(feat.title)}</h2>
          <p class="mut" style="margin:0">${fdate(feat.date)} · 📍 ${esc(feat.city)}</p>
          <span class="btn sm" style="align-self:flex-start;margin-top:8px">Ver evento</span>
        </div>
      </a>` : ''}

    <div class="section-heading">
      <div><span class="eyebrow">UMA EXPERIÊNCIA COMEÇA PELA DESCOBERTA</span><h2>Encontre seu próximo evento</h2><p>Boas histórias começam com um ingresso.</p></div>
      <span class="results-kicker">${pubs.length} experiências para descobrir</span>
    </div>
    <div class="toolbar">
      <div class="chips" id="cats">
        ${cats.map(c => `<span class="chip ${c === F.cat ? 'on' : ''}" data-cat="${esc(c)}">${esc(c)}</span>`).join('')}
      </div>
      <div class="toolbar-right">
        <select id="city" aria-label="Filtrar por cidade">
          ${cities.map(c => `<option value="${esc(c)}" ${c === F.city ? 'selected' : ''}>${esc(c)}</option>`).join('')}
        </select>
        <select id="sort" aria-label="Ordenar">
          <option value="date"  ${F.sort === 'date' ? 'selected' : ''}>Data (mais próxima)</option>
          <option value="price" ${F.sort === 'price' ? 'selected' : ''}>Menor preço</option>
          <option value="name"  ${F.sort === 'name' ? 'selected' : ''}>Nome (A–Z)</option>
        </select>
      </div>
    </div>

    <div class="grid" id="grid"></div>`;

    $('#q').addEventListener('input', e => { F.q = e.target.value; drawGrid(); });
    $('#cats').addEventListener('click', e => {
        const chip = e.target.closest('[data-cat]');
        if (!chip) return;
        F.cat = chip.dataset.cat;
        $$('#cats .chip').forEach(c => c.classList.toggle('on', c === chip));
        drawGrid();
    });
    $('#city').onchange = e => { F.city = e.target.value; drawGrid(); };
    $('#sort').onchange = e => { F.sort = e.target.value; drawGrid(); };

    drawGrid();
}

function drawGrid() {
    const q = F.q.trim().toLowerCase();
    let list = publicEvents().filter(e =>
        (F.cat === 'Todos' || e.cat === F.cat) &&
        (F.city === 'Todas' || e.city === F.city) &&
        (`${e.title} ${e.city} ${e.venue}`).toLowerCase().includes(q)
    );

    const minPrice = e => Math.min(...e.tiers.map(t => t.price));
    list.sort((a, b) => {
        if (F.sort === 'price') return minPrice(a) - minPrice(b);
        if (F.sort === 'name') return a.title.localeCompare(b.title);
        return new Date(a.date) - new Date(b.date);
    });

    const grid = $('#grid');
    if (!grid) return;

    grid.innerHTML = list.length ? list.map(e => {
        const { day, mon } = dshort(e.date);
        const avail = e.tiers.reduce((a, t) => a + Math.max(0, t.qty - soldOf(e.id, t.id)), 0);
        return `
      <article class="card ev" onclick="location.hash='#/evento/${e.id}'" tabindex="0" role="link"
        onkeydown="if(event.key==='Enter')location.hash='#/evento/${e.id}'">
        <div class="cover" role="img" aria-label="Imagem ilustrativa de ${esc(e.cat)}" style="background-image:linear-gradient(180deg,rgba(17,18,35,.02),rgba(17,18,35,.38)),url('${eventImage(e)}');background-size:cover;background-position:center">
          <div class="dt"><small>${mon}</small>${day}</div><span class="cover-emoji">${e.emoji}</span>
        </div>
        <div class="body">
          <span class="tag">${esc(e.cat)}</span>
          <h3>${esc(e.title)}</h3>
          <div class="mut">${fdate(e.date)}<br>📍 ${esc(e.city)}</div>
          <div class="price">${avail > 0 ? 'a partir de ' + brl(minPrice(e)) : 'Esgotado'}</div>
        </div>
      </article>`;
    }).join('') : `
      <div class="empty">
        <h3>Nenhum evento encontrado</h3>
        <p>Tente outra busca ou remova os filtros aplicados.</p>
        <button class="btn ghost" onclick="F.q='';F.cat='Todos';F.city='Todas';viewHome()">Limpar filtros</button>
      </div>`;
}

/* ------------------------- detalhe do evento ------------------------- */
function viewEvent(id) {
    const ev = db.events.find(e => e.id === id);
    if (!ev) return notFound('Evento não encontrado', 'Este evento não existe ou foi removido.');
    const adm = isAdmin();
    if (ev.status !== 'published' && !adm) return notFound('Evento indisponível', 'Este evento ainda não foi publicado.');

    if (!db.cart || db.cart.eventId !== id) { db.cart = { eventId: id, qty: {} }; save(); }

    const left = t => Math.max(0, t.qty - soldOf(ev.id, t.id));
    const maintenance = db.settings.maintenance;
    const maxQ = db.settings.maxPerOrder;

    $('#app').innerHTML = `
    <div class="crumbs"><a href="#/eventos">Eventos</a><span>/</span><span>${esc(ev.cat)}</span></div>

    ${ev.status !== 'published'
            ? `<div class="banner warn">👁️ Pré-visualização — status atual: <b>${STATUS_LABEL[ev.status]}</b>. Visível apenas para administradores.</div>` : ''}
    ${maintenance
            ? `<div class="banner warn">🔧 ${esc(db.settings.maintenanceMsg)}</div>` : ''}

    <section class="ev-hero" style="background:linear-gradient(135deg,${ev.grad});background-image:linear-gradient(90deg,rgba(17,18,35,.88),rgba(17,18,35,.30)),url('${eventImage(ev)}');background-size:cover;background-position:center">
      <div class="ev-emoji">${ev.emoji}</div>
      <div>
        <span class="badge">${esc(ev.cat)}</span>
        <h1>${esc(ev.title)}</h1>
        <p>📅 ${fdate(ev.date)} &nbsp;·&nbsp; 📍 ${esc(ev.venue)}, ${esc(ev.city)}</p>
      </div>
    </section>

    <div class="two">
      <div class="stack">
        <section class="card pad">
          <h2>Sobre o evento</h2>
          <p class="mut" style="font-size:.95rem">${esc(ev.desc)}</p>
        </section>
        <section class="card pad">
          <h2>Local e acesso</h2>
          <p><b>${esc(ev.venue)}</b><br>${esc(ev.city)}</p>
          <p class="mut">Abertura dos portões 1 hora antes do início. Apresente o QR Code na entrada — não é necessário imprimir.</p>
        </section>
        <section class="card pad">
          <h2>Política de compra</h2>
          <p class="mut">Limite de ${maxQ} ingresso(s) por pedido. Meia-entrada sujeita à comprovação na portaria. Cancelamento disponível até 48h antes do evento.</p>
        </section>
      </div>

      <aside class="card pad buybox">
        <h2>Ingressos</h2>
        <div id="tiers"></div>
        <div class="totline"><span>Total</span><b id="tot">R$ 0,00</b></div>
        <button class="btn block" id="buy" ${maintenance ? 'disabled' : ''}>
          ${maintenance ? 'Compras pausadas' : 'Comprar ingressos'}
        </button>
        <p class="secure">🔒 Compra protegida · ingresso digital imediato</p>
      </aside>
    </div>`;

    function drawTiers() {
        $('#tiers').innerHTML = ev.tiers.map(t => {
            const l = left(t), v = db.cart.qty[t.id] || 0;
            return `
        <div class="tier">
          <div class="tier-info">
            <b>${esc(t.name)}</b>
            <span class="mut">${brl(t.price)} · ${l > 0 ? l + ' disponíveis' : 'Esgotado'}</span>
          </div>
          <div class="qty">
            <button data-t="${t.id}" data-d="-1" ${v === 0 ? 'disabled' : ''} aria-label="Diminuir">−</button>
            <span>${v}</span>
            <button data-t="${t.id}" data-d="1" ${v >= Math.min(l, maxQ) ? 'disabled' : ''} aria-label="Aumentar">+</button>
          </div>
        </div>`;
        }).join('');
        const tot = cartTotal();
        $('#tot').textContent = brl(tot);
        $('#buy').disabled = tot <= 0 || maintenance;
    }

    $('#tiers').addEventListener('click', e => {
        const b = e.target.closest('button[data-t]');
        if (!b || b.disabled) return;
        const tid = b.dataset.t, d = Number(b.dataset.d);
        db.cart.qty[tid] = Math.max(0, (db.cart.qty[tid] || 0) + d);
        save(); drawTiers();
    });

    $('#buy').onclick = () => {
        if (maintenance || cartTotal() <= 0) return;
        if (!currentUser()) {
            redirectAfterAuth = '#/checkout';
            toast('Entre na sua conta para finalizar a compra');
            go('#/entrar'); return;
        }
        go('#/checkout');
    };

    drawTiers();
}

/* ------------------------- checkout ------------------------- */
function viewCheckout() {
    const u = currentUser();
    if (!u) { redirectAfterAuth = '#/checkout'; go('#/entrar'); return; }

    const S = db.settings;
    const ev = db.events.find(e => e.id === db.cart?.eventId);
    const items = cartItems();
    if (!ev || !items.length) { go('#/eventos'); return; }

    if (S.maintenance) {
        $('#app').innerHTML = `
      <h1>Finalizar compra</h1>
      <div class="empty" style="margin-top:20px">
        <h3>Compras temporariamente pausadas</h3>
        <p>${esc(S.maintenanceMsg)}</p>
        <a class="btn" href="#/evento/${ev.id}">Voltar ao evento</a>
      </div>`;
        return;
    }

    const methods = [];
    if (S.paymentMethods.pix) methods.push('Pix');
    if (S.paymentMethods.card) methods.push('Cartão');
    if (S.paymentMethods.boleto) methods.push('Boleto');

    if (!methods.length) {
        $('#app').innerHTML = `
      <h1>Finalizar compra</h1>
      <div class="empty" style="margin-top:20px">
        <h3>Nenhuma forma de pagamento disponível</h3>
        <p>O administrador desativou temporariamente todos os meios de pagamento.</p>
        <a class="btn" href="#/evento/${ev.id}">Voltar ao evento</a>
      </div>`;
        return;
    }

    let method = methods[0];
    let discount = 0;
    const subtotal = items.reduce((a, i) => a + i.price * i.qty, 0);
    const fee = () => Math.round((subtotal - discount) * S.feePct) / 100;
    const total = () => subtotal - discount + fee();

    const pixCode = '00020126580014BR.GOV.BCB.PIX0136' + rnd(24).toLowerCase() + '5204000053039865802BR5913PASSA INGRESS6009SAO PAULO62070503***6304' + rnd(4);

    $('#app').innerHTML = `
    <div class="steps no-print">
      <span class="on"><i>✓</i>Ingressos</span>
      <span class="on"><i>2</i>Pagamento</span>
      <span><i>3</i>Confirmação</span>
    </div>
    <h1>Finalizar compra</h1>

    <div class="two">
      <div class="stack">
        <section class="card pad">
          <h2>Dados do comprador</h2>
          <div class="field"><label for="nm">Nome completo</label><input id="nm" autocomplete="name" value="${esc(u.name)}"></div>
          <div class="fields2">
            <div class="field"><label for="em">E-mail</label><input id="em" type="email" autocomplete="email" value="${esc(u.email)}"></div>
            <div class="field"><label for="cp">CPF</label><input id="cp" inputmode="numeric" placeholder="000.000.000-00" maxlength="14"></div>
          </div>
        </section>

        <section class="card pad">
          <h2>Forma de pagamento</h2>
          <div class="pay" id="pm">
            ${methods.map(m => `<span class="chip ${m === method ? 'on' : ''}" data-m="${m}">${m}</span>`).join('')}
          </div>
          <div class="paybox" id="paybox"></div>
          <p class="err" id="er"></p>
          <button class="btn block" id="payBtn">Pagar ${brl(total())}</button>
          <p class="secure">🔒 Ambiente seguro · seus dados não são armazenados</p>
        </section>
      </div>

      <aside class="card pad">
        <h2>Resumo</h2>
        <p class="mut" style="margin-bottom:12px">${ev.emoji} <b style="color:var(--tx)">${esc(ev.title)}</b><br>${fdate(ev.date)} · ${esc(ev.city)}</p>
        ${items.map(i => `<div class="sumline"><span>${i.qty}× ${esc(i.name)}</span><span>${brl(i.price * i.qty)}</span></div>`).join('')}
        <div class="sumline"><span class="mut">Taxa de serviço (${S.feePct}%)</span><span>${brl(fee())}</span></div>
        ${discount ? `<div class="sumline"><span class="mut">Cupom aplicado</span><span style="color:var(--ok)">− ${brl(discount)}</span></div>` : ''}
        <div class="sumline" style="font-weight:800;font-size:1.05rem;border:0;padding-top:14px">
          <span>Total</span><span style="color:var(--pri)">${brl(total())}</span>
        </div>
        <div class="field" style="margin-top:14px">
          <label for="cupom">Cupom de desconto</label>
          <div style="display:flex;gap:8px">
            <input id="cupom" placeholder="Ex.: PASSA10" style="flex:1">
            <button class="btn ghost sm" id="cupomBtn" type="button">Aplicar</button>
          </div>
        </div>
      </aside>
    </div>`;

    const panels = {
        Pix: `
      <div class="pixbox">
        <div class="qrwrap">${qrSvg('pix' + pixCode)}</div>
        <p class="mut">Escaneie o QR Code no app do seu banco ou copie o código abaixo.</p>
        <div class="copyline">
          <code>${esc(pixCode)}</code>
          <button class="btn ghost sm" id="copyPix" type="button">Copiar</button>
        </div>
      </div>`,
        'Cartão': `
      <div class="field"><label for="ccNum">Número do cartão</label><input id="ccNum" inputmode="numeric" placeholder="0000 0000 0000 0000" maxlength="19"></div>
      <div class="field"><label for="ccName">Nome impresso no cartão</label><input id="ccName" placeholder="Como está no cartão"></div>
      <div class="fields2">
        <div class="field"><label for="ccExp">Validade</label><input id="ccExp" placeholder="MM/AA" maxlength="5" inputmode="numeric"></div>
        <div class="field"><label for="ccCvv">CVV</label><input id="ccCvv" placeholder="123" maxlength="4" inputmode="numeric"></div>
      </div>`,
        Boleto: `
      <p class="mut">O boleto será gerado após a confirmação. A liberação do ingresso ocorre em até 2 dias úteis após o pagamento.</p>
      <div class="barcode" aria-hidden="true"></div>
      <p class="mut" style="font-size:.8rem">Linha digitável: 34191.79001 01043.510047 91020.150008 5 987700000${String(Math.round(total() * 100)).padStart(5, '0')}</p>`
    };

    function drawPanel() {
        $('#paybox').innerHTML = panels[method] || '';
        const cp = $('#copyPix');
        if (cp) cp.onclick = () => {
            navigator.clipboard?.writeText(pixCode).then(
                () => toast('Código Pix copiado!'),
                () => toast('Não foi possível copiar', 'err')
            );
        };
        const num = $('#ccNum');
        if (num) num.addEventListener('input', e => {
            const v = e.target.value.replace(/\D/g, '').slice(0, 16);
            e.target.value = v.replace(/(\d{4})(?=\d)/g, '$1 ');
        });
        const exp = $('#ccExp');
        if (exp) exp.addEventListener('input', e => {
            const v = e.target.value.replace(/\D/g, '').slice(0, 4);
            e.target.value = v.length > 2 ? v.slice(0, 2) + '/' + v.slice(2) : v;
        });
        const cvv = $('#ccCvv');
        if (cvv) cvv.addEventListener('input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4); });
    }

    $('#pm').addEventListener('click', e => {
        const chip = e.target.closest('[data-m]');
        if (!chip) return;
        method = chip.dataset.m;
        $$('#pm .chip').forEach(c => c.classList.toggle('on', c === chip));
        drawPanel();
    });

    $('#cp').addEventListener('input', e => {
        let v = e.target.value.replace(/\D/g, '').slice(0, 11);
        v = v.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
        e.target.value = v;
    });

    $('#cupomBtn').onclick = () => {
        const code = $('#cupom').value.trim().toUpperCase();
        if (code === 'PASSA10') {
            discount = Math.round(subtotal * 10) / 100;
            toast('Cupom PASSA10 aplicado: 10% de desconto');
            viewCheckout();
        } else {
            toast('Cupom inválido', 'err');
        }
    };

    $('#payBtn').onclick = () => {
        const nm = $('#nm').value.trim();
        const em = $('#em').value.trim();
        const cp = $('#cp').value.replace(/\D/g, '');
        const er = $('#er');
        er.textContent = '';

        if (nm.length < 3) return er.textContent = 'Informe seu nome completo.';
        if (!/^\S+@\S+\.\S+$/.test(em)) return er.textContent = 'Informe um e-mail válido.';
        if (cp.length !== 11) return er.textContent = 'Informe um CPF com 11 dígitos.';

        if (method === 'Cartão') {
            const n = ($('#ccNum').value || '').replace(/\D/g, '');
            const holder = ($('#ccName').value || '').trim();
            const exp = ($('#ccExp').value || '').trim();
            const cvv = ($('#ccCvv').value || '').trim();
            if (n.length !== 16) return er.textContent = 'Número do cartão inválido.';
            if (holder.length < 3) return er.textContent = 'Informe o nome impresso no cartão.';
            if (!/^\d{2}\/\d{2}$/.test(exp)) return er.textContent = 'Validade inválida (MM/AA).';
            if (cvv.length < 3) return er.textContent = 'CVV inválido.';
        }

        const order = createOrder({
            ev, items,
            user: u,
            buyer: { name: nm, email: em, cpf: cp },
            method,
            subtotal, discount,
            fee: fee()
        });

        toast(method === 'Boleto' ? 'Pedido criado! Aguardando pagamento do boleto.' : 'Pagamento aprovado! 🎉');
        go('#/pedido/' + order.id);
    };

    drawPanel();
}

function createOrder({ ev, items, user, buyer, method, subtotal, discount, fee }) {
    const id = 'ING-' + rnd(6);
    const tickets = [];
    items.forEach(it => {
        for (let i = 0; i < it.qty; i++) {
            tickets.push({ code: 'TK' + rnd(8), tierId: it.tierId, name: it.name, used: false, usedAt: null });
        }
    });

    const order = {
        id, eventId: ev.id, userId: user.id, buyer, items, tickets,
        subtotal, discount, fee,
        total: subtotal - discount + fee,
        method,
        status: method === 'Boleto' ? 'aguardando' : 'pago',
        createdAt: nowISO()
    };

    db.orders.push(order);
    db.cart = null;
    log('Pedido criado', `${id} · ${buyer.name} · ${brl(order.total)}`);
    save();
    return order;
}

/* ------------------------- pedido / ingressos ------------------------- */
function viewOrder(id) {
    const o = db.orders.find(x => x.id === id);
    if (!o) return notFound('Pedido não encontrado', 'Verifique o link ou acesse "Meus ingressos".');

    const u = currentUser();
    if (!u) { redirectAfterAuth = '#/pedido/' + id; go('#/entrar'); return; }

    const ev = db.events.find(e => e.id === o.eventId) || {
        title: 'Evento removido', cat: 'Ingresso', date: o.createdAt, city: '', venue: '', emoji: '🎫', grad: '#4338ca,#6d28d9'
    };
    const canSee = o.userId === u.id || u.role === 'admin' || (ev.orgId && ev.orgId === u.id);
    if (!canSee) return notFound('Acesso negado', 'Você não tem permissão para ver este pedido.');

    const canCancel = o.status !== 'cancelado' && new Date(ev.date || o.createdAt) > new Date();

    $('#app').innerHTML = `
    <div class="crumbs no-print"><a href="#/ingressos">Meus ingressos</a><span>/</span><span>${esc(o.id)}</span></div>

    <div class="card pad no-print" style="margin-bottom:20px">
      <div style="display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;align-items:center">
        <div>
          <h1 style="margin-bottom:4px">${esc(ev.title)}</h1>
          <p class="mut" style="margin:0">${fdate(ev.date)} ${ev.city ? '· 📍 ' + esc(ev.city) : ''}</p>
        </div>
        <div style="text-align:right">
          ${orderBadge(o.status)}
          <div class="mut" style="margin-top:6px">Pedido <b>${esc(o.id)}</b> · ${esc(o.method)} · ${brl(o.total)}</div>
        </div>
      </div>
      <div class="row-actions" style="margin-top:16px">
        <button class="btn sm" onclick="window.print()">🖨️ Imprimir ingressos</button>
        ${o.status === 'aguardando' ? `<button class="btn ghost sm" id="simPay">Simular pagamento do boleto</button>` : ''}
        ${canCancel ? `<button class="btn danger sm" id="cancelOrder">Cancelar pedido</button>` : ''}
      </div>
    </div>

    ${o.status === 'cancelado'
            ? `<div class="empty"><h3>Pedido cancelado</h3><p>Os ingressos deste pedido não são mais válidos.</p></div>`
            : ''}

    <h2 class="no-print">Seus ingressos</h2>
    <div class="stack" style="margin-bottom:24px">
      ${o.tickets.map((t, i) => `
        <article class="ticket">
          <div class="ticket-qr">${qrSvg(t.code)}</div>
          <div class="ticket-body">
            <span class="tag">${esc(ev.cat || 'Ingresso')}</span>
            <h3>${esc(ev.title)}</h3>
            <div class="mut">${fdate(ev.date)} ${ev.venue ? '· ' + esc(ev.venue) : ''}</div>
            <div class="ticket-row">
              <span><b>${esc(t.name)}</b> · Ingresso ${i + 1}/${o.tickets.length}</span>
              <span class="code">${esc(t.code)}</span>
            </div>
            <div class="mut" style="margin-top:6px">${esc(o.buyer.name)} · CPF ***.***.${esc(o.buyer.cpf.slice(6, 9))}-**</div>
            ${t.used ? '<span class="badge warn" style="margin-top:8px">Já utilizado na portaria</span>' : ''}
          </div>
        </article>`).join('')}
    </div>

    <div class="card pad no-print">
      <h2>Resumo do pedido</h2>
      ${o.items.map(i => `<div class="sumline"><span>${i.qty}× ${esc(i.name)}</span><span>${brl(i.price * i.qty)}</span></div>`).join('')}
      <div class="sumline"><span class="mut">Taxa de serviço</span><span>${brl(o.fee)}</span></div>
      ${o.discount ? `<div class="sumline"><span class="mut">Desconto</span><span style="color:var(--ok)">− ${brl(o.discount)}</span></div>` : ''}
      <div class="sumline" style="font-weight:800;border:0;padding-top:14px"><span>Total pago</span><span>${brl(o.total)}</span></div>
      <p class="mut" style="margin-top:14px">Comprador: ${esc(o.buyer.name)} · ${esc(o.buyer.email)} · ${esc(o.method)}</p>
    </div>`;

    const sim = $('#simPay');
    if (sim) sim.onclick = () => {
        o.status = 'pago'; log('Pagamento confirmado', o.id); save();
        toast('Pagamento confirmado!');
        viewOrder(o.id);
    };

    const cancel = $('#cancelOrder');
    if (cancel) cancel.onclick = () => {
        if (!confirm('Deseja realmente cancelar este pedido? Os ingressos serão invalidados.')) return;
        o.status = 'cancelado'; log('Pedido cancelado', o.id); save();
        toast('Pedido cancelado');
        viewOrder(o.id);
    };
}

/* ------------------------- meus ingressos ------------------------- */
let ticketFilter = 'todos';

function viewTickets() {
    const u = currentUser();
    if (!u) {
        redirectAfterAuth = '#/ingressos';
        $('#app').innerHTML = `
      <div class="empty" style="margin-top:40px">
        <h3>Entre para ver seus ingressos</h3>
        <p>Acesse sua conta para consultar pedidos e ingressos digitais.</p>
        <a class="btn" href="#/entrar">Entrar na conta</a>
      </div>`;
        return;
    }

    let orders = db.orders.filter(o => o.userId === u.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const totalOrders = orders.length;
    const totalTickets = orders.filter(o => o.status !== 'cancelado').reduce((a, o) => a + o.tickets.length, 0);

    if (ticketFilter !== 'todos') orders = orders.filter(o => o.status === ticketFilter);

    const chip = (val, label) => `<span class="chip ${ticketFilter === val ? 'on' : ''}" data-f="${val}">${label}</span>`;

    $('#app').innerHTML = `
    <h1>Meus ingressos</h1>
    <p class="mut" style="margin-bottom:20px">${totalOrders} pedido(s) · ${totalTickets} ingresso(s) ativo(s)</p>

    <div class="chips" id="tf" style="margin-bottom:20px">
      ${chip('todos', 'Todos')}
      ${chip('pago', 'Confirmados')}
      ${chip('aguardando', 'Aguardando pagamento')}
      ${chip('cancelado', 'Cancelados')}
    </div>

    ${orders.length ? orders.map(o => {
        const ev = db.events.find(e => e.id === o.eventId) || { title: 'Evento removido', date: o.createdAt, city: '', emoji: '🎫' };
        return `
        <article class="card pad" style="margin-bottom:14px;display:flex;gap:16px;align-items:center;flex-wrap:wrap">
          <div class="ticket-qr" style="width:76px;height:76px">${qrSvg(o.tickets[0]?.code || o.id)}</div>
          <div style="flex:1;min-width:180px">
            <h3 style="margin:0 0 3px">${esc(ev.emoji)} ${esc(ev.title)}</h3>
            <div class="mut">${fdate(ev.date)} ${ev.city ? '· ' + esc(ev.city) : ''}</div>
            <div class="mut">${o.tickets.length} ingresso(s) · ${esc(o.method)} · ${brl(o.total)}</div>
          </div>
          <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
            ${orderBadge(o.status)}
            <a class="btn ghost sm" href="#/pedido/${o.id}">Ver ingressos</a>
          </div>
        </article>`;
    }).join('') : `
      <div class="empty">
        <h3>Nenhum ingresso por aqui</h3>
        <p>${ticketFilter === 'todos' ? 'Você ainda não comprou ingressos.' : 'Nenhum pedido com este status.'}</p>
        <a class="btn" href="#/eventos">Explorar eventos</a>
      </div>`}`;

    $('#tf').addEventListener('click', e => {
        const c = e.target.closest('[data-f]');
        if (!c) return;
        ticketFilter = c.dataset.f;
        viewTickets();
    });
}

/* ------------------------- organizador ------------------------- */
function viewOrg() {
    const u = currentUser();
    if (!u) {
        redirectAfterAuth = '#/organizador';
        $('#app').innerHTML = `
      <div class="empty" style="margin-top:40px">
        <h3>Área do organizador</h3>
        <p>Entre na sua conta para criar eventos e acompanhar as vendas.</p>
        <a class="btn" href="#/entrar">Entrar na conta</a>
      </div>`;
        return;
    }

    const mine = db.events.filter(e => e.orgId === u.id);
    const ids = new Set(mine.map(e => e.id));
    const orders = db.orders.filter(o => ids.has(o.eventId) && o.status !== 'cancelado');
    const paidOrders = orders.filter(o => o.status === 'pago');
    const ticketsSold = orders.reduce((a, o) => a + o.tickets.length, 0);
    const revenue = paidOrders.reduce((a, o) => a + o.subtotal - o.discount, 0);

    $('#app').innerHTML = `
    <h1>Painel do organizador</h1>
    <p class="mut" style="margin-bottom:22px">Olá, ${esc(u.name)} — gerencie seus eventos, vendas e check-in.</p>

    <div class="stats">
      <div class="card stat"><span>Eventos</span><b>${mine.length}</b></div>
      <div class="card stat"><span>Ingressos vendidos</span><b>${ticketsSold}</b></div>
      <div class="card stat"><span>Receita líquida</span><b>${brl(revenue)}</b></div>
      <div class="card stat"><span>Pedidos</span><b>${orders.length}</b></div>
    </div>

    <div class="two">
      <div class="stack">
        <section class="card pad">
          <h2>Vendas por evento</h2>
          ${mine.length ? mine.map(e => {
        const cap = e.tiers.reduce((a, t) => a + t.qty, 0) || 1;
        const s = soldTotal(e.id);
        const pct = Math.min(100, (s / cap) * 100);
        return `
              <div class="orgev">
                <div class="orgev-head">
                  <span>${e.emoji} <b>${esc(e.title)}</b> ${statusBadge(e.status)}</span>
                  <span class="mut">${s}/${cap}</span>
                </div>
                <div class="bar"><i style="width:${pct}%"></i></div>
                <div class="orgev-foot">
                  <span class="mut">${fdate(e.date)} · ${esc(e.city)}</span>
                  <span class="row-actions">
                    <a class="btn ghost sm" href="#/evento/${e.id}">Ver página</a>
                    <button class="btn danger sm" data-orgdel="${e.id}">Excluir</button>
                  </span>
                </div>
              </div>`;
    }).join('') : '<p class="mut">Você ainda não criou eventos. Use o formulário ao lado para publicar o primeiro.</p>'}
        </section>

        <section class="card pad">
          <h2>Check-in de ingressos</h2>
          <p class="mut">Valide o código do ingresso na portaria do evento.</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <input id="ckCode" placeholder="Ex.: TKAB12CD34" style="flex:1;min-width:180px">
            <button class="btn" id="ckBtn">Validar</button>
          </div>
          <div id="ckRes" style="margin-top:12px"></div>
        </section>
      </div>

      <aside class="card pad">
        <h2>Novo evento</h2>
        <p class="mut">Eventos enviados por organizadores ficam <b>pendentes</b> até a aprovação de um administrador.</p>
        <div class="field"><label for="nTitle">Nome do evento</label><input id="nTitle" placeholder="Ex.: Festival de Verão"></div>
        <div class="fields2">
          <div class="field"><label for="nCat">Categoria</label>
            <select id="nCat">${Object.keys(EMOJI).map(c => `<option>${c}</option>`).join('')}</select>
          </div>
          <div class="field"><label for="nCity">Cidade</label><input id="nCity" placeholder="Cidade, UF"></div>
        </div>
        <div class="field"><label for="nVenue">Local</label><input id="nVenue" placeholder="Ex.: Arena Central"></div>
        <div class="field"><label for="nDate">Data e hora</label><input id="nDate" type="datetime-local"></div>
        <div class="field"><label for="nDesc">Descrição</label><textarea id="nDesc" placeholder="Conte o que o público vai encontrar…"></textarea></div>
        <div class="fields2">
          <div class="field"><label for="nPrice">Preço (R$)</label><input id="nPrice" type="number" min="0" value="50"></div>
          <div class="field"><label for="nQty">Quantidade</label><input id="nQty" type="number" min="1" value="100"></div>
        </div>
        <p class="err" id="oErr"></p>
        <button class="btn block" id="mkEvent">Enviar para aprovação</button>
      </aside>
    </div>`;

    $$('[data-orgdel]').forEach(btn => {
        btn.onclick = () => {
            const id = btn.dataset.orgdel;
            if (!confirm('Excluir este evento? Os pedidos vinculados também serão removidos.')) return;
            db.events = db.events.filter(e => e.id !== id);
            db.orders = db.orders.filter(o => o.eventId !== id);
            if (db.settings.featuredEventId === id) db.settings.featuredEventId = null;
            if (db.cart?.eventId === id) db.cart = null;
            log('Evento excluído (organizador)', id);
            save(); toast('Evento excluído');
            viewOrg();
        };
    });

    $('#mkEvent').onclick = () => {
        const title = $('#nTitle').value.trim();
        const city = $('#nCity').value.trim();
        const venue = $('#nVenue').value.trim();
        const date = $('#nDate').value;
        const desc = $('#nDesc').value.trim();
        const cat = $('#nCat').value;
        const price = Number($('#nPrice').value);
        const qty = Number($('#nQty').value);
        const er = $('#oErr');
        er.textContent = '';

        if (title.length < 3) return er.textContent = 'Informe o nome do evento.';
        if (city.length < 2) return er.textContent = 'Informe a cidade.';
        if (venue.length < 2) return er.textContent = 'Informe o local.';
        if (!date) return er.textContent = 'Informe a data e a hora.';
        if (!(qty > 0) || price < 0) return er.textContent = 'Informe preço e quantidade válidos.';

        const id = 'e' + Date.now();
        db.events.push({
            id, title, cat, city, venue, date,
            desc: desc || 'Evento criado pelo organizador.',
            emoji: EMOJI[cat] || '🎫',
            grad: GRADS[Math.floor(Math.random() * GRADS.length)],
            orgId: u.id,
            status: 'pending',
            createdAt: nowISO(),
            tiers: [{ id: 't' + Date.now(), name: 'Ingresso', price, qty: Math.floor(qty) }]
        });
        log('Evento enviado para aprovação', title);
        save();
        toast('Evento enviado para aprovação! 🎉');
        viewOrg();
    };

    $('#ckBtn').onclick = () => {
        const code = $('#ckCode').value.trim().toUpperCase();
        const res = $('#ckRes');
        if (!code) { res.innerHTML = '<p class="err">Digite um código de ingresso.</p>'; return; }

        let found = null, order = null;
        for (const o of db.orders) {
            if (!ids.has(o.eventId)) continue;
            const t = o.tickets.find(t => t.code === code);
            if (t) { found = t; order = o; break; }
        }

        if (!found) { res.innerHTML = '<p class="err">❌ Ingresso não encontrado para os seus eventos.</p>'; return; }
        if (found.used) { res.innerHTML = `<p class="err">⚠️ Ingresso já utilizado em ${fdate(found.usedAt)}.</p>`; return; }

        found.used = true;
        found.usedAt = nowISO();
        save();
        const ev = db.events.find(e => e.id === order.eventId);
        res.innerHTML = `<p style="color:var(--ok);font-weight:700">✅ Check-in confirmado!</p>
      <p class="mut">${esc(found.name)} · ${esc(ev ? ev.title : '')}<br>${esc(order.buyer.name)}</p>`;
        $('#ckCode').value = '';
        toast('Check-in realizado!');
        viewOrg();
    };
}

/* ------------------------- autenticação ------------------------- */
function viewAuth() {
    let mode = 'login';

    const draw = () => {
        $('#app').innerHTML = `
      <div class="auth-layout">
        <aside class="auth-aside">
          <a class="auth-brand" href="#/eventos">${SVG_TICKET}<span><b>Passa Ingressos</b><small>Encontre. Viva. Compartilhe.</small></span></a>
          <div class="auth-aside-copy">
            <span class="eyebrow">ENTRE PARA A EXPERIÊNCIA</span>
            <h2>Momentos especiais merecem um lugar na sua agenda.</h2>
            <p>Entre na sua conta para acompanhar pedidos, acessar seus ingressos digitais e descobrir novos eventos.</p>
            <ul>
              <li>Ingressos digitais sempre à mão</li>
              <li>Pedidos organizados em um só lugar</li>
              <li>Uma experiência simples do início ao fim</li>
            </ul>
          </div>
          <span class="auth-aside-note">Sua próxima história começa com um ingresso.</span>
        </aside>
        <div class="authwrap">
        <div class="card authcard">
          <h1>${mode === 'login' ? 'Entrar' : 'Criar conta'}</h1>
          <p class="mut">${mode === 'login'
                ? 'Acesse para comprar ingressos e gerenciar seus pedidos.'
                : 'Leve menos de um minuto — é grátis.'}</p>

          <form id="authForm" novalidate>
            ${mode === 'register' ? `<div class="field"><label for="aName">Nome completo</label><input id="aName" autocomplete="name"></div>` : ''}
            <div class="field"><label for="aEmail">E-mail</label><input id="aEmail" type="email" autocomplete="email" placeholder="voce@email.com"></div>
            <div class="field"><label for="aPass">Senha</label><input id="aPass" type="password" autocomplete="current-password" placeholder="••••••••"></div>
            <p class="err" id="aErr"></p>
            <button class="btn block" type="submit">${mode === 'login' ? 'Entrar' : 'Criar conta'}</button>
          </form>

          <p class="mut center" style="margin-top:14px">
            ${mode === 'login'
                ? 'Não tem conta? <a href="#" id="switchMode">Cadastre-se</a>'
                : 'Já tem conta? <a href="#" id="switchMode">Entrar</a>'}
          </p>

          ${mode === 'login' ? `
            <div class="demo">
              Contas de demonstração<br>
              <b>demo@passa.com</b> / <b>demo123</b> (admin)<br>
              <b>ana@cliente.com</b> / <b>cliente123</b> (cliente)<br>
              <button type="button" class="btn ghost sm" id="demoBtn" style="margin-top:8px">Entrar como admin</button>
            </div>` : ''}
        </div>
        </div>
      </div>`;

        $('#switchMode').onclick = e => { e.preventDefault(); mode = mode === 'login' ? 'register' : 'login'; draw(); };

        const demo = $('#demoBtn');
        if (demo) demo.onclick = () => {
            const user = db.users.find(u => u.email === 'demo@passa.com');
            if (user) doLogin(user);
        };

        $('#authForm').onsubmit = e => {
            e.preventDefault();
            const email = $('#aEmail').value.trim().toLowerCase();
            const pass = $('#aPass').value;
            const er = $('#aErr');
            er.textContent = '';

            if (!/^\S+@\S+\.\S+$/.test(email)) return er.textContent = 'Informe um e-mail válido.';
            if (pass.length < 6) return er.textContent = 'A senha deve ter pelo menos 6 caracteres.';

            if (mode === 'login') {
                const user = db.users.find(u => u.email === email && u.pass === pass);
                if (!user) return er.textContent = 'E-mail ou senha incorretos.';
                if (user.active === false) return er.textContent = 'Esta conta está desativada. Fale com o administrador.';
                doLogin(user);
            } else {
                const name = $('#aName').value.trim();
                if (name.length < 3) return er.textContent = 'Informe seu nome completo.';
                if (db.users.some(u => u.email === email)) return er.textContent = 'Este e-mail já está cadastrado.';
                const user = { id: 'u' + Date.now(), name, email, pass, role: 'customer', active: true, createdAt: nowISO() };
                db.users.push(user); save();
                log('Conta criada', email);
                doLogin(user, 'Conta criada com sucesso! 🎉');
            }
        };
    };

    function doLogin(user, msg) {
        db.session = user.id; save();
        toast(msg || `Bem-vindo(a), ${user.name.split(' ')[0]}!`);
        const dest = redirectAfterAuth || (user.role === 'admin' && location.hash.includes('admin') ? '#/admin' : '#/eventos');
        redirectAfterAuth = null;
        go(dest);
    }

    draw();
}

/* ------------------------- util de view ------------------------- */
function notFound(title, msg) {
    $('#app').innerHTML = `
    <div class="empty" style="margin-top:40px">
      <h3>${esc(title)}</h3>
      <p>${esc(msg)}</p>
      <a class="btn" href="#/eventos">Voltar aos eventos</a>
    </div>`;
}

/* =====================================================================
   PAINEL ADMINISTRATIVO
   ===================================================================== */
const AE = { q: '', status: 'todos', cat: 'Todas' };
const AO = { q: '', status: 'todos' };
const AU = { q: '', showNew: false };
let evTiersState = [];

function renderAdmin(rest) {
    const u = currentUser();
    if (!u || u.role !== 'admin') {
        redirectAfterAuth = '#/admin';
        const dark = document.documentElement.dataset.theme === 'dark';
        $('#app').innerHTML = `
      <div class="admin-gate">
        <div class="admin-gate-card card">
          <div class="admin-gate-mark">${SVG_TICKET}</div>
          <span class="eyebrow">PASSA INGRESSOS · CONTROLE</span>
          <h1>Área administrativa</h1>
          <p class="mut">Entre com uma conta de administrador para gerenciar eventos, pedidos e usuários.</p>
          <div class="row-actions">
            <a class="btn" href="#/entrar">Entrar</a>
            <a class="btn ghost" href="#/eventos">Voltar ao site</a>
            <button class="iconbtn" data-act="theme" title="${dark ? 'Ativar tema claro' : 'Ativar tema escuro'}" aria-label="${dark ? 'Ativar tema claro' : 'Ativar tema escuro'}" aria-pressed="${dark}">${dark ? '☀️' : '🌙'}</button>
          </div>
        </div>
      </div>`;
        return;
    }

    const view = rest[0] || '';
    let active = 'dash', content = '';

    if (view === 'eventos') { active = 'eventos'; content = adminEvents(); }
    else if (view === 'evento') { active = 'eventos'; content = adminEventForm(rest[1] || 'novo'); }
    else if (view === 'pedidos') { active = 'pedidos'; content = adminOrders(); }
    else if (view === 'usuarios') { active = 'usuarios'; content = adminUsers(); }
    else if (view === 'config') { active = 'config'; content = adminConfig(); }
    else { content = adminDashboard(); }

    $('#app').innerHTML = adminShell(content, active);

    if (view === 'eventos') drawAdmEventTable();
    if (view === 'pedidos') drawAdmOrderTable();
    if (view === 'usuarios') drawAdmUserTable();
    if (view === 'evento') bindEvForm();
}

function adminShell(content, active) {
    const u = currentUser();
    const link = (href, key, icon, label) =>
        `<a href="${href}" class="${active === key ? 'on' : ''}">${icon} ${label}</a>`;

    return `
    <div class="adm">
      <aside class="adm-side">
        <a class="logo admin-brand" href="#/admin">${SVG_TICKET}<span><b>${esc(db.settings.platformName)}</b><small>PAINEL DE CONTROLE</small></span></a>
        <nav>
          ${link('#/admin', 'dash', '📊', 'Visão geral')}
          ${link('#/admin/eventos', 'eventos', '🎫', 'Eventos')}
          ${link('#/admin/pedidos', 'pedidos', '🧾', 'Pedidos')}
          ${link('#/admin/usuarios', 'usuarios', '👥', 'Usuários')}
          ${link('#/admin/config', 'config', '⚙️', 'Configurações')}
        </nav>
        <div class="adm-side-foot">
          <div class="userchip">
            <span class="avatar">${esc((u.name.trim()[0] || '?').toUpperCase())}</span>
            <div style="min-width:0">
              <b style="font-size:.84rem">${esc(u.name.split(' ')[0])}</b><br>
              <span class="mut" style="font-size:.75rem">Administrador</span>
            </div>
          </div>
          <div style="display:flex;gap:8px">
            <button class="iconbtn" data-act="theme" title="${document.documentElement.dataset.theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}" aria-label="${document.documentElement.dataset.theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}" aria-pressed="${document.documentElement.dataset.theme === 'dark'}">${document.documentElement.dataset.theme === 'dark' ? '☀️' : '🌙'}</button>
            <button class="btn ghost sm" data-act="logout">Sair</button>
          </div>
          <a class="btn ghost sm" href="#/eventos">← Ver site</a>
        </div>
      </aside>
      <div class="adm-main">${content}</div>
    </div>`;
}

/* ------------------------- dashboard ------------------------- */
function adminDashboard() {
    const paid = db.orders.filter(o => o.status === 'pago');
    const valid = db.orders.filter(o => o.status !== 'cancelado');
    const tickets = valid.reduce((a, o) => a + o.tickets.length, 0);
    const gross = paid.reduce((a, o) => a + o.total, 0);
    const fees = paid.reduce((a, o) => a + (o.fee || 0), 0);
    const pubEv = db.events.filter(e => e.status === 'published').length;
    const pendEv = db.events.filter(e => e.status === 'pending').length;

    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push({
            key: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'),
            label: d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')
        });
    }
    const sums = months.map(m => paid.filter(o => (o.createdAt || '').slice(0, 7) === m.key).reduce((a, o) => a + o.total, 0));
    const maxSum = Math.max(1, ...sums);

    const top = db.events.map(e => ({ e, s: soldTotal(e.id) })).sort((a, b) => b.s - a.s).slice(0, 5);
    const maxTop = Math.max(1, ...top.map(t => t.s));

    const recent = [...db.orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 6);
    const activity = db.logs.slice(-8).reverse();

    return `
    <div class="adm-top">
      <div><h1>Visão geral</h1><p class="mut" style="margin:0">Resumo da plataforma ${esc(db.settings.platformName)}</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <a class="btn ghost" href="#/admin/config">Configurações</a>
        <a class="btn" href="#/admin/evento/novo">+ Novo evento</a>
      </div>
    </div>

    ${db.settings.maintenance ? `<div class="banner warn">🔧 Modo manutenção ativo — compras bloqueadas no site.</div>` : ''}
    ${pendEv ? `<div class="banner info">⏳ ${pendEv} evento(s) aguardando aprovação. <a href="#/admin/eventos" data-act="gotoPending">Revisar</a></div>` : ''}

    <div class="stats">
      <div class="card stat"><span>Eventos publicados</span><b>${pubEv}</b></div>
      <div class="card stat"><span>Ingressos vendidos</span><b>${tickets}</b></div>
      <div class="card stat"><span>Receita bruta</span><b>${brl(gross)}</b></div>
      <div class="card stat"><span>Taxa arrecadada</span><b>${brl(fees)}</b></div>
      <div class="card stat"><span>Pedidos</span><b>${db.orders.length}</b></div>
      <div class="card stat"><span>Usuários</span><b>${db.users.length}</b></div>
    </div>

    <div class="grid2" style="margin-bottom:20px">
      <section class="card pad">
        <h2>Vendas nos últimos 6 meses</h2>
        <div class="chart">
          ${months.map((m, i) => `
            <div class="col">
              <span class="barv" style="height:${Math.max(3, (sums[i] / maxSum) * 100)}%" title="${brl(sums[i])}"></span>
              <small>${m.label}</small>
            </div>`).join('')}
        </div>
        <p class="mut" style="margin:12px 0 0">Total no período: <b style="color:var(--tx)">${brl(sums.reduce((a, b) => a + b, 0))}</b></p>
      </section>

      <section class="card pad">
        <h2>Top eventos</h2>
        ${top.length ? top.map(t => `
          <div style="margin:11px 0">
            <div class="orgev-head"><span>${t.e.emoji} ${esc(t.e.title)}</span><span class="mut">${t.s}</span></div>
            <div class="bar"><i style="width:${(t.s / maxTop) * 100}%"></i></div>
          </div>`).join('') : '<p class="mut">Sem dados ainda.</p>'}
      </section>
    </div>

    <div class="grid2">
      <section class="card pad">
        <div class="orgev-head" style="margin-bottom:6px">
          <h2 style="margin:0">Últimos pedidos</h2>
          <a class="btn ghost sm" href="#/admin/pedidos">Ver todos</a>
        </div>
        ${recent.length ? recent.map(o => {
        const ev = db.events.find(e => e.id === o.eventId);
        return `
            <div class="lrow">
              <div style="min-width:0">
                <b>${esc(o.buyer.name)}</b>
                <div class="mut">${esc(ev ? ev.title : '—')} · ${esc(o.id)}</div>
              </div>
              <div style="text-align:right;white-space:nowrap">
                <b>${brl(o.total)}</b>
                <div class="mut">${esc(o.method)} · ${orderBadge(o.status)}</div>
              </div>
            </div>`;
    }).join('') : '<p class="mut">Nenhum pedido ainda.</p>'}
      </section>

      <section class="card pad">
        <h2>Atividade recente</h2>
        ${activity.length ? activity.map(l => {
        const u = db.users.find(x => x.id === l.userId);
        return `
            <div class="lrow">
              <div style="min-width:0">
                <b>${esc(l.action)}</b>
                <div class="mut">${esc(l.detail || '')}${u ? ' · ' + esc(u.name) : ''}</div>
              </div>
              <div class="mut" style="white-space:nowrap">${fdate(l.at)}</div>
            </div>`;
    }).join('') : '<p class="mut">Nenhuma atividade registrada.</p>'}
      </section>
    </div>`;
}

/* ------------------------- eventos (admin) ------------------------- */
function adminEvents() {
    const cats = ['Todas', ...new Set(db.events.map(e => e.cat))];
    const statuses = [['todos', 'Todos'], ['published', 'Publicados'], ['pending', 'Pendentes'], ['draft', 'Rascunhos'], ['archived', 'Arquivados']];

    return `
    <div class="adm-top">
      <div><h1>Eventos</h1><p class="mut" style="margin:0">${db.events.length} evento(s) cadastrado(s)</p></div>
      <a class="btn" href="#/admin/evento/novo">+ Novo evento</a>
    </div>

    <div class="card pad" style="margin-bottom:16px">
      <div style="display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap">
        <div class="chips">
          ${statuses.map(([v, l]) => `<span class="chip ${AE.status === v ? 'on' : ''}" data-act="evFilter" data-status="${v}">${l}</span>`).join('')}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <select id="admEvCat" style="width:auto">
            ${cats.map(c => `<option ${AE.cat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
          </select>
          <input id="admEvQ" placeholder="Buscar evento…" value="${esc(AE.q)}" style="width:220px">
        </div>
      </div>
    </div>

    <div class="card">
      <div class="tblwrap">
        <table class="tbl">
          <thead>
            <tr>
              <th>Evento</th><th>Categoria</th><th>Data</th><th>Vendidos</th>
              <th>Status</th><th>Destaque</th><th style="text-align:right">Ações</th>
            </tr>
          </thead>
          <tbody id="admEvBody"></tbody>
        </table>
      </div>
    </div>`;
}

function drawAdmEventTable() {
    const body = $('#admEvBody');
    if (!body) return;

    const q = AE.q.trim().toLowerCase();
    const list = db.events
        .filter(e =>
            (AE.status === 'todos' || e.status === AE.status) &&
            (AE.cat === 'Todas' || e.cat === AE.cat) &&
            (`${e.title} ${e.city} ${e.venue}`).toLowerCase().includes(q)
        )
        .sort((a, b) => new Date(a.date) - new Date(b.date));

    if (!list.length) {
        body.innerHTML = `<tr><td colspan="7"><div class="empty" style="border:0;background:transparent">Nenhum evento encontrado.</div></td></tr>`;
        return;
    }

    body.innerHTML = list.map(e => {
        const cap = e.tiers.reduce((a, t) => a + t.qty, 0);
        const s = soldTotal(e.id);
        const feat = db.settings.featuredEventId === e.id;
        return `
      <tr>
        <td>
          <div style="display:flex;gap:10px;align-items:center;min-width:180px">
            <span style="font-size:1.4rem">${e.emoji}</span>
            <div><b>${esc(e.title)}</b><div class="mut">${esc(e.city)}</div></div>
          </div>
        </td>
        <td>${esc(e.cat)}</td>
        <td style="white-space:nowrap">${fdate(e.date)}</td>
        <td style="white-space:nowrap">${s}/${cap}</td>
        <td>${statusBadge(e.status)}</td>
        <td>${feat ? '<span title="Evento em destaque">⭐</span>' : '—'}</td>
        <td style="text-align:right;white-space:nowrap">
          <a class="btn ghost sm" href="#/admin/evento/${e.id}">Editar</a>
          ${e.status !== 'published'
                ? `<button class="btn ghost sm" data-act="evPublish" data-id="${e.id}">Publicar</button>`
                : `<button class="btn ghost sm" data-act="evUnpublish" data-id="${e.id}">Despublicar</button>`}
          <button class="btn ghost sm" data-act="evFeature" data-id="${e.id}">${feat ? 'Sem destaque' : 'Destacar'}</button>
          <button class="btn danger sm" data-act="evDelete" data-id="${e.id}">Excluir</button>
        </td>
      </tr>`;
    }).join('');
}

/* ------------------------- editor de evento (admin) ------------------------- */
function adminEventForm(idArg) {
    const isNew = !idArg || idArg === 'novo';
    const ev = isNew
        ? {
            title: '', cat: 'Música', city: '', venue: '', date: '', desc: '',
            emoji: '🎶', grad: GRADS[0], status: 'published',
            tiers: [{ id: 't' + Date.now(), name: 'Inteira', price: 100, qty: 100 }]
        }
        : db.events.find(x => x.id === idArg);

    if (!ev) {
        return `
      <div class="adm-top"><div><h1>Evento não encontrado</h1></div><a class="btn ghost" href="#/admin/eventos">← Voltar</a></div>`;
    }

    evTiersState = ev.tiers.map(t => ({ name: t.name, price: t.price, qty: t.qty }));

    const feat = db.settings.featuredEventId === ev.id;
    const cats = [...new Set([...Object.keys(EMOJI), ev.cat])];

    return `
    <div class="adm-top">
      <div>
        <h1>${isNew ? 'Novo evento' : 'Editar evento'}</h1>
        <p class="mut" style="margin:0">${isNew ? 'Crie um evento completo em poucos passos.' : 'Atualize informações, ingressos e publicação.'}</p>
      </div>
      <a class="btn ghost" href="#/admin/eventos">← Voltar</a>
    </div>

    <form id="evForm" class="adm-form" onsubmit="return false">
      <div class="stack">
        <section class="card pad">
          <h2>Informações</h2>
          <div class="field"><label for="fTitle">Título do evento</label><input id="fTitle" value="${esc(ev.title)}" placeholder="Ex.: Festival de Verão"></div>
          <div class="fields2">
            <div class="field"><label for="fCat">Categoria</label>
              <select id="fCat">${cats.map(c => `<option ${ev.cat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
            </div>
            <div class="field"><label for="fDate">Data e hora</label>
              <input id="fDate" type="datetime-local" value="${ev.date ? esc(ev.date.slice(0, 16)) : ''}">
            </div>
          </div>
          <div class="fields2">
            <div class="field"><label for="fCity">Cidade</label><input id="fCity" value="${esc(ev.city)}" placeholder="Cidade, UF"></div>
            <div class="field"><label for="fVenue">Local</label><input id="fVenue" value="${esc(ev.venue)}" placeholder="Ex.: Arena Central"></div>
          </div>
          <div class="field"><label for="fDesc">Descrição</label><textarea id="fDesc" rows="4">${esc(ev.desc)}</textarea></div>
        </section>

        <section class="card pad">
          <h2>Tipos de ingresso</h2>
          <p class="mut" style="margin-top:-6px">Defina nome, preço e quantidade disponível de cada lote.</p>
          <div id="evTiers"></div>
          <button type="button" class="btn ghost sm" data-act="evAddTier" style="width:100%">+ Adicionar tipo</button>
        </section>

        <section class="card pad">
          <h2>Publicação</h2>
          <div class="fields2">
            <div class="field"><label for="fStatus">Status</label>
              <select id="fStatus">
                ${Object.entries(STATUS_LABEL).map(([v, l]) => `<option value="${v}" ${ev.status === v ? 'selected' : ''}>${l}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="fFeatured">Destaque</label>
              <label style="display:flex;gap:8px;align-items:center;font-weight:600;font-size:.88rem;padding-top:9px">
                <input type="checkbox" id="fFeatured" style="width:auto" ${feat ? 'checked' : ''}> Exibir na home
              </label>
            </div>
          </div>
          <p class="mut" style="margin:0">Eventos pendentes não aparecem no site até serem publicados. O destaque é exclusivo (apenas um evento).</p>
        </section>
      </div>

      <aside class="stack">
        <section class="card pad">
          <h2>Aparência</h2>
          <label style="font-size:.82rem;font-weight:700;display:block;margin-bottom:6px">Emoji</label>
          <div class="picks" id="evEmoji">
            ${EMOJIS_PICK.map(x => `<button type="button" class="pick ${x === ev.emoji ? 'on' : ''}" data-act="evEmoji" data-emoji="${x}">${x}</button>`).join('')}
          </div>
          <input type="hidden" id="fEmoji" value="${esc(ev.emoji)}">

          <label style="font-size:.82rem;font-weight:700;display:block;margin:14px 0 6px">Gradiente da capa</label>
          <div class="picks" id="evGrad">
            ${GRADS.map(g => `<button type="button" class="grad-pick ${g === ev.grad ? 'on' : ''}" data-act="evGrad" data-grad="${g}" style="background:linear-gradient(135deg,${g})" aria-label="Gradiente"></button>`).join('')}
          </div>
          <input type="hidden" id="fGrad" value="${esc(ev.grad)}">
        </section>

        <section class="card pad">
          <h2>Pré-visualização</h2>
          <div id="evPreview"></div>
        </section>

        <p class="err" id="evErr"></p>
        <button type="button" class="btn block" data-act="evSave" data-id="${isNew ? 'novo' : ev.id}">
          ${isNew ? 'Criar evento' : 'Salvar alterações'}
        </button>
        <a class="btn ghost block" href="#/admin/eventos">Cancelar</a>
      </aside>
    </form>`;
}

function bindEvForm() {
    if (!$('#evTiers')) return;
    drawEvTiers(evTiersState);
    updateEvPreview();
}

function drawEvTiers(rows) {
    const box = $('#evTiers');
    if (!box) return;
    box.innerHTML = rows.map((t, i) => `
    <div class="tierrow" data-idx="${i}">
      <input class="t-name" placeholder="Nome (ex.: Pista)" value="${esc(t.name)}">
      <input class="t-price" type="number" min="0" step="0.01" placeholder="Preço" value="${Number(t.price) || 0}">
      <input class="t-qty" type="number" min="1" placeholder="Qtd" value="${Number(t.qty) || 0}">
      <button type="button" class="rm" data-act="evRmTier" data-idx="${i}" title="Remover">✕</button>
    </div>`).join('');
}

function readEvTiers() {
    return $$('#evTiers .tierrow').map(r => ({
        name: r.querySelector('.t-name').value.trim(),
        price: Number(r.querySelector('.t-price').value) || 0,
        qty: Number(r.querySelector('.t-qty').value) || 0
    }));
}

function updateEvPreview() {
    const box = $('#evPreview');
    if (!box) return;

    const title = $('#fTitle')?.value || 'Nome do evento';
    const cat = $('#fCat')?.value || '';
    const date = $('#fDate')?.value;
    const city = $('#fCity')?.value || 'Cidade';
    const emoji = $('#fEmoji')?.value || '🎫';
    const grad = $('#fGrad')?.value || GRADS[0];
    const price = readEvTiers()[0]?.price || 0;

    let dtHtml = '<div class="dt"><small>—</small>—</div>';
    if (date && !isNaN(new Date(date))) {
        const d = dshort(date);
        dtHtml = `<div class="dt"><small>${d.mon}</small>${d.day}</div>`;
    }

    box.innerHTML = `
    <article class="card ev" style="cursor:default">
      <div class="cover" style="background:linear-gradient(135deg,${grad})">
        ${dtHtml}${emoji}
      </div>
      <div class="body">
        <span class="tag">${esc(cat)}</span>
        <h3>${esc(title)}</h3>
        <div class="mut">${date ? fdate(date) : 'Data a definir'}<br>📍 ${esc(city)}</div>
        <div class="price">a partir de ${brl(price)}</div>
      </div>
    </article>`;
}

function collectEvForm() {
    const title = $('#fTitle').value.trim();
    const city = $('#fCity').value.trim();
    const venue = $('#fVenue').value.trim();
    const date = $('#fDate').value;
    const desc = $('#fDesc').value.trim();
    const cat = $('#fCat').value;
    const emoji = $('#fEmoji').value;
    const grad = $('#fGrad').value;
    const status = $('#fStatus').value;
    const featured = $('#fFeatured').checked;
    const err = $('#evErr');
    err.textContent = '';

    if (title.length < 3) { err.textContent = 'Informe o título do evento.'; return null; }
    if (city.length < 2) { err.textContent = 'Informe a cidade.'; return null; }
    if (venue.length < 2) { err.textContent = 'Informe o local.'; return null; }
    if (!date) { err.textContent = 'Informe a data e a hora.'; return null; }

    const tiers = readEvTiers()
        .filter(t => t.name && t.qty > 0 && t.price >= 0)
        .map((t, i) => ({ id: 't' + Date.now() + i, ...t }));

    if (!tiers.length) { err.textContent = 'Adicione ao menos um tipo de ingresso válido.'; return null; }

    return { title, cat, city, venue, date, desc, emoji, grad, status, featured, tiers };
}

/* ------------------------- pedidos (admin) ------------------------- */
function adminOrders() {
    return `
    <div class="adm-top">
      <div><h1>Pedidos</h1><p class="mut" style="margin:0">${db.orders.length} pedido(s) no total</p></div>
    </div>

    <div class="card pad" style="margin-bottom:16px">
      <div style="display:flex;gap:12px;justify-content:space-between;flex-wrap:wrap">
        <div class="chips">
          ${[['todos', 'Todos'], ['pago', 'Pagos'], ['aguardando', 'Aguardando'], ['cancelado', 'Cancelados']]
            .map(([v, l]) => `<span class="chip ${AO.status === v ? 'on' : ''}" data-act="ordFilter" data-status="${v}">${l}</span>`).join('')}
        </div>
        <input id="admOrdQ" placeholder="Buscar por pedido, comprador ou evento…" value="${esc(AO.q)}" style="max-width:340px">
      </div>
    </div>

    <div class="card">
      <div class="tblwrap">
        <table class="tbl">
          <thead>
            <tr>
              <th>Pedido</th><th>Comprador</th><th>Evento</th><th>Itens</th>
              <th>Total</th><th>Pagamento</th><th>Status</th><th>Data</th><th style="text-align:right">Ações</th>
            </tr>
          </thead>
          <tbody id="admOrdBody"></tbody>
        </table>
      </div>
    </div>`;
}

function drawAdmOrderTable() {
    const body = $('#admOrdBody');
    if (!body) return;

    const q = AO.q.trim().toLowerCase();
    const list = [...db.orders]
        .filter(o => {
            if (AO.status !== 'todos' && o.status !== AO.status) return false;
            const ev = db.events.find(e => e.id === o.eventId);
            const hay = `${o.id} ${o.buyer.name} ${o.buyer.email} ${ev ? ev.title : ''}`.toLowerCase();
            return hay.includes(q);
        })
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    if (!list.length) {
        body.innerHTML = `<tr><td colspan="9"><div class="empty" style="border:0;background:transparent">Nenhum pedido encontrado.</div></td></tr>`;
        return;
    }

    body.innerHTML = list.map(o => {
        const ev = db.events.find(e => e.id === o.eventId);
        return `
      <tr>
        <td><b>${esc(o.id)}</b></td>
        <td><div style="min-width:150px"><b>${esc(o.buyer.name)}</b><div class="mut">${esc(o.buyer.email)}</div></div></td>
        <td style="min-width:140px">${esc(ev ? ev.title : '—')}</td>
        <td>${o.tickets.length}</td>
        <td style="white-space:nowrap">${brl(o.total)}</td>
        <td>${esc(o.method)}</td>
        <td>${orderBadge(o.status)}</td>
        <td style="white-space:nowrap">${fdate(o.createdAt)}</td>
        <td style="text-align:right;white-space:nowrap">
          <a class="btn ghost sm" href="#/pedido/${o.id}">Ver</a>
          ${o.status === 'aguardando' ? `<button class="btn sm" data-act="ordPay" data-id="${o.id}">Marcar pago</button>` : ''}
          ${o.status !== 'cancelado' ? `<button class="btn danger sm" data-act="ordCancel" data-id="${o.id}">Cancelar</button>` : ''}
        </td>
      </tr>`;
    }).join('');
}

/* ------------------------- usuários (admin) ------------------------- */
function adminUsers() {
    return `
    <div class="adm-top">
      <div><h1>Usuários</h1><p class="mut" style="margin:0">${db.users.length} conta(s) cadastrada(s)</p></div>
      <button class="btn" data-act="usrNew">+ Novo usuário</button>
    </div>

    ${AU.showNew ? `
      <div class="card pad" style="margin-bottom:16px">
        <h2>Nova conta</h2>
        <div class="fields2">
          <div class="field"><label for="nuName">Nome</label><input id="nuName" placeholder="Nome completo"></div>
          <div class="field"><label for="nuEmail">E-mail</label><input id="nuEmail" type="email" placeholder="email@exemplo.com"></div>
        </div>
        <div class="fields2">
          <div class="field"><label for="nuPass">Senha</label><input id="nuPass" type="password" placeholder="Mínimo 6 caracteres"></div>
          <div class="field"><label for="nuRole">Papel</label>
            <select id="nuRole">
              <option value="customer">Cliente</option>
              <option value="organizer">Organizador</option>
              <option value="admin">Administrador</option>
            </select>
          </div>
        </div>
        <p class="err" id="nuErr"></p>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn" data-act="usrCreate">Criar conta</button>
          <button class="btn ghost" data-act="usrNew">Cancelar</button>
        </div>
      </div>` : ''}

    <div class="card pad" style="margin-bottom:16px">
      <input id="admUsrQ" placeholder="Buscar por nome ou e-mail…" value="${esc(AU.q)}">
    </div>

    <div class="card">
      <div class="tblwrap">
        <table class="tbl">
          <thead>
            <tr><th>Usuário</th><th>Papel</th><th>Pedidos</th><th>Cadastro</th><th>Status</th><th style="text-align:right">Ações</th></tr>
          </thead>
          <tbody id="admUsrBody"></tbody>
        </table>
      </div>
    </div>`;
}

function drawAdmUserTable() {
    const body = $('#admUsrBody');
    if (!body) return;

    const q = AU.q.trim().toLowerCase();
    const list = db.users
        .filter(u => (`${u.name} ${u.email}`).toLowerCase().includes(q))
        .sort((a, b) => a.name.localeCompare(b.name));

    if (!list.length) {
        body.innerHTML = `<tr><td colspan="6"><div class="empty" style="border:0;background:transparent">Nenhum usuário encontrado.</div></td></tr>`;
        return;
    }

    body.innerHTML = list.map(u => {
        const count = db.orders.filter(o => o.userId === u.id).length;
        const isMe = u.id === db.session;
        return `
      <tr>
        <td>
          <div style="display:flex;gap:10px;align-items:center;min-width:190px">
            <span class="avatar">${esc((u.name[0] || '?').toUpperCase())}</span>
            <div><b>${esc(u.name)}</b>${isMe ? ' <span class="badge plain" style="margin:0">você</span>' : ''}
              <div class="mut">${esc(u.email)}</div></div>
          </div>
        </td>
        <td>
          <select data-act="usrRole" data-id="${u.id}" style="width:auto;padding:6px 8px;font-size:.82rem">
            ${[['admin', 'Administrador'], ['organizer', 'Organizador'], ['customer', 'Cliente']]
                .map(([v, l]) => `<option value="${v}" ${u.role === v ? 'selected' : ''}>${l}</option>`).join('')}
          </select>
        </td>
        <td>${count}</td>
        <td style="white-space:nowrap">${u.createdAt ? fdate(u.createdAt) : '—'}</td>
        <td>${u.active === false ? '<span class="badge err">Inativo</span>' : '<span class="badge ok">Ativo</span>'}</td>
        <td style="text-align:right;white-space:nowrap">
          ${isMe ? '<span class="mut">—</span>' : `
            <button class="btn ghost sm" data-act="usrToggle" data-id="${u.id}">${u.active === false ? 'Ativar' : 'Desativar'}</button>
            <button class="btn danger sm" data-act="usrDel" data-id="${u.id}">Excluir</button>`}
        </td>
      </tr>`;
    }).join('');
}

/* ------------------------- configurações (admin) ------------------------- */
function adminConfig() {
    const s = db.settings;
    return `
    <div class="adm-top">
      <div><h1>Configurações</h1><p class="mut" style="margin:0">Ajustes gerais da plataforma.</p></div>
    </div>

    <div class="adm-form">
      <div class="stack">
        <section class="card pad">
          <h2>Geral</h2>
          <div class="field"><label for="cName">Nome da plataforma</label><input id="cName" value="${esc(s.platformName)}"></div>
          <div class="fields2">
            <div class="field"><label for="cFee">Taxa de serviço (%)</label><input id="cFee" type="number" min="0" max="50" step="0.5" value="${s.feePct}"></div>
            <div class="field"><label for="cMax">Limite de ingressos por pedido</label><input id="cMax" type="number" min="1" max="20" value="${s.maxPerOrder}"></div>
          </div>
          <div class="field"><label for="cAnn">Aviso no topo do site (opcional)</label>
            <input id="cAnn" value="${esc(s.announcement || '')}" placeholder="Ex.: Vendas com 10% de desconto até sexta!">
          </div>
          <div class="field"><label for="cFeat">Evento em destaque</label>
            <select id="cFeat">
              <option value="">Nenhum</option>
              ${db.events.filter(e => e.status === 'published')
            .map(e => `<option value="${e.id}" ${s.featuredEventId === e.id ? 'selected' : ''}>${esc(e.title)}</option>`).join('')}
            </select>
          </div>
        </section>

        <section class="card pad">
          <h2>Pagamentos</h2>
          <p class="mut">Habilite as formas de pagamento disponíveis no checkout.</p>
          <label style="display:flex;gap:9px;align-items:center;font-weight:600;margin-bottom:10px">
            <input type="checkbox" id="cPix" style="width:auto" ${s.paymentMethods.pix ? 'checked' : ''}> Pix
          </label>
          <label style="display:flex;gap:9px;align-items:center;font-weight:600;margin-bottom:10px">
            <input type="checkbox" id="cCard" style="width:auto" ${s.paymentMethods.card ? 'checked' : ''}> Cartão de crédito
          </label>
          <label style="display:flex;gap:9px;align-items:center;font-weight:600">
            <input type="checkbox" id="cBoleto" style="width:auto" ${s.paymentMethods.boleto ? 'checked' : ''}> Boleto bancário
          </label>
        </section>

        <section class="card pad">
          <h2>Manutenção</h2>
          <label style="display:flex;gap:9px;align-items:center;font-weight:600;margin-bottom:10px">
            <input type="checkbox" id="cMaint" style="width:auto" ${s.maintenance ? 'checked' : ''}> Ativar modo manutenção (bloqueia compras)
          </label>
          <div class="field"><label for="cMaintMsg">Mensagem exibida</label><input id="cMaintMsg" value="${esc(s.maintenanceMsg || '')}"></div>
        </section>

        <p class="err" id="cfgErr"></p>
        <button class="btn" data-act="cfgSave">Salvar configurações</button>
      </div>

      <aside class="stack">
        <section class="card pad">
          <h2>Dados</h2>
          <p class="mut">Exporte um backup completo em JSON ou restaure os dados de demonstração.</p>
          <button class="btn ghost block" data-act="cfgExport" style="margin-bottom:10px">⬇️ Exportar backup</button>
          <button class="btn danger block" data-act="cfgReset">🧨 Resetar dados demo</button>
        </section>

        <section class="card pad">
          <h2>Resumo</h2>
          <div class="sumline"><span>Eventos</span><b>${db.events.length}</b></div>
          <div class="sumline"><span>Pedidos</span><b>${db.orders.length}</b></div>
          <div class="sumline"><span>Usuários</span><b>${db.users.length}</b></div>
          <div class="sumline"><span>Taxa de serviço</span><b>${s.feePct}%</b></div>
          <div class="sumline"><span>Destaque</span><b>${s.featuredEventId ? '1 evento' : '—'}</b></div>
        </section>
      </aside>
    </div>`;
}

/* =====================================================================
   AÇÕES GLOBAIS (delegação de eventos)
   ===================================================================== */
function handleAct(act, el) {
    const id = el.dataset.id;

    switch (act) {
        case 'theme': return toggleTheme();
        case 'logout': return doLogout();

        case 'dismissAnn':
            sessionStorage.setItem('passa.annDismissed', db.settings.announcement || '');
            return render();

        /* ----- eventos ----- */
        case 'evFilter':
            AE.status = el.dataset.status;
            return render();

        case 'evPublish': {
            const ev = db.events.find(e => e.id === id);
            if (!ev) return;
            ev.status = 'published';
            log('Evento publicado', ev.title); save();
            toast('Evento publicado'); return render();
        }

        case 'evUnpublish': {
            const ev = db.events.find(e => e.id === id);
            if (!ev) return;
            ev.status = 'draft';
            log('Evento despublicado', ev.title); save();
            toast('Evento despublicado'); return render();
        }

        case 'evFeature': {
            const ev = db.events.find(e => e.id === id);
            if (!ev) return;
            if (db.settings.featuredEventId === id) {
                db.settings.featuredEventId = null;
                toast('Destaque removido');
            } else {
                db.settings.featuredEventId = id;
                toast('Evento definido como destaque');
            }
            log('Destaque alterado', ev.title); save();
            return render();
        }

        case 'evDelete': {
            const ev = db.events.find(e => e.id === id);
            if (!ev) return;
            if (!confirm(`Excluir "${ev.title}"? Os pedidos vinculados também serão removidos.`)) return;
            db.events = db.events.filter(e => e.id !== id);
            db.orders = db.orders.filter(o => o.eventId !== id);
            if (db.settings.featuredEventId === id) db.settings.featuredEventId = null;
            if (db.cart?.eventId === id) db.cart = null;
            log('Evento excluído', ev.title); save();
            toast('Evento excluído'); return render();
        }

        /* ----- editor de evento ----- */
        case 'evAddTier': {
            const rows = readEvTiers();
            rows.push({ name: '', price: 0, qty: 0 });
            evTiersState = rows;
            drawEvTiers(rows);
            updateEvPreview();
            return;
        }

        case 'evRmTier': {
            const i = Number(el.dataset.idx);
            const rows = readEvTiers();
            rows.splice(i, 1);
            if (!rows.length) rows.push({ name: '', price: 0, qty: 0 });
            evTiersState = rows;
            drawEvTiers(rows);
            updateEvPreview();
            return;
        }

        case 'evEmoji':
            $('#fEmoji').value = el.dataset.emoji;
            $$('#evEmoji .pick').forEach(b => b.classList.toggle('on', b === el));
            updateEvPreview();
            return;

        case 'evGrad':
            $('#fGrad').value = el.dataset.grad;
            $$('#evGrad .grad-pick').forEach(b => b.classList.toggle('on', b === el));
            updateEvPreview();
            return;

        case 'evSave': {
            const isNew = el.dataset.id === 'novo';
            const data = collectEvForm();
            if (!data) return;

            const featured = data.featured;
            delete data.featured;

            if (isNew) {
                const newId = 'e' + Date.now();
                db.events.push({ id: newId, orgId: currentUser().id, createdAt: nowISO(), ...data });
                if (featured) db.settings.featuredEventId = newId;
                log('Evento criado', data.title);
                toast('Evento criado com sucesso! 🎉');
            } else {
                const ev = db.events.find(x => x.id === el.dataset.id);
                if (!ev) return;
                Object.assign(ev, data);
                if (featured) db.settings.featuredEventId = ev.id;
                else if (db.settings.featuredEventId === ev.id) db.settings.featuredEventId = null;
                log('Evento atualizado', data.title);
                toast('Evento atualizado');
            }
            save();
            go('#/admin/eventos');
            return;
        }

        /* ----- pedidos ----- */
        case 'ordFilter':
            AO.status = el.dataset.status;
            return render();

        case 'ordPay': {
            const o = db.orders.find(x => x.id === id);
            if (!o) return;
            o.status = 'pago';
            log('Pagamento confirmado (admin)', o.id); save();
            toast('Pedido marcado como pago'); return render();
        }

        case 'ordCancel': {
            const o = db.orders.find(x => x.id === id);
            if (!o) return;
            if (!confirm(`Cancelar o pedido ${o.id}? Os ingressos serão invalidados.`)) return;
            o.status = 'cancelado';
            log('Pedido cancelado (admin)', o.id); save();
            toast('Pedido cancelado'); return render();
        }

        /* ----- usuários ----- */
        case 'usrNew':
            AU.showNew = !AU.showNew;
            return render();

        case 'usrCreate': {
            const name = $('#nuName').value.trim();
            const email = $('#nuEmail').value.trim().toLowerCase();
            const pass = $('#nuPass').value;
            const role = $('#nuRole').value;
            const err = $('#nuErr');
            err.textContent = '';
            if (name.length < 3) return err.textContent = 'Informe o nome completo.';
            if (!/^\S+@\S+\.\S+$/.test(email)) return err.textContent = 'Informe um e-mail válido.';
            if (pass.length < 6) return err.textContent = 'A senha deve ter pelo menos 6 caracteres.';
            if (db.users.some(u => u.email === email)) return err.textContent = 'Este e-mail já está cadastrado.';
            db.users.push({ id: 'u' + Date.now(), name, email, pass, role, active: true, createdAt: nowISO() });
            AU.showNew = false;
            log('Usuário criado', `${email} (${role})`); save();
            toast('Conta criada com sucesso'); return render();
        }

        case 'usrToggle': {
            const u = db.users.find(x => x.id === id);
            if (!u || u.id === db.session) return;
            if (u.role === 'admin' && u.active !== false && adminCount() <= 1) {
                toast('Não é possível desativar o último administrador', 'err'); return;
            }
            u.active = u.active === false;
            log(u.active ? 'Usuário ativado' : 'Usuário desativado', u.email); save();
            return render();
        }

        case 'usrDel': {
            const u = db.users.find(x => x.id === id);
            if (!u || u.id === db.session) return;
            if (u.role === 'admin' && adminCount() <= 1) {
                toast('Não é possível excluir o último administrador', 'err'); return;
            }
            if (!confirm(`Excluir a conta de ${u.name}?`)) return;
            db.users = db.users.filter(x => x.id !== id);
            log('Usuário excluído', u.email); save();
            toast('Usuário excluído'); return render();
        }

        /* ----- configurações ----- */
        case 'cfgSave': {
            const name = $('#cName').value.trim();
            const fee = Number($('#cFee').value);
            const max = Math.floor(Number($('#cMax').value));
            const ann = $('#cAnn').value.trim();
            const feat = $('#cFeat').value || null;
            const pix = $('#cPix').checked;
            const card = $('#cCard').checked;
            const boleto = $('#cBoleto').checked;
            const maint = $('#cMaint').checked;
            const mmsg = $('#cMaintMsg').value.trim();
            const err = $('#cfgErr');
            err.textContent = '';

            if (name.length < 2) return err.textContent = 'Informe o nome da plataforma.';
            if (!(fee >= 0 && fee <= 50)) return err.textContent = 'A taxa deve estar entre 0% e 50%.';
            if (!(max >= 1 && max <= 20)) return err.textContent = 'O limite por pedido deve estar entre 1 e 20.';
            if (!pix && !card && !boleto) return err.textContent = 'Habilite pelo menos uma forma de pagamento.';

            db.settings = {
                ...db.settings,
                platformName: name,
                feePct: fee,
                maxPerOrder: max,
                announcement: ann,
                featuredEventId: feat,
                maintenance: maint,
                maintenanceMsg: mmsg,
                paymentMethods: { pix, card, boleto }
            };
            log('Configurações atualizadas', `Taxa ${fee}% · limite ${max}`);
            save();
            toast('Configurações salvas');
            return render();
        }

        case 'cfgExport': {
            const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'passa-ingressos-backup.json';
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(a.href);
            toast('Backup exportado');
            return;
        }

        case 'cfgReset': {
            if (!confirm('Apagar todos os dados e restaurar a demonstração?')) return;
            localStorage.removeItem(KEY);
            localStorage.removeItem(OLD_KEY);
            location.reload();
            return;
        }
    }
}

function handleRoleChange(sel) {
    const id = sel.dataset.id;
    const role = sel.value;
    const u = db.users.find(x => x.id === id);
    if (!u) return;

    if (id === db.session) {
        toast('Você não pode alterar o seu próprio papel', 'err');
        sel.value = u.role;
        return;
    }
    if (u.role === 'admin' && role !== 'admin' && u.active !== false && adminCount() <= 1) {
        toast('Não é possível remover o último administrador', 'err');
        sel.value = u.role;
        return;
    }

    u.role = role;
    log('Papel alterado', `${u.email} → ${role}`);
    save();
    toast('Papel atualizado');
    render();
}

/* ------------------------- listeners globais ------------------------- */
// O header e o conteúdo são irmãos no DOM. O listener do #app não recebe
// cliques originados em #hdr, então ações globais do cabeçalho precisam
// ser delegadas pelo próprio contêiner persistente do header.
$('#hdr').addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el || el.tagName === 'SELECT') return;
    handleAct(el.dataset.act, el);
});

$('#app').addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    if (el.tagName === 'SELECT') return; // tratado no change
    if (el.dataset.act === 'gotoPending') {
        AE.status = 'pending';
        e.preventDefault();
        return render();
    }
    handleAct(el.dataset.act, el);
});

$('#app').addEventListener('change', e => {
    const t = e.target;
    if (t.matches('select[data-act="usrRole"]')) return handleRoleChange(t);
    if (t.id === 'admEvCat') { AE.cat = t.value; drawAdmEventTable(); }
    if (t.closest('#evForm')) updateEvPreview();
});

$('#app').addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'admEvQ') { AE.q = t.value; drawAdmEventTable(); }
    else if (t.id === 'admOrdQ') { AO.q = t.value; drawAdmOrderTable(); }
    else if (t.id === 'admUsrQ') { AU.q = t.value; drawAdmUserTable(); }
    else if (t.closest('#evForm')) updateEvPreview();
});

/* ------------------------- boot ------------------------- */
window.addEventListener('hashchange', render);
if (!location.hash) location.hash = '#/eventos';
render();
