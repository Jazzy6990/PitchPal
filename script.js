// PitchPal: feed, reactions, comments, search and local profile (demo, no backend).
(() => {
    'use strict';

    const STORE_KEY = 'pitchpal_state_v1';
    const PROFILE_KEY = 'pitchpal_profile';
    const SESSION_KEY = 'pitchpal_session';

    // Fictional sample pitches
    const SEED = [
        { id: 's1', author: 'Ananya Rao', role: 'Founder, GreenCrate', category: 'Climate', stage: 'Pre-seed',
          title: 'Reusable packaging for local food vendors',
          summary: 'Returnable, washable containers for street-food stalls and small restaurants, tracked with a simple QR deposit system. A pilot with 20 vendors is planned.',
          ask: '$40k seed funding and a logistics mentor', likes: 42, interested: 9 },
        { id: 's2', author: 'Rahul Mehta', role: 'Founder, MediMate', category: 'Health', stage: 'Prototype',
          title: 'Voice-first medicine reminders for elderly patients',
          summary: 'Reminders in local languages with an automatic alert to family members when a dose is missed.',
          ask: 'A clinical advisor and $30k for a 3-month pilot', likes: 31, interested: 12 },
        { id: 's3', author: 'Sana Khan', role: 'Co-founder, SkillBridge', category: 'Education', stage: 'MVP',
          title: 'Peer tutoring that works on low bandwidth',
          summary: 'Matches college students with school learners for one-to-one sessions, designed to run well on slow connections.',
          ask: 'Partnerships with 3 schools', likes: 27, interested: 6 },
        { id: 's4', author: 'Meera Iyer', role: 'Founder, MicroLedger', category: 'Finance', stage: 'Idea',
          title: 'WhatsApp bookkeeping for small shops',
          summary: 'Shop owners send daily sales as a message; MicroLedger turns them into a simple monthly profit report.',
          ask: 'Fintech mentor and early beta users', likes: 18, interested: 4 },
        { id: 's5', author: 'Arjun Nair', role: 'Founder, CodeCrew', category: 'Tech', stage: 'Seed',
          title: 'Remote dev teams for early-stage startups',
          summary: 'Vetted developers on short, fixed-scope sprints so founders can ship an MVP without a full-time hire.',
          ask: '$75k to grow the developer network', likes: 36, interested: 14 },
        { id: 's6', author: 'Tara Bose', role: 'Founder, FarmSense', category: 'Tech', stage: 'Prototype',
          title: 'Low-cost soil moisture sensors for small farms',
          summary: 'A solar-powered sensor that texts farmers when fields need water, cutting water use without a smartphone.',
          ask: 'Hardware manufacturing partner', likes: 24, interested: 8 }
    ];

    const ROLES = { entrepreneur: 'Entrepreneur', investor: 'Investor', mentor: 'Mentor' };

    // ---------- state ----------
    const defaultState = () => ({ userPosts: [], liked: [], interested: [], following: [], comments: {} });

    function loadState() {
        try {
            const raw = localStorage.getItem(STORE_KEY);
            return raw ? { ...defaultState(), ...JSON.parse(raw) } : defaultState();
        } catch (e) { return defaultState(); }
    }
    function saveState() {
        try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ }
    }
    function getProfile() {
        try {
            const profile = JSON.parse(localStorage.getItem(PROFILE_KEY));
            const session = localStorage.getItem(SESSION_KEY);
            return profile && session && session === profile.email ? profile : null;
        } catch (e) { return null; }
    }

    let state = loadState();
    let profile = getProfile();
    let activeCat = 'all';
    let query = '';
    const openComments = new Set();

    // ---------- helpers ----------
    const $ = (sel) => document.querySelector(sel);
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g,
        (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';
    const hue = (name) => { let h = 0; for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
    const avatar = (name) => `<span class="avatar" style="--h:${hue(name)}" aria-hidden="true">${esc(initials(name))}</span>`;
    const allPosts = () => [...state.userPosts, ...SEED];
    const myName = () => (profile ? profile.name : 'Guest');

    let toastTimer = null;
    function toast(msg) {
        const el = $('#toast');
        el.textContent = msg;
        el.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
    }

    const ICON = {
        like: '<svg viewBox="0 0 512 512" aria-hidden="true"><path d="M313 32c-30 0-48 16-54 40l-10 42c-4 14-12 26-22 36l-40 40H96v224h96l52 36c10 7 22 10 34 10h88c26 0 48-18 52-42 12-8 20-22 20-38 0-6-1-12-3-17 14-8 23-22 23-39 0-9-3-17-7-24 11-9 17-22 17-37 0-26-21-48-48-48h-72l8-24c9-27-6-56-33-65-6-2-12-3-18-3zM32 192h48v288H32z"/></svg>',
        interested: '<svg viewBox="0 0 576 512" aria-hidden="true"><path d="M288 0l70 142 156 23-113 110 27 156-140-74-140 74 27-156L62 165l156-23z"/></svg>',
        comment: '<svg viewBox="0 0 512 512" aria-hidden="true"><path d="M256 32C115 32 0 125 0 240c0 46 18 87 48 121-2 25-12 47-22 63-4 7 0 16 9 16 18-3 35-9 51-16 23-10 43-22 55-31 32 12 67 18 104 18 141 0 256-93 256-208S397 32 256 32z"/></svg>',
        share: '<svg viewBox="0 0 576 512" aria-hidden="true"><path d="M400 32v48h-64C230 80 144 166 144 272c0 60 35 99 64 121 20 15 37 22 38 22 9 0 16-7 16-16 0-7-5-14-12-19-26-20-42-45-42-83 0-44 35-80 80-80h72v48l144-128zM72 96C32 96 0 128 0 168v272c0 40 32 72 72 72h336c40 0 72-32 72-72v-64h-48v64c0 13-11 24-24 24H72c-13 0-24-11-24-24V168c0-13 11-24 24-24h64V96z"/></svg>'
    };

    // ---------- rendering ----------
    function cardHTML(p) {
        const liked = state.liked.includes(p.id);
        const interested = state.interested.includes(p.id);
        const following = state.following.includes(p.author);
        const comments = state.comments[p.id] || [];
        const open = openComments.has(p.id);
        const authorBtn = p.own
            ? '<button type="button" class="btn btn-ghost" data-action="delete">Delete</button>'
            : `<button type="button" class="btn btn-follow" data-action="follow" aria-pressed="${following}">${following ? 'Following' : '+ Follow'}</button>`;

        return `
        <article class="pitch cat-${esc(p.category.toLowerCase())}" id="pitch-${esc(p.id)}" data-id="${esc(p.id)}">
            <div class="pitch-author">
                ${avatar(p.author)}
                <div class="pitch-author-text">
                    <p class="author-name">${esc(p.author)}</p>
                    <p class="author-role">${esc(p.role)}</p>
                </div>
                ${authorBtn}
            </div>
            <div class="pitch-body">
                <div class="pitch-meta">
                    <span class="chip">${esc(p.category)}</span>
                    ${p.stage ? `<span class="chip chip-outline">${esc(p.stage)}</span>` : ''}
                </div>
                <h2 class="pitch-title">${esc(p.title)}</h2>
                ${p.summary ? `<p>${esc(p.summary)}</p>` : ''}
                ${p.ask ? `<p class="ask"><strong>Looking for:</strong> ${esc(p.ask)}</p>` : ''}
            </div>
            <div class="reacts">
                <button type="button" class="react" data-action="like" aria-pressed="${liked}">${ICON.like} Like (${p.likes + (liked ? 1 : 0)})</button>
                <button type="button" class="react" data-action="interested" aria-pressed="${interested}">${ICON.interested} Interested (${p.interested + (interested ? 1 : 0)})</button>
                <button type="button" class="react" data-action="comments" aria-expanded="${open}">${ICON.comment} Comments (${comments.length})</button>
                <button type="button" class="react" data-action="share">${ICON.share} Share</button>
            </div>
            <div class="comments" ${open ? '' : 'hidden'}>
                ${comments.map((c) => `<p class="comment"><b>${esc(c.name)}:</b> ${esc(c.text)}</p>`).join('') || '<p class="comment">No comments yet.</p>'}
                <form class="comment-form" data-action="comment-form">
                    <label class="sr-only" for="c-${esc(p.id)}">Add a comment</label>
                    <input id="c-${esc(p.id)}" type="text" maxlength="200" placeholder="Add a comment...">
                    <button type="submit" class="btn btn-purple">Send</button>
                </form>
            </div>
        </article>`;
    }

    function renderFeed() {
        const q = query.trim().toLowerCase();
        const list = allPosts().filter((p) => {
            if (activeCat !== 'all' && p.category !== activeCat) return false;
            if (!q) return true;
            return `${p.title} ${p.summary} ${p.author} ${p.role} ${p.category}`.toLowerCase().includes(q);
        });
        $('#feed').innerHTML = list.length
            ? list.map(cardHTML).join('')
            : '<p class="empty">No pitches match your search. Try another category or keyword.</p>';
    }

    function refreshCard(id) {
        const p = allPosts().find((x) => x.id === id);
        const old = document.getElementById('pitch-' + id);
        if (!p || !old) { renderFeed(); return; }
        const tmp = document.createElement('div');
        tmp.innerHTML = cardHTML(p).trim();
        old.replaceWith(tmp.firstElementChild);
    }

    function renderProfile() {
        const name = myName();
        const av = $('#profile-avatar');
        av.textContent = profile ? initials(name) : '?';
        av.style.setProperty('--h', hue(name));
        $('#profile-name').textContent = name;
        $('#profile-role').textContent = profile ? (ROLES[profile.role] || 'Member') : 'Not signed in';
        $('#stat-posts').textContent = state.userPosts.length;
        $('#stat-interested').textContent = state.interested.length;
        $('#stat-following').textContent = state.following.length;
        $('#auth-link').hidden = !!profile;
        $('#profile-actions').innerHTML = profile
            ? '<button type="button" class="btn btn-dark" id="logout-btn">Log out</button>'
            : '<a class="btn btn-purple" href="signup.html">Create profile</a><a class="btn btn-ghost" href="login.html">Log in</a>';
    }

    // ---------- events ----------
    $('#feed').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn || btn.tagName === 'FORM') return;
        const card = btn.closest('.pitch');
        const id = card.dataset.id;
        const post = allPosts().find((p) => p.id === id);
        const toggle = (arr, v) => { const i = arr.indexOf(v); i >= 0 ? arr.splice(i, 1) : arr.push(v); };

        switch (btn.dataset.action) {
            case 'like': toggle(state.liked, id); saveState(); refreshCard(id); break;
            case 'interested':
                toggle(state.interested, id); saveState(); refreshCard(id); renderProfile();
                if (state.interested.includes(id)) toast('Marked as interested. The founder will see this in a real version.');
                break;
            case 'follow':
                toggle(state.following, post.author); saveState(); renderFeed(); renderProfile();
                break;
            case 'comments':
                openComments.has(id) ? openComments.delete(id) : openComments.add(id);
                refreshCard(id);
                if (openComments.has(id)) document.getElementById('c-' + id)?.focus();
                break;
            case 'share': {
                const url = location.href.split('#')[0] + '#pitch-' + id;
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(url).then(() => toast('Link copied'), () => toast('Could not copy the link'));
                } else { toast('Copying is not supported in this browser'); }
                break;
            }
            case 'delete':
                if (window.confirm('Delete this pitch?')) {
                    state.userPosts = state.userPosts.filter((p) => p.id !== id);
                    delete state.comments[id];
                    saveState(); renderFeed(); renderProfile(); toast('Pitch deleted');
                }
                break;
        }
    });

    $('#feed').addEventListener('submit', (e) => {
        if (!e.target.matches('.comment-form')) return;
        e.preventDefault();
        const id = e.target.closest('.pitch').dataset.id;
        const input = e.target.querySelector('input');
        const text = input.value.trim();
        if (!text) return;
        (state.comments[id] = state.comments[id] || []).push({ name: myName(), text });
        openComments.add(id);
        saveState(); refreshCard(id);
        document.getElementById('c-' + id)?.focus();
    });

    $('#composer').addEventListener('submit', (e) => {
        e.preventDefault();
        const title = $('#pitch-title').value.trim();
        const summary = $('#pitch-summary').value.trim();
        const category = $('#pitch-category').value;
        const err = $('#composer-error');
        if (title.length < 3) { err.textContent = 'Please give your pitch a title (at least 3 characters).'; return; }
        err.textContent = '';
        state.userPosts.unshift({
            id: 'u' + Date.now(), own: true, author: myName(),
            role: profile ? (ROLES[profile.role] || 'Member') : 'Guest',
            category, stage: '', title, summary, ask: '', likes: 0, interested: 0
        });
        if (state.userPosts.length > 30) state.userPosts.length = 30;
        saveState();
        e.target.reset();
        renderFeed(); renderProfile();
        toast('Pitch posted');
    });

    $('#category-nav').addEventListener('click', (e) => {
        const btn = e.target.closest('.nav-btn');
        if (!btn) return;
        document.querySelectorAll('.nav-btn').forEach((b) => { b.classList.remove('active'); b.removeAttribute('aria-current'); });
        btn.classList.add('active');
        btn.setAttribute('aria-current', 'true');
        activeCat = btn.dataset.cat;
        renderFeed();
    });

    let searchTimer = null;
    $('#search').addEventListener('input', (e) => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(() => { query = e.target.value; renderFeed(); }, 200);
    });
    $('#search-form').addEventListener('submit', (e) => { e.preventDefault(); query = $('#search').value; renderFeed(); });

    $('#profile-actions').addEventListener('click', (e) => {
        if (e.target.id !== 'logout-btn') return;
        try { localStorage.removeItem(SESSION_KEY); } catch (err) { /* ignore */ }
        profile = null;
        renderProfile();
        toast('Logged out');
    });

    // ---------- init ----------
    renderProfile();
    renderFeed();
    if (location.hash.startsWith('#pitch-')) document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();