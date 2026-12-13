/* ================= 英语模块：单词拼写小游戏 =================
 *  听音拼写 / 乱序拼词 / 限时闯关 —— 积分、等级、即时反馈、鼓励特效
 * =========================================================== */
window.English = (function () {
  let G = null;   // 当前游戏状态

  const getBook = id => EN_BOOKS.find(b => b.id === id) || EN_BOOKS[0];
  const getMod = (b, id) => b.units.find(m => m.id === id) || b.units[0];

  /* 可发音：支持纯单词与词组（moon cake / sports day / New Year / come on）
   * —— 只排除明显不是英文的条目（数字、纯符号） */
  const playable = w => {
    const s = String(w && w.en || '').trim();
    if (!s) return false;
    if (/[0-9]/.test(s)) return false;
    return /^[a-z][a-z'’]*( [a-z][a-z'’]*)*$/i.test(s);
  };
  /* 拼字游戏只能玩纯字母单词（词组有空格，tile 拼不出来） */
  const spellable = w => /^[a-z'’]{2,12}$/i.test(String(w && w.en || '').trim());

  /* ---------- 选册 ---------- */
  function books() {
    return `<div class="page-head"><span class="back" data-go="#/home">‹</span><h2>英语</h2></div>
      <p class="big-title">选一册开始闯关</p>
      <p class="sub-title">外研版（2025）· 边玩边背单词</p>
      ${EN_BOOKS.map(b => `
        <button class="big-btn ${b.id === '4a' ? 'bg-g' : 'bg-p'}" data-go="#/en/${b.id}">
          <span class="ico">${b.id === '4a' ? '🔠' : '🎧'}</span>
          <span>${b.name}<small>${b.sub} · ${b.units.length} 个单元</small></span>
        </button>`).join('')}`;
  }

  /* ---------- 模块列表 ---------- */
  function mods(p) {
    const b = getBook(p[1]);
    return `<div class="page-head"><span class="back" data-go="#/en">‹</span><h2>${b.name}</h2></div>
      <div style="display:flex;gap:8px;margin-bottom:6px">
        ${EN_BOOKS.map(x => `<span class="chip small ${x.id === b.id ? 'b' : ''}" ${x.id === b.id ? '' : `data-go="#/en/${x.id}"`}>${x.name}</span>`).join('')}
      </div>
      <p class="sub-title">挑一个单元，马上开玩</p>
      ${b.units.map(m => `
        <div class="unit-card" style="border-left-color:#35C77E">
          <h3>${m.name} · ${m.topic}</h3>
          <div style="color:var(--ink2);font-size:15px;margin-bottom:10px">共 ${m.words.length} 个单词</div>
          <div class="grid2">
            <a class="btn bg-b" href="#/en/g/match/${b.id}/${m.id}"><span>🧩</span>消消乐</a>
            <a class="btn bg-p" href="#/en/g/meaning/${b.id}/${m.id}"><span>🔗</span>词义配对</a>
            <a class="btn bg-o" href="#/en/g/listen/${b.id}/${m.id}"><span>🔊</span>听音选词</a>
            <a class="btn bg-c" href="#/en/g/scramble/${b.id}/${m.id}"><span>🔀</span>拼词游戏</a>
            <a class="btn ghost" href="#/en/${b.id}/${m.id}"><span>📖</span>单词表</a>
          </div>
        </div>`).join('')}`;
  }

  /* ---------- 单词表（单独页） ---------- */
  function wordList(p) {
    const b = getBook(p[2]), m = getMod(b, p[3]);
    return `<div class="page-head"><span class="back" data-go="#/en/${b.id}">‹</span><h2>${m.name}</h2></div>
      <p class="sub-title">${m.topic} · 点任意一行就能听发音</p>
      <div class="card">
        ${m.words.map(w => `
          <div class="js-say wl-row" data-w="${UI.esc(w.en)}">
            <b class="wl-en">${UI.esc(w.en)}</b>
            <span style="display:flex;align-items:center;gap:8px;color:var(--ink2)">
              ${UI.esc(w.zh)}<span class="spk">🔊</span></span>
          </div>`).join('')}
      </div>
      <a class="big-btn bg-o" href="#/en/${b.id}"><span class="ico">🎮</span><span>玩这个单元的游戏</span></a>`;
  }

  /* ---------- 单个单元：游戏入口 + 单词速览 ---------- */
  function modPage(p) {
    const b = getBook(p[1]), m = getMod(b, p[2]);
    const games = [
      ['match', '🧩', '消消乐', '中英文卡片配对，8 个单词', 'bg-b'],
      ['meaning', '🔗', '词义配对', '把英文和中文意思配成一对', 'bg-p'],
      ['listen', '🔊', '听音选词', '听发音，选出听到的单词', 'bg-o'],
      ['scramble', '🔀', '拼词游戏', '拼出这个单词', 'bg-c']
    ];
    return `<div class="page-head"><span class="back" data-go="#/en/${b.id}">‹</span><h2>${m.name}</h2></div>
      <p class="big-title">${UI.esc(m.topic)}</p>
      <p class="sub-title">共 ${m.words.length} 个单词 · 选一个玩法</p>
      ${games.map(g => `
        <a class="big-btn ${g[4]}" href="#/en/g/${g[0]}/${b.id}/${m.id}">
          <span class="ico">${g[1]}</span><span>${g[2]}<small>${g[3]}</small></span></a>`).join('')}
      <div class="card" style="margin-top:16px">
        <div style="font-weight:800;margin-bottom:6px">📖 单词速览（点一行听发音）</div>
        ${m.words.map(w => `
          <div class="js-say wl-row wl-row2" data-w="${UI.esc(w.en)}">
            <b class="wl-en">${UI.esc(w.en)}</b>
            <span style="display:flex;align-items:center;gap:8px;color:var(--ink2)">
              ${UI.esc(w.zh)}<span class="spk">🔊</span></span>
          </div>`).join('')}
      </div>`;
  }

  /* ---------- 游戏页 ---------- */
  function game(p) {
    const mode = p[2], bid = p[3], mid = p[4];
    const b = getBook(bid), m = getMod(b, mid);
    const titleMap = { spell: '听音拼写', scramble: '拼词游戏', match: '消消乐', meaning: '词义配对', listen: '听音选词' };
    const lv = levelOf();
    return `<div class="page-head"><span class="back" data-go="#/en/${bid}">‹</span>
        <h2>${titleMap[mode]}</h2><span class="spacer"></span>
        <span class="chip small b">${m.name}</span></div>
      <div class="game-top">
        <span class="pill" id="gProg">1 / 1</span>
        <span class="pill" id="gLevel">${lv.name}</span>
        <span class="pill" id="gTimer" style="display:none">⏱️ 60</span>
      </div>
      <div id="gameBox"></div>`;
  }

  /* ---------- 游戏引擎 ---------- */
  function startGame(mode, bid, mid) {
    if (mode === 'match' || mode === 'meaning') return startMatchGame(mode, bid, mid);
    if (mode === 'listen') return startListenGame(bid, mid);
    if (mode === 'timed') return startMatchGame('match', bid, mid); // 旧"限时闯关"入口改为消消乐
    const b = getBook(bid), m = getMod(b, mid);
    // 听音拼写只出可拼的单词；拼词游戏同理。词组单独在单词表里点读。
    let words = m.words.filter(spellable);
    if (words.length < 3) words = m.words;
    G = {
      mode, words: Accounts.pickByMastery(words, words.length), i: 0, letters: [], built: [], used: [],
      timer: null, left: APP_CONFIG.EN_TIMED_SECONDS || 60,
      earned: 0, streak: 0, right: 0, total: 0, hinted: false, gave: 0, startT: Date.now()
    };
    step(true);
  }

  function speakNow(w, slow) {
    Say.en(w, slow ? (APP_CONFIG.EN_SPEAK_RATE || .75) * .85 : APP_CONFIG.EN_SPEAK_RATE);
    const s = document.getElementById('sSay');
    if (s) { s.classList.add('spk-flash'); setTimeout(() => s.classList.remove('spk-flash'), 420); }
  }

  /* ---------- 消消乐 / 词义配对（通用） ---------- */
  function startMatchGame(mode, bid, mid) {
    const b = getBook(bid), m = getMod(b, mid);
    const need = mode === 'match' ? 8 : 6;
    // 配对游戏：中英文都有即可，优先选有中文释义、英文不太长的词条
    let pool = m.words.filter(w => w.zh && String(w.en).trim());
    if (pool.length < need) pool = m.words;
    pool = Accounts.pickByMastery(pool, Math.min(need, pool.length));
    const cards = [];
    pool.forEach(w => {
      cards.push({ key: w.en, text: String(w.en).trim(), type: 'en', word: w });
      cards.push({ key: w.en, text: String(w.zh).trim(), type: 'zh', word: w });
    });
    G = {
      mode, bid, mid, words: pool, cards: UI.shuffle(cards), selected: [], matched: 0,
      total: pool.length, earned: 0, streak: 0, right: 0, lock: false, startT: Date.now()
    };
    renderMatch();
  }

  function renderMatch() {
    const box = document.getElementById('gameBox');
    if (!box || !G) return;
    const cols = G.mode === 'match' ? 4 : 2;
    const title = G.mode === 'match' ? '点掉能配成一对的卡片' : '把英文和中文配成一对';
    document.getElementById('gProg').textContent = `已完成 ${G.matched} / ${G.total}`;
    document.getElementById('gTimer').style.display = 'none';

    box.innerHTML = `
      <div class="card match-card">
        <div class="match-title">${title}</div>
        <div class="match-grid cols-${cols}" id="matchGrid">
          ${G.cards.map((c, i) => `
            <div class="match-tile ${c.solved ? 'solved' : ''} ${c.wrong ? 'wrong' : ''} ${c.selected ? 'selected' : ''}" data-i="${i}">
              <div class="mt-inner">
                <span class="mt-text ${c.type === 'zh' ? 'zh' : 'en'}">${UI.esc(c.text)}</span>
              </div>
            </div>`).join('')}
        </div>
        <div class="combo" id="combo">${G.streak >= 2 ? '🔥 连对 ' + G.streak + ' 对！' : ''}</div>
      </div>`;

    UI.$$('.match-tile', box).forEach(t => {
      t.onclick = () => onMatchCard(Number(t.getAttribute('data-i')));
    });
  }

  function onMatchCard(idx) {
    if (!G || G.lock) return;
    const c = G.cards[idx];
    if (!c || c.solved || c.selected) return;
    c.selected = true;
    G.selected.push(idx);
    SFX.tap();
    renderMatch();
    if (G.selected.length < 2) return;
    const [a, b] = G.selected;
    const ca = G.cards[a], cb = G.cards[b];
    if (ca.key === cb.key && ca.type !== cb.type) {
      // 配对成功
      setTimeout(() => {
        ca.solved = cb.solved = true;
        ca.selected = cb.selected = false;
        G.selected = [];
        G.matched++; G.right++; G.streak++;
        G.earned += 10 + Math.min(4, G.streak - 1);
        SFX.right(); FX.burst(24);
        speakNow(ca.word.en);
        Accounts.recordWord(ca.word.en, true);
        renderMatch();
        if (G.matched >= G.total) finish(false);
      }, 260);
    } else {
      G.lock = true;
      ca.wrong = cb.wrong = true;
      renderMatch();
      setTimeout(() => {
        ca.selected = cb.selected = false;
        ca.wrong = cb.wrong = false;
        G.selected = [];
        G.streak = 0;
        G.lock = false;
        SFX.wrong();
        renderMatch();
      }, 700);
    }
  }

  /* ---------- 听音选词 ---------- */
  function startListenGame(bid, mid) {
    const b = getBook(bid), m = getMod(b, mid);
    let pool = m.words.filter(playable);
    if (pool.length < 4) pool = m.words;
    const total = Math.min(8, pool.length);
    const targets = Accounts.pickByMastery(pool, total);
    const qs = [];
    targets.forEach(target => {
      const others = UI.shuffle(pool.filter(w => w.en !== target.en)).slice(0, 3);
      const opts = UI.shuffle([target].concat(others));
      qs.push({ target, options: opts });
    });
    G = {
      mode: 'listen', bid, mid, words: pool, qs, i: 0,
      right: 0, total: qs.length, earned: 0, streak: 0, lock: false, startT: Date.now()
    };
    stepListen();
  }

  function stepListen() {
    const box = document.getElementById('gameBox');
    if (!box || !G) return;
    if (G.i >= G.qs.length) return finish(false);
    const q = G.qs[G.i];
    document.getElementById('gProg').textContent = `第 ${G.i + 1} / ${G.qs.length} 题`;
    document.getElementById('gTimer').style.display = 'none';

    box.innerHTML = `
      <div class="card listen-card">
        <div class="listen-title">听音选词</div>
        <button class="listen-speak" id="sListenSay" aria-label="点喇叭听发音">🔊</button>
        <div class="listen-hint">听清楚了吗？点喇叭可以再听</div>
        <div class="listen-options" id="listenOpts">
          ${q.options.map((w, idx) => `
            <button class="listen-opt" data-i="${idx}">${UI.esc(w.en)}</button>`).join('')}
        </div>
      </div>`;

    const play = () => speakNow(q.target.en);
    document.getElementById('sListenSay').onclick = play;
    UI.$$('.listen-opt', box).forEach(btn => {
      btn.onclick = () => onListenPick(Number(btn.getAttribute('data-i')), q);
    });
    setTimeout(play, 260);
  }

  function onListenPick(idx, q) {
    if (!G || G.lock) return;
    const picked = q.options[idx];
    const correct = picked.en === q.target.en;
    const opts = UI.$$('.listen-opt');
    opts.forEach(btn => btn.disabled = true);
    const btn = opts[idx];
    if (correct) {
      btn.classList.add('ok');
      G.right++; G.total++; G.streak++;
      G.earned += 10 + Math.min(4, G.streak - 1);
      SFX.right(); FX.burst(28);
      Accounts.recordWord(q.target.en, true);
      UI.toast(`答对啦！+${10 + Math.min(4, G.streak - 1)}⭐`);
    } else {
      btn.classList.add('bad');
      G.total++; G.streak = 0;
      SFX.wrong();
      Accounts.recordWord(q.target.en, false);
      // 高亮正确答案
      opts.forEach((b, i) => { if (q.options[i].en === q.target.en) b.classList.add('ok'); });
      UI.toast('选错啦，正确答案是 ' + q.target.en);
    }
    setTimeout(() => { G.i++; stepListen(); }, correct ? 900 : 1500);
  }

  /* 保证「题目框 + 所有字母块」在手机上一屏装得下（不用上下拉）：
     渲染完量一次，超了就整体按比例收一点（--fit），反复几次直到不超。
     单词越长、块越多，收得越多；最短也只收到 0.58，字号仍然看得清。 */
  function fitGame() {
    const card = document.querySelector('#gameBox .card');
    if (!card) return;
    const root = document.documentElement;
    let f = 1;
    card.style.setProperty('--fit', '1');
    for (let i = 0; i < 12; i++) {
      if (root.scrollHeight <= window.innerHeight) break;
      f = Math.max(0.48, f - 0.055);
      card.style.setProperty('--fit', String(f));
      if (f <= 0.48) break;
    }
  }

  // 非限时模式随机抽词（避开当前词，避免连续两次抽到同一词）
  function pickRandomWord() {
    const pool = G.words;
    if (!pool || pool.length <= 1) return pool && pool[0];
    let w, tries = 0;
    do { w = pool[Math.floor(Math.random() * pool.length)]; tries++; }
    while (w === G.cur && tries < 16);
    return w;
  }

  // sameWord=true 时重出当前这一个单词（答错循环用）；否则按模式抽词
  function step(autoSpeak, sameWord) {
    const box = document.getElementById('gameBox');
    if (!box || !G) return;
    if (G.mode !== 'timed' && G.i >= G.words.length) return finish(false);

    // __EN_FORCE_WORD 是给自动化测试用的（构造"最长单词"这种最坏情况），平时不设
    const forced = window.__EN_FORCE_WORD;
    const w = forced
      ? { en: String(forced), zh: '（测试词）' }
      : (G.mode === 'timed'
        ? G.words[Math.floor(Math.random() * G.words.length)]
        : (sameWord && G.cur ? G.cur : pickRandomWord()));

    const letters = w.en.toLowerCase().split('');
    const extra = ['a', 'e', 'i', 'o', 'u', 'r', 's', 't', 'n', 'l', 'm', 'c', 'd', 'p', 'h', 'g'];
    // 干扰字母：让总 tile 数尽量排得整齐（参考图每行 4~5 个）
    const needExtra = letters.length <= 3 ? 1 : letters.length <= 5 ? 2 : 3;
    const pool = UI.shuffle(letters.concat(UI.shuffle(extra).slice(0, needExtra)));
    const tileCols = pool.length <= 4 ? pool.length : pool.length <= 6 ? 3 : pool.length <= 8 ? 4 : pool.length <= 10 ? 5 : 4;
    G.cur = w; G.letters = pool; G.built = []; G.used = []; G.hinted = false;

    document.getElementById('gProg').textContent =
      G.mode === 'timed' ? `✅ ${G.right} 个` : `✅ 已会 ${G.i}/${G.words.length}`;
    document.getElementById('gTimer').style.display = G.mode === 'timed' ? 'block' : 'none';

    box.innerHTML = `
      <div class="card spell-card">
        <div class="spell-title-row">
          <div class="spell-title">${G.mode === 'scramble' ? '拼词游戏' : '听音拼写'}</div>
          <div class="spell-progress">已会 ${G.i} / ${G.words.length}</div>
        </div>
        <div class="spell-sub">${G.mode === 'scramble' ? '拼出这个单词 →' : '🎧 听一听，拼出这个单词'}</div>
        <div class="spell-body">
          <div class="spell-side">
            <button class="spell-sidebtn" id="sHint"><span class="ico">💡</span><span>提示</span></button>
            <button class="spell-sidebtn spell-skip" id="sSkip"><span class="ico">⏭️</span><span>听不清，跳过这个</span></button>
            <button class="spell-sidebtn spell-del" id="sDel"><span class="ico">⌫</span><span>删一个</span></button>
            <button class="spell-sidebtn spell-clear" id="sClear"><span class="ico">↩️</span><span>清空</span></button>
          </div>
          <div class="spell-board">
            <div class="word-hint-row">
              <span class="zh">${UI.esc(w.zh)}</span>
              <button class="mini-spk" id="sZhSay">🔊 再听一遍</button>
            </div>
            <div class="word-hint">${w.hint ? '💡 ' + UI.esc(w.hint) : ''}</div>
            <div class="slots" id="slots">${letters.map(() => '<div class="slot"></div>').join('')}</div>
            <div class="tiles" id="tiles" data-cols="${tileCols}">${pool.map((c, i) => `<div class="tile" data-c="${c}" data-i="${i}"><span>${c}</span></div>`).join('')}</div>
          </div>
        </div>
        <div class="combo" id="combo">${G.streak >= 2 ? '🔥 连对 ' + G.streak + ' 个！' : ''}</div>
      </div>`;

    document.getElementById('sZhSay').onclick = (e) => { e.stopPropagation(); speakNow(w.en, true); };
    document.getElementById('sHint').onclick = () => {
      if (G.hinted) { UI.toast('已经提示过啦'); return; }
      if (G.built.length >= G.cur.en.length) return;
      const first = G.cur.en.toLowerCase()[0];
      let target = -1;
      UI.$$('#tiles .tile').forEach((t, i) => {
        if (target < 0 && G.used.indexOf(i) < 0 && t.getAttribute('data-c') === first) target = i;
      });
      if (target < 0) return;
      G.hinted = true;
      tapLetter({ idx: target });
      UI.toast('送你一个字母，这一次少得 3 颗星哦');
    };
    document.getElementById('sDel').onclick = () => undoLetter();
    document.getElementById('sClear').onclick = () => {
      G.built = []; G.used = [];
      UI.$$('#tiles .tile').forEach(t => t.classList.remove('used'));
      paint();
    };
    const sk = document.getElementById('sSkip');
    if (sk) sk.onclick = () => {
      Say.en(w.en); UI.toast('正确答案是 ' + w.en);
      G.streak = 0;
      if (G.mode === 'timed') setTimeout(() => step(false), 900);
      else setTimeout(() => { step(true); }, 1100);   // 跳过：换一个随机词，不计入已完成
    };

    UI.$$('#tiles .tile').forEach((t, i) => t.onclick = () => tapLetter({ idx: i }));
    // 点题目卡片空白处也能再听一遍（tile 和按钮已 stopPropagation）
    box.querySelector('.card').addEventListener('click', (e) => {
      if (e.target.closest('.tile') || e.target.closest('button')) return;
      speakNow(w.en, true);
    });

    if (autoSpeak && G.mode !== 'scramble') setTimeout(() => speakNow(w.en), 300);
    if (G.mode === 'timed' && !G.timer) startTimer();
    fitGame();                       // 框 + 字母必须一屏装得下
    setTimeout(fitGame, 60);         // 字体加载/换行后再校一次
  }

  function tapLetter(opt) {
    if (!G || G.built.length >= G.cur.en.length) return;
    const idx = opt && opt.idx;
    const tile = UI.$$('#tiles .tile')[idx];
    if (!tile || G.used.indexOf(idx) >= 0) return;
    G.used.push(idx);
    tile.classList.add('used');
    G.built.push(tile.getAttribute('data-c'));
    SFX.tap();
    paint();
    if (G.built.length === G.cur.en.length) judge();
  }

  // 删除最后一个字母：G.used 与 G.built 同步 push，故末位一一对应；把对应字母块恢复为可点
  function undoLetter() {
    if (!G || !G.built.length) return;
    const idx = G.used.pop();
    G.built.pop();
    if (idx !== undefined) {
      const tile = UI.$$('#tiles .tile')[idx];
      if (tile) tile.classList.remove('used');
    }
    SFX.tap();
    paint();
  }

  function paint() {
    const slots = UI.$$('#slots .slot');
    G.cur.en.toLowerCase().split('').forEach((c, i) => {
      slots[i].textContent = G.built[i] || '';
      slots[i].className = 'slot' + (G.built[i] ? ' filled' : '');
    });
  }

  function judge() {
    const answer = G.built.join('');
    if (answer === G.cur.en.toLowerCase()) {
      SFX.right();
      G.right++; G.total++; G.streak++;
      const bonus = Math.min(5, G.streak - 1);
      const get = 10 + bonus - (G.hinted ? 3 : 0);
      G.earned += Math.max(1, get);
      const before = levelOf().name;
      addPoints(get);
      const after = levelOf().name;
      Accounts.recordWord(G.cur.en, true);
      FX.burst(28);
      UI.toast(G.streak >= 3 ? `🔥 连对${G.streak}个！+${get}⭐` : `太棒了！+${get}⭐`);
      if (before !== after) setTimeout(() => UI.toast('🎉 升级啦！你是「' + after + '」了'), 600);
      if (G.mode !== 'timed') {
        UI.$$('#slots .slot').forEach(s => s.style.background = '#D9F5E4');
        setTimeout(() => { G.i++; step(true); }, 950);
      } else {
        UI.$$('#slots .slot').forEach(s => s.style.background = '#D9F5E4');
        setTimeout(() => step(false), 700);
        document.getElementById('gProg').textContent = `✅ ${G.right} 个`;
      }
    } else {
      SFX.wrong();
      G.total++; G.streak = 0;
      Accounts.recordWord(G.cur.en, false);
      const slots = UI.$$('#slots .slot');
      slots.forEach(s => s.classList.add('bad'));
      Say.en(G.cur.en, .7);
      if (G.mode !== 'timed') {
        showWrongAnswer();              // 显眼展示正确答案 + 「继续」按钮，手动进下一题
      } else {
        UI.toast('拼错啦，正确拼写是 ' + G.cur.en);
        setTimeout(() => step(false), 1700);
      }
    }
    const cb = document.getElementById('combo');
    if (cb) cb.textContent = G.streak >= 2 ? '🔥 连对 ' + G.streak + ' 个！' : '';
  }

  // 答错后：把整块题目区替换成「显眼的正确答案」面板，点「继续」才进下一题
  // 仅用于非限时模式（拼词游戏 / 听音拼写）；限时模式仍自动跳（见 judge 的 else 分支）
  function showWrongAnswer() {
    const card = document.querySelector('#gameBox .spell-card');
    if (!card || !G) { advanceAfterWrong(); return; }
    const body = card.querySelector('.spell-body');
    if (!body) { advanceAfterWrong(); return; }
    const correct = G.cur.en, zh = G.cur.zh || '';
    body.innerHTML = `
      <div class="spell-answer">
        <div class="sa-flag">✗ 这一题拼错啦</div>
        <div class="sa-label">正确答案</div>
        <div class="sa-word">${UI.esc(correct)}</div>
        <button class="mini-spk sa-say" id="saSay">🔊 听一听</button>
        ${zh ? `<div class="sa-zh">${UI.esc(zh)}</div>` : ''}
        <button class="btn bg-g sa-next" id="saNext"><span>➡️</span>继续，下一个单词</button>
      </div>`;
    const say = document.getElementById('saSay');
    if (say) say.onclick = (e) => { e.stopPropagation(); Say.en(correct); };
    document.getElementById('saNext').onclick = (e) => { e.stopPropagation(); advanceAfterWrong(); };
    if (typeof fitGame === 'function') setTimeout(fitGame, 40);
  }

  // 答错后：非限时模式重出同一个单词（循环直到答对），限时模式循环下一词
  function advanceAfterWrong() {
    if (!G) return;
    if (G.mode !== 'timed') step(true, true);
    else step(false);
  }

  function startTimer() {
    const el = document.getElementById('gTimer');
    G.left = APP_CONFIG.EN_TIMED_SECONDS || 60;
    G.timer = setInterval(() => {
      G.left--;
      if (el) el.textContent = '⏱️ ' + G.left;
      if (el) el.className = 'pill timer' + (G.left <= 10 ? ' low' : '');
      if (G.left <= 0) { clearInterval(G.timer); G.timer = null; Say.stop(); finish(true); }
    }, 1000);
  }

  function finish(isTimeUp) {
    if (G.timer) { clearInterval(G.timer); G.timer = null; }
    if (G.startT) Accounts.recordPlay(Date.now() - G.startT);
    const box = document.getElementById('gameBox');
    const pct = G.total ? Math.round(G.right / G.total * 100) : 0;
    const em = pct >= 90 ? '🏆' : pct >= 70 ? '🎉' : pct >= 50 ? '👍' : '🌱';
    const msg = pct >= 90 ? '太厉害啦，几乎全对！' : pct >= 70 ? '很不错，再练练就满分！' : pct >= 50 ? '有进步，继续加油！' : '别灰心，多听几遍就会啦～';
    SFX.win(); FX.burst(80);
    const mode0 = G.mode;
    const bid = G.bid || (location.hash.split('/')[4]) || EN_BOOKS[0].id;
    const mid = G.mid || (location.hash.split('/')[5]) || getBook(bid).units[0].id;
    // 结算页也把本模块单词全部列出来，随时点读复习
    const list = getMod(getBook(bid), mid).words;
    const label = mode0 === 'match' ? `配对 ${G.right} 对` : mode0 === 'meaning' ? `配对 ${G.right} 对` : mode0 === 'listen' ? `答对 ${G.right} 题` : `拼对 ${G.right} 个`;
    const title = isTimeUp ? '时间到！' : '这一组完成啦！';
    box.innerHTML = `
      <div class="card result">
        <div class="em">${em}</div>
        <h2>${title}</h2>
        <div class="sc">${label} · 正确率 ${pct}% · 本次 ⭐ ${G.earned}</div>
        <div style="margin:10px 0 4px;font-size:18px;color:var(--ink2)">${msg}</div>
        <div style="margin-top:14px;font-size:16px;font-weight:800;color:var(--ink)">📖 点任意一行听发音</div>
        <div style="text-align:left;max-height:38vh;overflow:auto;margin-top:6px">
          ${list.map(w => `
            <div class="js-say" data-w="${UI.esc(w.en)}" style="justify-content:space-between;padding:10px 4px;border-bottom:1px solid var(--line)">
              <b style="font-size:19px">${UI.esc(w.en)}</b>
              <span style="display:flex;align-items:center;gap:8px;color:var(--ink2)">
                ${UI.esc(w.zh)}<span class="spk">🔊</span></span>
            </div>`).join('')}
        </div>
        <div class="grid2" style="margin-top:16px">
          <button class="btn bg-g" id="fAgain"><span>🔄</span>再玩一次</button>
          <a class="btn ghost" href="#/en/${bid}"><span>📚</span>换个单元</a>
        </div>
      </div>`;
    document.getElementById('fAgain').onclick = () => startGame(mode0, bid, mid);
    UI.$$('.js-say', box).forEach(r => r.onclick = () => Say.en(r.getAttribute('data-w')));
    G = null;
  }

  return {
    render(p) {
      if (!p[1]) return books();
      if (p[1] === 'g') return game(p);
      if (p[1] === 'w') return wordList(p);
      if (p[2]) return modPage(p);
      return mods(p);
    },
    mount(p) {
      const view = document.getElementById('view');
      UI.$$('.js-say', view).forEach(r => r.onclick = () => Say.en(r.getAttribute('data-w')));
      if (p[1] === 'g') {
        const [mode, bid, mid] = [p[2], p[3], p[4]];
        // 离开游戏时清掉计时器
        window.addEventListener('hashchange', () => { if (G && G.timer) { clearInterval(G.timer); G.timer = null; } });
        // 转屏/改窗口尺寸后重新校正"一屏装得下"
        window.addEventListener('resize', fitGame);
        window.addEventListener('orientationchange', () => setTimeout(fitGame, 200));
        startGame(mode, bid, mid);
      }
    }
  };
})();
