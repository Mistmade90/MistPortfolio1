(() => {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  const setText = (id, v) => { $(id).textContent = v; };
  const countTo = (id, n) => {
    const el = $(id);
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min((t - t0) / 1200, 1);
      el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const toast = (msg) => {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2200);
  };

  const fmt = (tz) => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false, timeZone: tz });
  const me = fmt('Europe/Berlin');
  const you = fmt(undefined);
  const tick = () => {
    const d = new Date();
    $('#clock-me').textContent = me.format(d);
    $('#clock-you').textContent = you.format(d);
  };
  tick();
  setInterval(tick, 1000);

  $('#burger').onclick = () => $('#links').classList.toggle('open');
  $$('#links a').forEach((a) => a.addEventListener('click', () => $('#links').classList.remove('open')));
  $('#year').textContent = new Date().getFullYear();

  const phrases = ['JavaScript', 'Luau', 'Lua', 'Python'];
  const typed = $('#typed');
  let pi = 0, ci = 0, del = false;
  (function type() {
    const p = phrases[pi];
    typed.textContent = p.slice(0, ci);
    if (!del && ci === p.length) { del = true; return setTimeout(type, 1400); }
    if (del && ci === 0) { del = false; pi = (pi + 1) % phrases.length; }
    ci += del ? -1 : 1;
    setTimeout(type, del ? 40 : 90);
  })();

  const secs = $$('main section[id]');
  const navLinks = $$('#links a');
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY;
      const h = document.documentElement.scrollHeight - innerHeight;
      $('#progress').style.width = (y / h * 100) + '%';
      $('#totop').classList.toggle('show', y > 500);
      $('#totop-ring').style.strokeDashoffset = 125.7 * (1 - y / h);
      let cur = '';
      secs.forEach((s) => { if (y >= s.offsetTop - 200) cur = s.id; });
      navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
      $$('#dots a').forEach((a) => a.classList.toggle('on', a.dataset.s === cur));
      ticking = false;
    });
  }, { passive: true });

  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12 });
  $$('.card, .sec-head').forEach((el) => { el.classList.add('reveal'); io.observe(el); });

  let raf = 0;
  document.addEventListener('pointermove', (e) => {
    const c = e.target.closest && e.target.closest('.card');
    if (!c || raf) return;
    raf = requestAnimationFrame(() => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      raf = 0;
    });
  }, { passive: true });

  const glow = $('#glow');
  let gx = 0, gy = 0, gr = 0;
  addEventListener('pointermove', (e) => {
    gx = e.clientX; gy = e.clientY;
    glow.style.opacity = 1;
    if (!gr) gr = requestAnimationFrame(() => { glow.style.transform = `translate(${gx}px,${gy}px)`; gr = 0; });
  }, { passive: true });

  if (matchMedia('(hover:hover)').matches) {
    $$('.project').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `perspective(800px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateY(-4px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  const DISCORD_ID = '579581993050832896';
  const LASTFM_USER = 'Mistmade90';
  const LASTFM_KEY = '6010810d36e5fa30619c774d6e4bb83b';

  if (/^\d{15,22}$/.test(DISCORD_ID)) {
    let spotify = null;
    const CDN = 'https://cdn.discordapp.com';
    const setText = (id, v) => { $(id).textContent = v; };

    const applyPresence = (d) => {
      const u = d.discord_user;
      $('#dc').hidden = false;
      setText('#dc-name', u.global_name || u.username);
      setText('#dc-user', u.username);
      $('#dc-avatar').src = u.avatar
        ? `${CDN}/avatars/${u.id}/${u.avatar}.${u.avatar.startsWith('a_') ? 'gif' : 'png'}?size=256`
        : `${CDN}/embed/avatars/${Number((BigInt(u.id) >> 22n) % 6n)}.png`;
      const dot = $('#dc-dot');
      dot.className = ['online', 'idle', 'dnd'].includes(d.discord_status) ? d.discord_status : 'off';
      const custom = (d.activities || []).find((a) => a.type === 4);
      const game = (d.activities || []).find((a) => a.type === 0);
      setText('#dc-status', custom && custom.state ? custom.state : game ? `Playing ${game.name}` : '');
      spotify = d.listening_to_spotify ? d.spotify : null;
      const other = (d.activities || []).find((a) => a.type === 2 && a.name !== 'Spotify');
      const box = $('#dc-music');
      const art = $('#dc-art');
      box.hidden = false;
      box.classList.toggle('idle', !spotify && !other);
      $('#dc-prog').style.width = '0%';
      if (spotify) {
        art.hidden = false;
        art.src = spotify.album_art_url;
        setText('#dc-label', 'Listening to Spotify');
        setText('#dc-title', spotify.song);
        setText('#dc-artist', spotify.artist.replace(/;/g, ','));
      } else if (other) {
        art.hidden = true;
        setText('#dc-label', `Listening on ${other.name}`);
        setText('#dc-title', other.details || other.name);
        setText('#dc-artist', other.state || '');
      } else {
        art.hidden = true;
        setText('#dc-label', 'Music');
        setText('#dc-title', 'Nothing playing right now');
        setText('#dc-artist', 'Starts showing as soon as I play something on Spotify');
        showLastfm();
      }
    };

    const showLastfm = () => {
      if (!LASTFM_USER || !LASTFM_KEY) return;
      fetch(`https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=${encodeURIComponent(LASTFM_USER)}&api_key=${encodeURIComponent(LASTFM_KEY)}&limit=1&format=json`)
        .then((r) => r.json())
        .then((j) => {
          const t = j.recenttracks && j.recenttracks.track && j.recenttracks.track[0];
          if (!t || spotify) return;
          const live = t['@attr'] && t['@attr'].nowplaying === 'true';
          const img = (t.image || []).map((i) => i['#text']).filter(Boolean).pop();
          const art = $('#dc-art');
          art.hidden = !img;
          if (img) art.src = img;
          $('#dc-music').classList.toggle('idle', !live);
          setText('#dc-label', live ? 'Listening right now' : 'Last played');
          setText('#dc-title', t.name);
          setText('#dc-artist', t.artist['#text'] || t.artist.name || '');
        })
        .catch(() => {});
    };

    const progress = () => {
      if (!spotify) return;
      const { start, end } = spotify.timestamps;
      const p = Math.min(100, Math.max(0, (Date.now() - start) / (end - start) * 100));
      $('#dc-prog').style.width = p + '%';
    };
    setInterval(progress, 1000);

    const loadPresence = () => fetch(`https://api.lanyard.rest/v1/users/${DISCORD_ID}`)
      .then((r) => r.json())
      .then((j) => { if (j.success) { applyPresence(j.data); progress(); } })
      .catch(() => {});
    loadPresence();
    setInterval(loadPresence, 60000);

    let ws, hb, retry = 1000;
    const connect = () => {
      try { ws = new WebSocket('wss://api.lanyard.rest/socket'); } catch (e) { return; }
      ws.onopen = () => { retry = 1000; };
      ws.onmessage = (m) => {
        let p;
        try { p = JSON.parse(m.data); } catch (e) { return; }
        if (p.op === 1) {
          ws.send(JSON.stringify({ op: 2, d: { subscribe_to_id: DISCORD_ID } }));
          clearInterval(hb);
          hb = setInterval(() => { if (ws.readyState === 1) ws.send(JSON.stringify({ op: 3 })); }, p.d.heartbeat_interval);
        } else if (p.op === 0 && p.d && p.d.discord_user) {
          applyPresence(p.d);
          progress();
        }
      };
      ws.onclose = () => { clearInterval(hb); setTimeout(connect, retry); retry = Math.min(retry * 2, 30000); };
    };
    connect();

    setInterval(() => { if (!spotify && !document.hidden) showLastfm(); }, 10000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { loadPresence(); loadProfile(); } });

    const loadProfile = () => fetch(`https://dcdn.dstn.to/profile/${DISCORD_ID}`)
      .then((r) => r.json())
      .then((p) => {
        const user = p.user || {};
        const banner = $('#dc-banner');
        if (user.banner) banner.style.backgroundImage = `url(${CDN}/banners/${DISCORD_ID}/${user.banner}.${user.banner.startsWith('a_') ? 'gif' : 'png'}?size=600)`;
        else {
          banner.style.backgroundImage = '';
          if (user.banner_color) banner.style.backgroundColor = user.banner_color;
        }
        const wrap = $('#dc-badges');
        wrap.textContent = '';
        (p.badges || []).forEach((b) => {
          const img = document.createElement('img');
          img.src = `${CDN}/badge-icons/${b.icon}.png`;
          img.alt = b.description || 'Badge';
          img.title = b.description || '';
          img.loading = 'lazy';
          wrap.appendChild(img);
        });
      })
      .catch(() => {});
    loadProfile();
    setInterval(loadProfile, 120000);
  }

  const out = $('#term-out');
  const input = $('#term-in');
  const say = (text, cls) => {
    const d = document.createElement('div');
    if (cls) d.className = cls;
    d.textContent = text;
    out.appendChild(d);
    out.scrollTop = out.scrollHeight;
  };
  const commands = {
    help: () => ['Commands you can try', 'whoami   skills   work   visits   price   bugs   contact   discord   imperial   matrix   hyperspace   palette   games   neofetch   fortune   ls   time   clear', 'more  roll   coinflip   theme teal   theme violet   theme rose   theme amber', 'Tip  press Ctrl K for the command palette or the keys 1 to 7 to jump between sections'],
    whoami: () => ['Mistmade, developer and scripter. Head Developer at BTGE.'],
    skills: () => ['JavaScript, Luau, Lua and Python'],
    work: () => ['BTGE  Head Developer, Head Scripter (current)', 'IRF   Scripter, Contractor (current)', 'JTGR  Deputy Head Developer, Head Scripter (former)'],
    visits: () => ['Nearly 5M contributed place visits across all games I developed for'],
    price: () => ['Always fair and under 450€. It depends on the effort and we talk it out in DMs.'],
    bugs: () => ['Bugs in my work get fixed for free. You only pay for the product.'],
    contact: () => ['Email    mistmade90@gmail.com', 'Discord  mistmade90', 'Roblox   Mistmade90'],
    time: () => [new Date().toLocaleString('en-GB')],
    date: () => [new Date().toLocaleString('en-GB')],
    ls: () => ['about  skills  work  pricing  contact'],
    discord: () => ['mistmade90 on Discord, send me a DM'],
    imperial: () => { modeBtn.click(); return ['Toggled imperial mode']; },
    matrix: () => { window.__rain(); return ['Wake up']; },
    hyperspace: () => { window.__hyper(); return ['Punch it']; },
    warp: () => { window.__hyper(); return ['Punch it']; },
    games: () => gamesData.length ? gamesData.slice(0, 6).map((g) => `${g.tag}  ${g.name}  ${fmtVisits(g.visits)} visits`) : ['Still loading, try again in a second'],
    fortune: () => [['I have a bad feeling about this.', 'Do or do not. There is no try.', 'It is a trap.', 'The Force will be with you. Always.', 'Never tell me the odds.'][Math.floor(Math.random() * 5)]],
    neofetch: () => [
      '  .-.    mist@portfolio',
      ' (o o)   ----------------',
      ' | O |   Role      Developer and scripter',
      '  \\ /    Languages JavaScript, Luau, Lua, Python',
      '   v     Roblox    Mistmade90',
      '         Groups    BTGE, IRF, JTGR',
      '         Prices    Always under 450€'
    ],
    palette: () => { setTimeout(() => window.__palOpen(), 100); return ['Opening command palette']; },
    'sudo hire mist': () => ['Permission granted. Send me a DM and we start.'],
    sudo: () => ['Nice try. Only the Emperor has root access.'],
    clear: () => { out.textContent = ''; return []; }
  };
  const history = [];
  let hi = 0;
  const run = (raw) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    history.push(cmd);
    hi = history.length;
    say(raw.trim(), 'cmd');
    const fn = commands[cmd];
    if (fn) fn().forEach((l, i) => say(l, i === 0 && cmd === 'help' ? 'hl' : ''));
    else say(`command not found ${cmd}, type help`);
  };
  say('Welcome. Type help to see what this terminal can do.', 'hl');
  $('#term-form').addEventListener('submit', (e) => { e.preventDefault(); run(input.value); input.value = ''; });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && history.length) { e.preventDefault(); hi = Math.max(0, hi - 1); input.value = history[hi]; }
    if (e.key === 'ArrowDown') { e.preventDefault(); hi = Math.min(history.length, hi + 1); input.value = history[hi] || ''; }
  });
  $$('.term-chips button').forEach((b) => b.addEventListener('click', () => run(b.dataset.cmd)));

  const modeBtn = $('#mode');
  const setMode = (on) => {
    document.documentElement.classList.toggle('imperial', on);
    document.body.classList.toggle('imperial', on);
    modeBtn.textContent = on ? 'Back to normal' : 'Imperial mode';
    try { localStorage.setItem('imperial', on ? '1' : '0'); } catch (e) {}
  };
  modeBtn.addEventListener('click', () => { const on = !document.body.classList.contains('imperial'); setMode(on); if (on) toast('The Empire approves'); });
  try { if (localStorage.getItem('imperial') === '1') setMode(true); } catch (e) {}

  const accentBtns = $$('#accents button');
  const setAccent = (a) => {
    if (a === 'amber') document.documentElement.removeAttribute('data-accent');
    else document.documentElement.dataset.accent = a;
    accentBtns.forEach((b) => b.classList.toggle('on', b.dataset.a === a));
    try { localStorage.setItem('accent', a); } catch (e) {}
  };
  accentBtns.forEach((b) => b.addEventListener('click', () => { if (document.body.classList.contains('imperial')) setMode(false); setAccent(b.dataset.a); }));
  let savedAccent = 'amber';
  try { savedAccent = localStorage.getItem('accent') || 'amber'; } catch (e) {}
  setAccent(savedAccent);

  const burst = (x, y, n = 9) => {
    if (document.documentElement.classList.contains('lite')) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      s.className = 'spark';
      const ang = (Math.PI * 2 * i) / n + Math.random() * .5;
      const dist = 26 + Math.random() * 30;
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      s.style.setProperty('--dx', Math.cos(ang) * dist + 'px');
      s.style.setProperty('--dy', Math.sin(ang) * dist + 'px');
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 650);
    }
  };
  addEventListener('pointerdown', (e) => { if (!e.target.closest('input,textarea,.pal')) burst(e.clientX, e.clientY); });

  const liteBtn = $('#lite');
  const setLite = (on) => {
    document.documentElement.classList.toggle('lite', on);
    liteBtn.textContent = on ? 'Lite mode on' : 'Lite mode';
    try { localStorage.setItem('lite', on ? '1' : '0'); } catch (e) {}
  };
  liteBtn.addEventListener('click', () => { const on = !document.documentElement.classList.contains('lite'); setLite(on); toast(on ? 'Lite mode on, effects off' : 'Lite mode off'); });
  try { if (localStorage.getItem('lite') === '1') setLite(true); } catch (e) {}

  const snippets = [
    'local Players = game:GetService("Players")',
    'for i = 1, 10 do print(i) end',
    'print("Hello from Luau")',
    'task.wait(1)',
    'part.Touched:Connect(function(hit) end)',
    'local speed = humanoid.WalkSpeed * 2',
    'game.Players.PlayerAdded:Connect(onJoin)'
  ];
  const ttText = $('#tt-text');
  const ttIn = $('#tt-in');
  let ttSnippet = '';
  let ttStart = 0;
  let ttTimer = 0;
  let ttBest = 0;
  try { ttBest = Number(localStorage.getItem('ttBest')) || 0; } catch (e) {}
  setText('#tt-best', ttBest);
  const ttRender = () => {
    ttText.textContent = '';
    const typed = ttIn.value;
    ttSnippet.split('').forEach((ch, i) => {
      const s = document.createElement('span');
      s.textContent = ch;
      if (i < typed.length) s.className = typed[i] === ch ? 'ok' : 'bad';
      else if (i === typed.length) s.className = 'cur';
      ttText.appendChild(s);
    });
  };
  const ttStats = () => {
    const typed = ttIn.value;
    const secs = ttStart ? (Date.now() - ttStart) / 1000 : 0;
    let ok = 0;
    for (let i = 0; i < typed.length; i++) if (typed[i] === ttSnippet[i]) ok++;
    setText('#tt-time', secs.toFixed(1));
    setText('#tt-acc', typed.length ? Math.round(ok / typed.length * 100) : 100);
    setText('#tt-wpm', secs > 0.5 ? Math.round((ok / 5) / (secs / 60)) : 0);
  };
  const ttNew = () => {
    clearInterval(ttTimer);
    ttStart = 0;
    ttIn.value = '';
    $('#tt').classList.remove('done');
    ttSnippet = snippets[Math.floor(Math.random() * snippets.length)];
    ttRender();
    ttStats();
  };
  ttIn.addEventListener('input', () => {
    if (!ttStart) { ttStart = Date.now(); ttTimer = setInterval(ttStats, 100); }
    if (ttIn.value.length > ttSnippet.length) ttIn.value = ttIn.value.slice(0, ttSnippet.length);
    ttRender();
    ttStats();
    if (ttIn.value === ttSnippet) {
      clearInterval(ttTimer);
      ttStats();
      $('#tt').classList.add('done');
      const w = Number($('#tt-wpm').textContent);
      if (w > ttBest) { ttBest = w; setText('#tt-best', w); try { localStorage.setItem('ttBest', String(w)); } catch (e) {} toast('New best ' + w + ' WPM'); }
      else toast('Done at ' + w + ' WPM');
      setTimeout(ttNew, 2500);
    }
  });
  $('#tt-reset').addEventListener('click', ttNew);
  ttNew();

  $('#vcard').addEventListener('click', () => {
    const card = ['BEGIN:VCARD', 'VERSION:3.0', 'FN:Mistmade', 'N:;Mistmade;;;', 'TITLE:Developer and scripter', 'EMAIL:mistmade90@gmail.com', 'URL:https://www.roblox.com/users/797852761/profile', 'NOTE:Roblox Mistmade90. Discord mistmade90. JavaScript, Luau, Lua, Python.', 'END:VCARD'].join('\r\n');
    const url = URL.createObjectURL(new Blob([card], { type: 'text/vcard' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mistmade.vcf';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Contact saved');
  });

  $('#print').addEventListener('click', () => window.print());

  $('#share').addEventListener('click', () => {
    const data = { title: document.title, url: location.href.split('#')[0] };
    if (navigator.share) navigator.share(data).catch(() => {});
    else navigator.clipboard?.writeText(data.url).then(() => toast('Link copied'), () => toast(data.url));
  });

  ['amber', 'teal', 'violet', 'rose'].forEach((a) => { commands['theme ' + a] = () => { setAccent(a); return ['Accent set to ' + a]; }; });
  commands.theme = () => ['Usage  theme amber, theme teal, theme violet or theme rose'];
  commands.roll = () => ['You rolled a ' + (1 + Math.floor(Math.random() * 20)) + ' on the d20'];
  commands.coinflip = () => [Math.random() < .5 ? 'Heads' : 'Tails'];
  commands.echo = () => ['echo needs text, but I only take simple commands here'];

  const sections = ['#home', '#about', '#skills', '#projects', '#games', '#pricing', '#contact'];
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || !pal.hidden) return;
    if (e.target.closest && e.target.closest('input,textarea')) return;
    const n = Number(e.key);
    if (n >= 1 && n <= sections.length) location.hash = sections[n - 1];
  });

  let pfpClicks = 0;
  let pfpTimer = 0;
  $('.pfp').addEventListener('click', () => {
    pfpClicks++;
    clearTimeout(pfpTimer);
    pfpTimer = setTimeout(() => { pfpClicks = 0; }, 900);
    if (pfpClicks >= 5) {
      pfpClicks = 0;
      const p = $('.pfp');
      p.classList.add('spin');
      setTimeout(() => p.classList.remove('spin'), 1000);
      toast('Hello there');
    }
  });
  $('#copy-code').addEventListener('click', () => {
    navigator.clipboard?.writeText($('.code pre').textContent).then(() => toast('Code copied'), () => {});
  });

  const rainOnce = () => {
    if ($('#rain')) return;
    const cv = document.createElement('canvas');
    cv.id = 'rain';
    document.body.appendChild(cv);
    const ctx = cv.getContext('2d');
    cv.width = innerWidth; cv.height = innerHeight;
    const size = 16;
    const cols = Math.ceil(cv.width / size);
    const drops = Array.from({ length: cols }, () => Math.random() * -40);
    const glyphs = '01LUAUPYJS{}();=<>/'.split('');
    const color = getComputedStyle(document.documentElement).getPropertyValue('--a1').trim() || '#e8a24a';
    let last = 0;
    const t0 = performance.now();
    const frame = (t) => {
      if (t - t0 > 4500) { cv.style.opacity = 0; setTimeout(() => cv.remove(), 700); return; }
      if (t - last > 45) {
        last = t;
        ctx.fillStyle = 'rgba(7,9,11,.12)';
        ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.fillStyle = color;
        ctx.font = size + 'px monospace';
        drops.forEach((y, i) => {
          ctx.fillText(glyphs[Math.floor(Math.random() * glyphs.length)], i * size, y * size);
          drops[i] = y * size > cv.height && Math.random() > .975 ? 0 : y + 1;
        });
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  window.__rain = rainOnce;

  const hyperspace = () => {
    if ($('#hyper')) return;
    const cv = document.createElement('canvas');
    cv.id = 'hyper';
    document.body.appendChild(cv);
    const ctx = cv.getContext('2d');
    cv.width = innerWidth; cv.height = innerHeight;
    const cx = cv.width / 2, cy = cv.height / 2;
    const maxR = Math.hypot(cx, cy);
    const color = getComputedStyle(document.documentElement).getPropertyValue('--a2').trim() || '#ffe3b8';
    const stars = Array.from({ length: 110 }, () => ({ a: Math.random() * Math.PI * 2, r: Math.random() * maxR * .2, v: .6 + Math.random() * 1.4 }));
    const t0 = performance.now();
    const frame = (t) => {
      const el = t - t0;
      if (el > 3200) { cv.style.opacity = 0; setTimeout(() => cv.remove(), 600); return; }
      const boost = 1 + Math.min(el / 500, 1) * 14;
      ctx.fillStyle = 'rgba(7,9,11,.28)';
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      stars.forEach((s) => {
        const r0 = s.r;
        s.r += s.v * boost * (1 + s.r / 120);
        const x0 = cx + Math.cos(s.a) * r0, y0 = cy + Math.sin(s.a) * r0;
        const x1 = cx + Math.cos(s.a) * s.r, y1 = cy + Math.sin(s.a) * s.r;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        if (s.r > maxR) { s.r = Math.random() * 20; s.a = Math.random() * Math.PI * 2; }
      });
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  window.__hyper = hyperspace;

  if (matchMedia('(hover:hover)').matches) {
    const hi = $('.hero-inner');
    const heroEl = $('.hero');
    let pr = 0;
    heroEl.addEventListener('pointermove', (e) => {
      if (pr || document.documentElement.classList.contains('lite')) return;
      pr = requestAnimationFrame(() => {
        const r = heroEl.getBoundingClientRect();
        hi.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5) * -16 + 'px');
        hi.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5) * -10 + 'px');
        pr = 0;
      });
    });
    heroEl.addEventListener('pointerleave', () => { hi.style.setProperty('--px', '0px'); hi.style.setProperty('--py', '0px'); });
  }

  const pal = $('#pal');
  const palIn = $('#pal-in');
  const palList = $('#pal-list');
  const go = (hash) => () => { location.hash = hash; };
  const palItems = [
    ['Go to Home', 'section', go('#home')],
    ['Go to About', 'section', go('#about')],
    ['Go to Skills', 'section', go('#skills')],
    ['Go to Work', 'section', go('#projects')],
    ['Go to Games', 'section', go('#games')],
    ['Go to Pricing', 'section', go('#pricing')],
    ['Go to Contact', 'section', go('#contact')],
    ['Open the terminal', 'focus', () => { $('.term').scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => $('#term-in').focus(), 500); }],
    ['Copy email', 'copy', () => $('#copy-mail').click()],
    ['Copy Discord name', 'copy', () => $('#copy-discord').click()],
    ['Open Roblox profile', 'link', () => window.open('https://www.roblox.com/users/797852761/profile', '_blank', 'noopener')],
    ['Toggle imperial mode', 'mode', () => $('#mode').click()],
    ['Matrix rain', 'fun', rainOnce],
    ['Jump to hyperspace', 'fun', hyperspace]
  ];
  let palShown = palItems;
  let palSel = 0;
  const palRender = () => {
    palList.textContent = '';
    palShown.forEach((it, i) => {
      const li = document.createElement('li');
      if (i === palSel) li.className = 'sel';
      li.append(it[0]);
      const sm = document.createElement('small');
      sm.textContent = it[1];
      li.appendChild(sm);
      li.addEventListener('click', () => palRun(it));
      palList.appendChild(li);
    });
    const s = palList.querySelector('.sel');
    if (s) s.scrollIntoView({ block: 'nearest' });
  };
  const palClose = () => { pal.hidden = true; };
  const palRun = (it) => { palClose(); it[2](); };
  const palOpen = () => { pal.hidden = false; palIn.value = ''; palShown = palItems; palSel = 0; palRender(); palIn.focus(); };
  window.__palOpen = palOpen;
  $('#pal-open').addEventListener('click', palOpen);
  palIn.addEventListener('input', () => {
    const q = palIn.value.toLowerCase();
    palShown = palItems.filter((it) => it[0].toLowerCase().includes(q));
    palSel = 0;
    palRender();
  });
  pal.addEventListener('click', (e) => { if (e.target === pal) palClose(); });
  addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? palOpen() : palClose(); return; }
    if (pal.hidden) return;
    if (e.key === 'Escape') palClose();
    else if (e.key === 'ArrowDown') { e.preventDefault(); if (palShown.length) { palSel = (palSel + 1) % palShown.length; palRender(); } }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (palShown.length) { palSel = (palSel - 1 + palShown.length) % palShown.length; palRender(); } }
    else if (e.key === 'Enter' && palShown[palSel]) palRun(palShown[palSel]);
  });

  const fmtVisits = (n) => n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K' : String(n);
  $$('.members').forEach((el) => {
    fetch(`https://games.roproxy.com/v2/groups/${el.dataset.gid}/games?accessFilter=2&limit=10&sortOrder=Desc`)
      .then((r) => r.json())
      .then((j) => {
        const top = (j.data || []).slice().sort((a, b) => b.placeVisits - a.placeVisits)[0];
        if (!top) return;
        const t = document.createElement('span');
        t.className = 'topgame mono';
        t.append('Top game ');
        const b = document.createElement('b');
        b.textContent = top.name;
        t.appendChild(b);
        t.append(` with ${fmtVisits(top.placeVisits)} visits`);
        el.after(t);
      })
      .catch(() => {});
  });

  const gameGroups = [['BTGE', 769797047], ['IRF', 872876], ['JTGR', 13467113]];
  let gamesData = [];
  const grid = $('#games-grid');
  const renderGames = () => {
    grid.textContent = '';
    const active = $('#game-tabs .on').dataset.g;
    const key = $('#game-sorts .on').dataset.k;
    gamesData.filter((g) => active === 'all' || g.tag === active).sort((a, b) => (b[key] || 0) - (a[key] || 0)).forEach((g) => {
      const a = document.createElement('a');
      a.className = 'card game';
      a.href = `https://www.roblox.com/games/${g.place}`;
      a.target = '_blank';
      a.rel = 'noopener';
      const img = document.createElement('img');
      img.alt = '';
      img.loading = 'lazy';
      img.width = 256; img.height = 256;
      if (g.icon) img.src = g.icon;
      const body = document.createElement('div');
      body.className = 'game-body';
      const tag = document.createElement('small');
      tag.className = 'mono';
      tag.textContent = g.tag;
      const name = document.createElement('b');
      name.textContent = g.name;
      const meta = document.createElement('div');
      meta.className = 'game-meta mono';
      const v = document.createElement('span');
      v.textContent = `${fmtVisits(g.visits)} visits`;
      meta.appendChild(v);
      if (g.favs) { const f = document.createElement('span'); f.textContent = `${fmtVisits(g.favs)} favorites`; meta.appendChild(f); }
      if (g.playing) { const p = document.createElement('span'); p.className = 'live'; p.textContent = `${g.playing} playing now`; meta.appendChild(p); }
      body.append(tag, name, meta);
      a.append(img, body);
      grid.appendChild(a);
    });
  };
  const loadGames = () => {
    Promise.all(gameGroups.map(([tag, id]) =>
      fetch(`https://games.roproxy.com/v2/groups/${id}/games?accessFilter=2&limit=50&sortOrder=Desc`)
        .then((r) => r.json())
        .then((j) => (j.data || []).map((g) => ({ tag, id: g.id, name: g.name, place: g.rootPlace && g.rootPlace.id, visits: g.placeVisits || 0 })))
        .catch(() => [])
    )).then((lists) => {
      gamesData = lists.flat().filter((g) => g.place).sort((a, b) => b.visits - a.visits);
      if (!gamesData.length) return;
      const ids = gamesData.map((g) => g.id).join(',');
      return Promise.all([
        fetch(`https://games.roproxy.com/v1/games?universeIds=${ids}`).then((r) => r.json()).catch(() => ({})),
        fetch(`https://thumbnails.roproxy.com/v1/games/icons?universeIds=${ids}&size=256x256&format=Png`).then((r) => r.json()).catch(() => ({}))
      ]).then(([stats, icons]) => {
        const sm = {}; (stats.data || []).forEach((s) => { sm[s.id] = s; });
        const im = {}; (icons.data || []).forEach((s) => { im[s.targetId] = s.imageUrl; });
        gamesData.forEach((g) => { const s = sm[g.id] || {}; g.playing = s.playing || 0; g.favs = s.favoritedCount || 0; g.icon = im[g.id]; if (s.visits) g.visits = s.visits; });
        gamesData.sort((a, b) => b.visits - a.visits);
        renderGames();
        const total = gamesData.reduce((n, g) => n + g.playing, 0);
        $('#live-num').textContent = total.toLocaleString('en-GB');
        $('#live-count').hidden = false;
      });
    });
  };
  $('#game-tabs').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    $$('#game-tabs button').forEach((x) => x.classList.toggle('on', x === b));
    renderGames();
  });
  $('#game-sorts').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    $$('#game-sorts button').forEach((x) => x.classList.toggle('on', x === b));
    renderGames();
  });
  loadGames();
  setInterval(() => { if (!document.hidden) loadGames(); }, 60000);

  const kon = [38, 38, 40, 40, 37, 39, 37, 39, 66, 65];
  let ki = 0;
  addEventListener('keydown', (e) => {
    ki = e.keyCode === kon[ki] ? ki + 1 : 0;
    if (ki === kon.length) { ki = 0; setMode(!document.body.classList.contains('imperial')); toast('Secret unlocked'); }
  });

  const baseTitle = document.title;
  document.addEventListener('visibilitychange', () => { document.title = document.hidden ? 'Come back, I am still here' : baseTitle; });

  $$('.members').forEach((el) => {
    fetch(`https://groups.roproxy.com/v1/groups/${el.dataset.gid}`)
      .then((r) => r.json())
      .then((g) => { if (g.memberCount) { el.textContent = `${g.memberCount.toLocaleString('en-GB')} group members`; el.hidden = false; } })
      .catch(() => {});
  });

  const RBX = 797852761;
  const loadRoblox = () => {
    fetch(`https://users.roproxy.com/v1/users/${RBX}`).then((r) => r.json()).then((u) => {
      if (!u.id) return;
      $('#rb').hidden = false;
      setText('#rb-name', u.displayName || u.name);
      setText('#rb-handle', u.name);
      const years = Math.floor((Date.now() - new Date(u.created)) / 31557600000);
      countTo('#rb-age', years);
    }).catch(() => {});
    fetch(`https://friends.roproxy.com/v1/users/${RBX}/friends/count`).then((r) => r.json()).then((j) => countTo('#rb-friends', j.count)).catch(() => {});
    fetch(`https://friends.roproxy.com/v1/users/${RBX}/followers/count`).then((r) => r.json()).then((j) => countTo('#rb-followers', j.count)).catch(() => {});
    fetch(`https://thumbnails.roproxy.com/v1/users/avatar-headshot?userIds=${RBX}&size=150x150&format=Png`).then((r) => r.json()).then((j) => {
      const url = j.data && j.data[0] && j.data[0].imageUrl;
      if (url) $('#rb-avatar').src = url;
    }).catch(() => {});
  };
  const loadRobloxPresence = () => {
    fetch('https://presence.roproxy.com/v1/presence/users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userIds: [RBX] }) })
      .then((r) => r.json())
      .then((j) => {
        const p = j.userPresences && j.userPresences[0];
        if (!p) return;
        const map = [['Offline right now', ''], ['Online on Roblox', 'on'], ['Playing a game', 'game'], ['Working in Roblox Studio', 'studio']];
        const [text, cls] = map[p.userPresenceType] || map[0];
        setText('#rb-presence', text);
        $('#rb-dot').className = cls;
      })
      .catch(() => {});
  };
  loadRoblox();
  loadRobloxPresence();
  setInterval(loadRobloxPresence, 30000);
  setInterval(loadRoblox, 300000);

  const hr = new Date().getHours();
  setText('#greet', hr < 5 ? 'Late night session' : hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening');

  $('#copy-mail').addEventListener('click', (e) => {
    e.preventDefault();
    burst(e.clientX, e.clientY, 26);
    navigator.clipboard?.writeText('mistmade90@gmail.com').then(() => toast('Email copied'), () => { location.href = 'mailto:mistmade90@gmail.com'; });
  });
  $('#copy-discord').addEventListener('click', (e) => {
    e.preventDefault();
    navigator.clipboard?.writeText('mistmade90').then(() => toast('Discord name copied'), () => toast('mistmade90'));
  });

  $('#form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const body = encodeURIComponent(`${f.get('msg')}\n\nFrom ${f.get('name')} (${f.get('email')})`);
    location.href = `mailto:mistmade90@gmail.com?subject=Portfolio%20message&body=${body}`;
    e.target.reset();
  });
})();
