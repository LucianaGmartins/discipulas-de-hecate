// ═══════════════════════════════════════════════════════════════════════════════
// DISCÍPULAS DE HÉCATE — aplicação (SPA)
// ═══════════════════════════════════════════════════════════════════════════════
(function () {
  const $ = (sel, root) => (root || document).querySelector(sel);
  const app = $("#app");
  const api = HECATE.api;
  const esc = HECATE.escape;

  const DECKS = window.HECATE_DECKS;
  const DECK_ORDER = ["cigano", "tarot", "comum"];

  const state = {
    view: "inicio",
    deckEstudo: (HECATE_CONFIG && HECATE_CONFIG.BARALHO_PADRAO) || "cigano",
    rb: null, // reading builder
  };
  let currentCardCtx = null; // carta aberta no Estudo (para excluir notas)

  // ── Helpers ────────────────────────────────────────────────────────────────
  const MESES = ["jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
  function fmtData(iso) { const d = new Date(iso); if (isNaN(d)) return ""; return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`; }
  function iniciais(nome) { return String(nome || "?").trim().split(/\s+/).slice(0,2).map(s=>s[0]).join("").toUpperCase(); }
  function hashStr(s){ let h=0; s=String(s); for(let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0; return h; }

  let toastT;
  function toast(msg, tipo) {
    const t = $("#toast");
    const ic = tipo === "err" ? "ph-warning-circle" : tipo === "ok" ? "ph-check-circle" : "ph-sparkle";
    t.className = "toast show " + (tipo || "");
    t.innerHTML = `<i class="ph ${ic}"></i><span>${esc(msg)}</span>`;
    clearTimeout(toastT); toastT = setTimeout(() => { t.className = "toast"; }, 3200);
  }

  function setBodyDeck(deckId) {
    document.body.classList.remove("deck-cigano","deck-tarot","deck-comum");
    document.body.classList.add("deck-" + deckId);
  }

  // ── Sheet / modal ────────────────────────────────────────────────────────────
  let sheetEl = null;
  function openSheet(html) {
    closeSheet();
    sheetEl = document.createElement("div");
    sheetEl.className = "overlay";
    sheetEl.innerHTML = `<div class="sheet"><div class="sheet-grip"></div>${html}</div>`;
    sheetEl.addEventListener("click", (e) => { if (e.target === sheetEl) closeSheet(); });
    document.body.appendChild(sheetEl);
    return sheetEl;
  }
  function closeSheet() { if (sheetEl) { sheetEl.remove(); sheetEl = null; } }

  // ═══════════════════════════════════════════════════════════════════════════
  //  AUTENTICAÇÃO
  // ═══════════════════════════════════════════════════════════════════════════
  function renderAuth(mode) {
    mode = mode || "login";
    setBodyDeck("cigano");
    app.innerHTML = `
      <div class="auth-wrap">
        <div class="auth-card">
          <div class="sigil">${sigilSVG()}</div>
          <h1 class="brand-title">Discípulas<br>de Hécate</h1>
          <p class="brand-sub">Guardiã das cartas e dos caminhos</p>
          <div class="panel panel--edge">
            <div class="auth-tabs">
              <div class="auth-tab ${mode==="login"?"active":""}" data-act="auth-tab:login">Entrar</div>
              <div class="auth-tab ${mode==="cadastro"?"active":""}" data-act="auth-tab:cadastro">Criar conta</div>
            </div>
            <form id="authForm">
              ${mode==="cadastro" ? `<div class="field"><label>Nome</label><input class="input" id="f_nome" placeholder="Como quer ser chamada" autocomplete="name"></div>` : ""}
              <div class="field"><label>E-mail</label><input class="input" id="f_email" type="email" placeholder="seu@email.com" autocomplete="email"></div>
              <div class="field"><label>Senha</label><input class="input" id="f_senha" type="password" placeholder="••••••" autocomplete="${mode==="cadastro"?"new-password":"current-password"}"></div>
              <button class="btn btn--gold btn--block" id="authBtn" type="submit">
                <i class="ph ph-moon-stars"></i>${mode==="cadastro"?"Iniciar jornada":"Entrar no templo"}
              </button>
            </form>
            <p class="auth-alt">${mode==="login"
              ? `Ainda não tem conta? <a data-act="auth-tab:cadastro">Criar agora</a>`
              : `Já é discípula? <a data-act="auth-tab:login">Entrar</a>`}</p>
          </div>
          ${api.mode()==="local" ? `<p class="center faint" style="margin-top:16px;font-size:.82rem"><i class="ph ph-info"></i> Modo local: seus dados ficam só neste navegador. Configure a planilha (README) para login e fórum reais.</p>` : ""}
        </div>
      </div>`;
    $("#authForm").addEventListener("submit", (e) => { e.preventDefault(); doAuth(mode); });
  }

  async function doAuth(mode) {
    const btn = $("#authBtn");
    const email = $("#f_email").value, senha = $("#f_senha").value, nome = mode==="cadastro" ? $("#f_nome").value : "";
    btn.disabled = true; btn.innerHTML = `<i class="ph ph-circle-notch"></i> Consultando os astros...`;
    try {
      if (mode === "cadastro") await api.cadastrar({ nome, email, senha });
      else await api.login({ email, senha });
      toast("Bem-vinda, " + (api.currentUser().nome.split(" ")[0]) + ".", "ok");
      showView("inicio");
    } catch (err) {
      toast(err.message || "Não foi possível continuar.", "err");
      btn.disabled = false; btn.innerHTML = `<i class="ph ph-moon-stars"></i>${mode==="cadastro"?"Iniciar jornada":"Entrar no templo"}`;
    }
  }

  function sigilSVG() {
    return `<svg viewBox="0 0 120 120" class="sigil-spin">
      <circle cx="60" cy="60" r="52" fill="none" stroke="#e3c37a" stroke-opacity=".4"/>
      <circle cx="60" cy="60" r="44" fill="none" stroke="#b48cff" stroke-opacity=".3"/>
      <path d="M60 16v88M60 60L22 38M60 60l38-22M60 60L22 82M60 60l38 22" stroke="#e3c37a" stroke-opacity=".5" fill="none"/>
      <circle cx="60" cy="60" r="10" fill="none" stroke="#e3c37a"/>
      <path d="M60 30l3 8 8 .5-6 5 2 8-7-4-7 4 2-8-6-5 8-.5z" fill="#e3c37a"/>
    </svg>`;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  SHELL
  // ═══════════════════════════════════════════════════════════════════════════
  const NAV = [
    { id:"inicio",   nome:"Início",   ic:"ph-house-line" },
    { id:"leituras", nome:"Leituras", ic:"ph-cards" },
    { id:"estudo",   nome:"Estudo",   ic:"ph-book-open" },
    { id:"grimorio", nome:"Grimório", ic:"ph-plant" },
    { id:"forum",    nome:"Fórum",    ic:"ph-users-three" },
  ];

  function shell(innerHTML, titulo, sub) {
    const u = api.currentUser();
    return `
      <div class="topbar">
        <div class="tb-left">
          <div class="tb-title">${esc(titulo||"Discípulas de Hécate")}${sub?`<small>${esc(sub)}</small>`:""}</div>
        </div>
        <div class="icon-btn" data-act="nav:perfil" title="Perfil"><span class="avatar" style="width:34px;height:34px;font-size:.85rem">${iniciais(u&&u.nome)}</span></div>
      </div>
      <div class="view" id="viewRoot">${innerHTML}</div>
      <nav class="bottom-nav">
        ${NAV.map(n => `<div class="nav-item ${state.view===n.id?"active":""}" data-act="nav:${n.id}"><i class="ph ${n.ic}"></i><span>${n.nome}</span></div>`).join("")}
      </nav>`;
  }

  async function showView(name) {
    if (!api.isLogged()) return renderAuth("login");
    state.view = name;
    closeSheet();
    try {
      if (name === "inicio") return void (app.innerHTML = shell(await viewInicio(), "Início")) || wire();
      if (name === "leituras") return void (app.innerHTML = shell(await viewLeituras(), "Leituras")) || wire();
      if (name === "estudo") return void (app.innerHTML = shell(viewEstudo(), "Estudo das Cartas")) || wire();
      if (name === "grimorio") return void (app.innerHTML = shell(viewGrimorio(), "Grimório")) || wire();
      if (name === "forum") return void (app.innerHTML = shell(await viewForum(), "Fórum das Discípulas")) || wire();
      if (name === "perfil") return void (app.innerHTML = shell(await viewPerfil(), "Meu Santuário")) || wire();
      if (name === "nova-leitura") return void (app.innerHTML = shell(renderReadingBuilder(), "Nova Leitura")) || wire();
    } catch (err) { toast(err.message || "Erro ao carregar.", "err"); }
  }
  function wire() { /* eventos são delegados globalmente */ }

  // ═══════════════════════════════════════════════════════════════════════════
  //  INÍCIO
  // ═══════════════════════════════════════════════════════════════════════════
  async function viewInicio() {
    const u = api.currentUser();
    const nome = u.nome.split(" ")[0];
    const hora = new Date().getHours();
    const saud = hora < 12 ? "Bom dia" : hora < 18 ? "Boa tarde" : "Boa noite";
    // Carta do dia (do baralho cigano, determinística por data)
    const deckDia = DECKS.cigano;
    const idx = hashStr(new Date().toDateString()) % deckDia.cartas.length;
    const cartaDia = deckDia.cartas[idx];
    let recentes = [];
    try { recentes = (await api.leiturasList()).slice(0, 3); } catch {}

    return `
      <div class="section-head"><div><div class="eyebrow">${saud}, ${esc(nome)}</div><h2>Que as cartas guiem seu dia</h2></div></div>

      <div class="grid grid--2" style="margin-bottom:6px">
        <div class="tile tile-glow deck-cigano" data-act="nav:nova-leitura"><i class="ph ph-cards-three tile-ic"></i><h3>Nova leitura</h3><p>Faça uma tiragem e receba o norte.</p></div>
        <div class="tile tile-glow deck-tarot" data-act="nav:estudo"><i class="ph ph-book-open tile-ic"></i><h3>Estudar cartas</h3><p>Significados, situações e notas.</p></div>
        <div class="tile tile-glow deck-comum" data-act="nav:grimorio"><i class="ph ph-plant tile-ic"></i><h3>Grimório</h3><p>Ervas, rituais, luar e cristais.</p></div>
        <div class="tile tile-glow deck-cigano" data-act="nav:forum"><i class="ph ph-users-three tile-ic"></i><h3>Fórum</h3><p>Troque ideias com as discípulas.</p></div>
      </div>

      <div class="rune-divider"><i class="ph ph-moon-stars"></i></div>

      <div class="section-head"><div class="eyebrow">Carta do dia</div></div>
      <div class="panel panel--edge deck-cigano" data-act="estudo-card:cigano:${cartaDia.id}" style="cursor:pointer">
        <div class="study-hero">
          <div class="sh-card">${HECATE.cardHTML(cartaDia, "cigano", { caption:false })}</div>
          <div class="sh-info">
            <div class="eyebrow">${esc(deckDia.nome)}</div>
            <h2>${esc(cartaDia.nome)}</h2>
            <div class="kw">${cartaDia.kw.slice(0,3).map(k=>`<span class="chip chip--plain">${esc(k)}</span>`).join("")}</div>
            <p class="muted" style="margin-top:10px;line-height:1.5">${esc(cartaDia.desc)}</p>
          </div>
        </div>
      </div>

      ${recentes.length ? `
        <div class="section-head" style="margin-top:22px"><div class="eyebrow">Suas leituras recentes</div><a data-act="nav:leituras" style="font-size:.85rem">ver todas</a></div>
        ${recentes.map(r => leituraRow(r)).join("")}` : ""}
    `;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  LEITURAS
  // ═══════════════════════════════════════════════════════════════════════════
  function leituraRow(r) {
    const deck = DECKS[r.deckId] || DECKS.cigano;
    return `<div class="list-row deck-${r.deckId}" data-act="leitura-ver:${r.id}">
      <i class="ph ${deck.icone||'ph-cards'} lr-ic"></i>
      <div class="lr-body"><h4>${esc(r.nome||"Leitura")}</h4><p>${esc(r.pergunta||deck.nome)}</p></div>
      <div class="lr-meta">${fmtData(r.criadoEm)}<br><span class="faint">${(r.cartas||[]).length} cartas</span></div>
    </div>`;
  }

  async function viewLeituras() {
    let leituras = [];
    try { leituras = await api.leiturasList(); } catch (e) { /* */ }
    return `
      <div class="section-head"><div><div class="eyebrow">Suas tiragens</div><h2>Leituras</h2></div>
        <button class="btn btn--gold btn--sm" data-act="nav:nova-leitura"><i class="ph ph-plus"></i> Nova</button></div>
      ${leituras.length ? leituras.map(leituraRow).join("") :
        `<div class="empty"><i class="ph ph-cards-three"></i><p>Nenhuma leitura ainda.<br>Crie a sua primeira tiragem.</p><button class="btn btn--gold" data-act="nav:nova-leitura" style="margin-top:16px"><i class="ph ph-sparkle"></i> Criar leitura</button></div>`}
    `;
  }

  async function viewReadingDetail(id) {
    let leituras = [];
    try { leituras = await api.leiturasList(); } catch {}
    const r = leituras.find(x => x.id === id);
    if (!r) { toast("Leitura não encontrada.", "err"); return showView("leituras"); }
    const deck = DECKS[r.deckId] || DECKS.cigano;
    const cartas = (r.cartas||[]).map(c => ({ card: HECATE.cartaPorId(r.deckId, c.id), reversed: c.reversed }));
    const res = HECATE.interpretar({ deckId:r.deckId, pergunta:r.pergunta, tema:r.tema, spreadId:r.spreadId, cartas });
    app.innerHTML = shell(`
      <div class="section-head deck-${r.deckId}"><div><div class="eyebrow">${esc(deck.nome)} · ${fmtData(r.criadoEm)}</div><h2>${esc(r.nome)}</h2></div>
        <button class="icon-btn" data-act="leitura-del:${r.id}" title="Excluir"><i class="ph ph-trash"></i></button></div>
      ${r.pergunta ? `<p class="muted" style="font-style:italic;margin:0 2px 14px">“${esc(r.pergunta)}”</p>` : ""}
      <div class="reading-slots deck-${r.deckId}">
        ${cartas.map((c,i)=>`<div class="slot"><div class="slot-pos">${esc(res.leituras[i]?res.leituras[i].pos:'')}</div>${c.card?HECATE.cardHTML(c.card,r.deckId,{reversed:c.reversed}):''}</div>`).join("")}
      </div>
      ${oracleHTML(res)}
      <button class="btn btn--ghost btn--block" data-act="nav:leituras" style="margin-top:16px"><i class="ph ph-arrow-left"></i> Voltar</button>
    `, "Leitura", r.nome);
    setBodyDeck(r.deckId);
  }

  // ── Construtor de leitura ──────────────────────────────────────────────────
  function newRB() { return { deckId:"cigano", nome:"", pergunta:"", tema:"", spreadId:"caminho", cartas:[], resultado:null }; }

  function renderReadingBuilder() {
    if (!state.rb) state.rb = newRB();
    const rb = state.rb;
    setBodyDeck(rb.deckId);
    const spread = HECATE.spreadById(rb.spreadId);
    const n = spread.n || Math.max(rb.cartas.length, 3);

    // garantir tamanho do array de slots
    if (spread.n && rb.cartas.length !== spread.n) {
      rb.cartas = rb.cartas.slice(0, spread.n);
      while (rb.cartas.length < spread.n) rb.cartas.push(null);
    }
    if (!spread.n && rb.cartas.length === 0) rb.cartas = [null, null, null];

    const slots = rb.cartas.map((c, i) => {
      const pos = spread.posicoes[i] || `Carta ${i+1}`;
      const inner = c ? HECATE.cardHTML(c.card, rb.deckId, { reversed:c.reversed, caption:false, attrs:`data-act="rb-slot:${i}"` })
        : `<div class="slot-empty" data-act="rb-pick:${i}"><i class="ph ph-plus"></i></div>`;
      return `<div class="slot"><div class="slot-pos">${esc(pos)}</div>${inner}</div>`;
    }).join("");

    return `
      <div class="section-head deck-${rb.deckId}"><div><div class="eyebrow">Passo a passo</div><h2>Nova leitura</h2></div></div>

      <label class="eyebrow" style="display:block;margin:4px 2px">1 · Baralho</label>
      <div class="deck-switch deck-${rb.deckId}" style="margin-bottom:16px">
        ${DECK_ORDER.map(d => `<button class="${rb.deckId===d?"active":""}" data-act="rb-deck:${d}"><i class="ph ${DECKS[d].icone}"></i>${DECKS[d].curto}</button>`).join("")}
      </div>

      <div class="field"><label>2 · Nome da leitura</label><input class="input" id="rb_nome" placeholder="Ex.: Cliente Maria · amor" value="${esc(rb.nome)}"></div>
      <div class="field"><label>3 · Pergunta / intenção</label><textarea class="input" id="rb_pergunta" placeholder="O que ela deseja saber?">${esc(rb.pergunta)}</textarea></div>

      <label class="eyebrow" style="display:block;margin:4px 2px">4 · Tiragem</label>
      <div class="grid grid--2" style="margin-bottom:8px">
        ${HECATE.SPREADS.map(s => `<div class="tile ${rb.spreadId===s.id?"deck-"+rb.deckId:""}" data-act="rb-spread:${s.id}" style="${rb.spreadId===s.id?'border-color:var(--deck)':''}">
          <i class="ph ${s.icone} tile-ic"></i><h3 style="font-size:.98rem">${esc(s.nome)}</h3><p style="font-size:.82rem">${esc(s.desc)}</p></div>`).join("")}
      </div>
      ${!spread.n ? `<div class="center" style="margin:6px 0 14px"><button class="btn btn--sm btn--ghost" data-act="rb-addslot"><i class="ph ph-plus"></i> carta</button> <button class="btn btn--sm btn--ghost" data-act="rb-delslot"><i class="ph ph-minus"></i> carta</button></div>` : ""}

      <label class="eyebrow" style="display:block;margin:10px 2px 8px">5 · Cartas que saíram</label>
      <div class="reading-slots">${slots}</div>

      <button class="btn btn--gold btn--block" data-act="rb-revelar" style="margin-top:12px"><i class="ph ph-sparkle"></i> Revelar o norte</button>
      <div id="rb_result"></div>
    `;
  }

  function syncRBInputs() {
    if (!state.rb) return;
    const nm = $("#rb_nome"), pg = $("#rb_pergunta");
    if (nm) state.rb.nome = nm.value;
    if (pg) state.rb.pergunta = pg.value;
  }

  function openCardPicker(slotIndex) {
    const rb = state.rb;
    const deck = DECKS[rb.deckId];
    const usados = new Set(rb.cartas.filter(Boolean).map(c => c.card.id));
    const grid = deck.cartas.map(c => {
      const dis = usados.has(c.id);
      const num = rb.deckId==="cigano" ? c.n : (rb.deckId==="comum" ? c.rank : (c.arcano==="maior"?c.n:""));
      return `<div class="pick ${dis?'':''}" data-act="${dis?'':'rb-choose:'+slotIndex+':'+c.id}" style="${dis?'opacity:.28;pointer-events:none':''}">
        <span class="pick-num">${num!==""&&num!=null?esc(String(num)):""}</span>
        ${HECATE.renderCard(c, rb.deckId, { mini:true })}
      </div>`;
    }).join("");
    openSheet(`
      <div class="sheet-head"><h3><i class="ph ${deck.icone}"></i> ${esc(deck.nome)}</h3><div class="icon-btn" data-act="sheet-close"><i class="ph ph-x"></i></div></div>
      <p class="faint" style="margin:-6px 2px 12px;font-size:.85rem">Toque na carta que saiu para a posição.</p>
      <div class="card-picker-grid deck-${rb.deckId}">${grid}</div>
    `);
  }

  function slotActionSheet(i) {
    const rb = state.rb; const c = rb.cartas[i]; if (!c) return;
    const podeInverter = rb.deckId !== "cigano";
    openSheet(`
      <div class="sheet-head"><h3>${esc(c.card.nome)}</h3><div class="icon-btn" data-act="sheet-close"><i class="ph ph-x"></i></div></div>
      <div style="max-width:150px;margin:0 auto 16px">${HECATE.cardHTML(c.card, rb.deckId, { reversed:c.reversed, caption:false })}</div>
      ${podeInverter ? `<button class="btn btn--block" data-act="rb-inverter:${i}" style="margin-bottom:10px"><i class="ph ph-arrows-clockwise"></i> ${c.reversed?"Desinverter":"Inverter"} carta</button>` : ""}
      <button class="btn btn--block" data-act="rb-trocar:${i}" style="margin-bottom:10px"><i class="ph ph-swap"></i> Trocar carta</button>
      <button class="btn btn--ghost btn--block" data-act="rb-remover:${i}"><i class="ph ph-trash"></i> Remover</button>
    `);
  }

  function revelarLeitura() {
    syncRBInputs();
    const rb = state.rb;
    const escolhidas = rb.cartas.filter(Boolean);
    if (escolhidas.length === 0) return toast("Escolha ao menos uma carta.", "err");
    const cartas = escolhidas.map(c => ({ card: c.card, reversed: c.reversed }));
    const tema = rb.tema || HECATE.classificarPergunta(rb.pergunta);
    const res = HECATE.interpretar({ deckId: rb.deckId, pergunta: rb.pergunta, tema, spreadId: rb.spreadId, cartas });
    rb.resultado = res;
    const box = $("#rb_result");
    box.innerHTML = oracleHTML(res) +
      `<button class="btn btn--gold btn--block" data-act="rb-salvar" style="margin-top:14px"><i class="ph ph-bookmark-simple"></i> Salvar leitura</button>`;
    box.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function salvarLeitura() {
    const rb = state.rb;
    syncRBInputs();
    if (!rb.resultado) return toast("Revele a leitura antes de salvar.", "err");
    const nome = rb.nome.trim() || (HECATE.temaLabel(rb.resultado.tema)) || "Leitura";
    try {
      await api.leituraCriar({
        nome, deckId: rb.deckId, pergunta: rb.pergunta, tema: rb.resultado.tema, spreadId: rb.spreadId,
        cartas: rb.cartas.filter(Boolean).map(c => ({ id: c.card.id, reversed: !!c.reversed })),
        sintese: rb.resultado.synthesis,
      });
      toast("Leitura guardada no seu santuário.", "ok");
      state.rb = null;
      showView("leituras");
    } catch (err) { toast(err.message || "Não foi possível salvar.", "err"); }
  }

  function oracleHTML(res) {
    return `
      <div class="oracle">
        <div class="chip" style="margin-bottom:12px"><i class="ph ${res.temaIcone}"></i> ${esc(res.temaLabel)}</div>
        <span class="chip chip--plain" style="margin-left:6px"><i class="ph ph-scales"></i> ${esc(res.toneLabel)}</span>
        <h3 style="margin-top:14px"><i class="ph ph-eye"></i> O Norte</h3>
        <p class="synth">${esc(res.synthesis)}</p>

        <div class="oracle-block">
          <h4><i class="ph ph-cards"></i> Carta a carta</h4>
          ${res.leituras.map(l => `<div class="card-say"><b>${esc(l.pos)} — ${esc(l.card.nome)}${l.reversed?" (invertida)":""}.</b> ${esc(l.texto)}</div>`).join("")}
        </div>

        ${res.combos.length ? `<div class="oracle-block"><h4><i class="ph ph-link"></i> Combinações reveladas</h4>
          ${res.combos.map(c=>`<div class="combo-hit"><b>◈</b> ${esc(c.texto)}</div>`).join("")}</div>` : ""}

        <div class="oracle-block"><h4><i class="ph ph-hand-heart"></i> Conselho de Hécate</h4><p>${esc(res.advice)}</p></div>
      </div>`;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  ESTUDO
  // ═══════════════════════════════════════════════════════════════════════════
  function viewEstudo() {
    const deckId = state.deckEstudo;
    setBodyDeck(deckId);
    const deck = DECKS[deckId];
    return `
      <div class="section-head"><div><div class="eyebrow">Biblioteca oculta</div><h2>Estudo das Cartas</h2></div></div>
      <div class="deck-switch deck-${deckId}" style="margin-bottom:14px">
        ${DECK_ORDER.map(d => `<button class="${deckId===d?"active":""}" data-act="estudo-deck:${d}"><i class="ph ${DECKS[d].icone}"></i>${DECKS[d].curto}</button>`).join("")}
      </div>
      <p class="muted" style="margin:0 2px 14px;line-height:1.5">${esc(deck.intro)}</p>
      <div class="grid grid--auto deck-${deckId}">
        ${deck.cartas.map(c => `<div class="card-shell" data-act="estudo-card:${deckId}:${c.id}"><div class="tarot-card">${HECATE.renderCard(c, deckId, { mini:true })}</div><div class="card-caption">${esc(c.nome)}</div></div>`).join("")}
      </div>`;
  }

  async function openCardDetail(deckId, cardId) {
    const card = HECATE.cartaPorId(deckId, cardId);
    if (!card) return;
    currentCardCtx = { deckId, cardId };
    setBodyDeck(deckId);
    let notas = [];
    try { notas = await api.notasList(deckId, cardId); } catch {}
    openSheet(cardDetailHTML(deckId, card, notas));
  }

  function cardDetailHTML(deckId, card, notas) {
    const deck = DECKS[deckId];
    let temasHTML = "";
    if (card.temas) {
      const labels = { amor:["Amor","ph-heart"], trabalho:["Trabalho","ph-briefcase"], dinheiro:["Dinheiro","ph-coins"], saude:["Saúde","ph-heartbeat"], espiritual:["Espiritual","ph-hands-praying"] };
      temasHTML = Object.entries(card.temas).map(([k,v]) => labels[k]
        ? `<div class="meaning-block"><h4><i class="ph ${labels[k][1]}"></i> ${labels[k][0]}</h4><p>${esc(v)}</p></div>` : "").join("");
    } else if (card.direito) {
      temasHTML = `<div class="meaning-block"><h4><i class="ph ph-arrow-up"></i> Ao direito</h4><p>${esc(card.direito)}</p></div>
        <div class="meaning-block"><h4><i class="ph ph-arrow-down"></i> Invertida</h4><p>${esc(card.invertido||"")}</p></div>`;
    } else if (card.sig) {
      temasHTML = `<div class="meaning-block"><h4><i class="ph ph-eye"></i> Significado</h4><p>${esc(card.sig)}</p></div>`;
    }
    return `
      <div class="sheet-head deck-${deckId}"><h3>${esc(card.nome)}</h3><div class="icon-btn" data-act="sheet-close"><i class="ph ph-x"></i></div></div>
      <div class="study-hero deck-${deckId}">
        <div class="sh-card">${HECATE.cardHTML(card, deckId, { caption:false })}</div>
        <div class="sh-info">
          <div class="eyebrow">${esc(deck.nome)}${card.n!=null?` · Nº ${card.n}`:""}</div>
          ${card.naipe?`<p class="faint" style="font-size:.82rem">Carta de baralho: ${esc(card.naipe)}</p>`:""}
          <p class="muted" style="margin-top:8px;line-height:1.5">${esc(card.desc)}</p>
          <div class="kw">${(card.kw||[]).map(k=>`<span class="chip chip--plain">${esc(k)}</span>`).join("")}</div>
        </div>
      </div>
      ${temasHTML}
      ${card.conselho?`<div class="meaning-block"><h4><i class="ph ph-hand-heart"></i> Conselho</h4><p>${esc(card.conselho)}</p></div>`:""}
      ${card.tempo?`<div class="meaning-block"><h4><i class="ph ph-hourglass"></i> Tempo</h4><p>${esc(card.tempo)}</p></div>`:""}
      ${card.curiosidade?`<div class="meaning-block"><h4><i class="ph ph-sparkle"></i> Curiosidade</h4><p>${esc(card.curiosidade)}</p></div>`:""}

      <div class="rune-divider"><i class="ph ph-feather"></i></div>
      <div class="meaning-block"><h4><i class="ph ph-note-pencil"></i> Minhas notas de estudo</h4>
        <div id="notas_lista">${notas.length?notas.map(notaHTML).join(""):`<p class="faint" style="font-size:.88rem">Nenhuma nota ainda. Registre suas percepções sobre esta carta.</p>`}</div>
        <div class="field" style="margin-top:10px"><textarea class="input" id="nota_txt" placeholder="Escreva uma observação, insight ou experiência com esta carta..."></textarea></div>
        <button class="btn btn--gold btn--block" data-act="nota-add:${deckId}:${card.id}"><i class="ph ph-plus"></i> Salvar nota</button>
      </div>`;
  }
  function notaHTML(n) { return `<div class="note-item">${esc(n.texto)}<div class="n-meta">${fmtData(n.criadoEm)} <a data-act="nota-del:${n.id}" style="margin-left:8px;color:var(--text-faint)"><i class="ph ph-trash"></i></a></div></div>`; }

  async function addNota(deckId, cardId) {
    const txt = $("#nota_txt").value.trim();
    if (!txt) return toast("Escreva algo para salvar.", "err");
    try {
      await api.notaCriar({ deckId, cardId, texto: txt });
      const notas = await api.notasList(deckId, cardId);
      $("#notas_lista").innerHTML = notas.map(notaHTML).join("");
      $("#nota_txt").value = "";
      toast("Nota registrada.", "ok");
    } catch (err) { toast(err.message, "err"); }
  }
  async function delNota(deckId, cardId, id) {
    try { await api.notaDeletar(id); const notas = await api.notasList(deckId, cardId);
      $("#notas_lista").innerHTML = notas.length?notas.map(notaHTML).join(""):`<p class="faint" style="font-size:.88rem">Nenhuma nota ainda.</p>`;
    } catch (err) { toast(err.message, "err"); }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  GRIMÓRIO
  // ═══════════════════════════════════════════════════════════════════════════
  function viewGrimorio() {
    setBodyDeck("comum");
    const g = HECATE_GRIMOIRE;
    return `
      <div class="section-head"><div><div class="eyebrow">Saberes da bruxa</div><h2>Grimório</h2></div></div>
      <div class="grid grid--2">
        ${g.secoes.map(s => `<div class="tile tile-glow" data-act="grim-sec:${s.id}"><i class="ph ${s.icone} tile-ic"></i><h3>${esc(s.nome)}</h3><p>${esc(s.intro)}</p></div>`).join("")}
      </div>
      <p class="faint center" style="margin-top:18px;font-size:.8rem;line-height:1.5"><i class="ph ph-info"></i> ${esc(g.aviso)}</p>`;
  }

  function openGrimSec(secId) {
    const sec = HECATE_GRIMOIRE.secoes.find(s => s.id === secId); if (!sec) return;
    openSheet(`
      <div class="sheet-head"><h3><i class="ph ${sec.icone}"></i> ${esc(sec.nome)}</h3><div class="icon-btn" data-act="sheet-close"><i class="ph ph-x"></i></div></div>
      <p class="faint" style="margin:-6px 2px 14px;font-size:.88rem">${esc(sec.intro)}</p>
      ${sec.itens.map((it,i)=>`<div class="list-row" data-act="grim-item:${secId}:${i}">
        <i class="ph ${symToPhosphor(it.sym)} lr-ic"></i>
        <div class="lr-body"><h4>${esc(it.nome)}</h4><p>${esc(it.propriedades||it.objetivo||it.fase||"")}</p></div>
        <i class="ph ph-caret-right faint"></i></div>`).join("")}
    `);
  }

  function openGrimItem(secId, i) {
    const sec = HECATE_GRIMOIRE.secoes.find(s => s.id === secId); if (!sec) return;
    const it = sec.itens[i]; if (!it) return;
    const linhas = [];
    const push = (ic, lbl, val) => { if (val) linhas.push(`<div class="meaning-block"><h4><i class="ph ${ic}"></i> ${lbl}</h4><p>${esc(val)}</p></div>`); };
    push("ph-sparkle","Propriedades", it.propriedades);
    push("ph-target","Objetivo", it.objetivo);
    push("ph-moon","Fase", it.fase);
    push("ph-drop","Banho", it.banho);
    push("ph-coffee","Chá", it.cha);
    push("ph-flame","Como fazer", it.passos);
    push("ph-list-bullets","Usos", it.usos);
    push("ph-package","Materiais", it.materiais);
    push("ph-clock","Melhor momento", it.momento);
    if (it.planeta||it.elemento||it.chakra) push("ph-planet","Correspondências", [it.planeta&&("Planeta: "+it.planeta), it.elemento&&("Elemento: "+it.elemento), it.chakra&&("Chakra: "+it.chakra)].filter(Boolean).join(" · "));
    push("ph-warning","Atenção", it.aviso);
    openSheet(`
      <div class="sheet-head"><h3><i class="ph ${symToPhosphor(it.sym)}"></i> ${esc(it.nome)}</h3><div class="icon-btn" data-act="grim-sec:${secId}"><i class="ph ph-arrow-left"></i></div></div>
      ${linhas.join("")}
    `);
  }
  function symToPhosphor(sym) {
    const map = { leaf:"ph-leaf", flower:"ph-flower", drop:"ph-drop", flame:"ph-flame", house:"ph-house", moon:"ph-moon", scythe:"ph-scissors", heart:"ph-heart", sun:"ph-sun", book:"ph-book", diamond:"ph-diamond" };
    return map[sym] || "ph-sparkle";
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  FÓRUM
  // ═══════════════════════════════════════════════════════════════════════════
  const CATEGORIAS = ["Baralho Cigano","Tarot","Baralho Comum","Ervas & Rituais","Experiências","Dúvidas"];
  async function viewForum() {
    let posts = [];
    try { posts = await api.forumPosts(); } catch (e) { /* */ }
    const u = api.currentUser();
    return `
      <div class="section-head"><div><div class="eyebrow">Círculo das discípulas</div><h2>Fórum</h2></div>
        <button class="btn btn--gold btn--sm" data-act="forum-novo"><i class="ph ph-plus"></i> Tópico</button></div>
      ${posts.length ? posts.map(p => postHTML(p, u)).join("") :
        `<div class="empty"><i class="ph ph-chats-circle"></i><p>O círculo está em silêncio.<br>Abra o primeiro tópico.</p></div>`}
    `;
  }
  function postHTML(p, u) {
    const liked = (p.likedBy||[]).includes(u.id);
    return `<div class="post">
      <div class="p-head"><span class="avatar">${iniciais(p.autor)}</span><div><b>${esc(p.autor)}</b><div class="faint" style="font-size:.75rem">${fmtData(p.criadoEm)}${p.categoria?` · ${esc(p.categoria)}`:""}</div></div></div>
      ${p.titulo?`<div class="p-title">${esc(p.titulo)}</div>`:""}
      <div class="p-body">${esc(p.texto)}</div>
      <div class="p-foot">
        <span data-act="forum-like:${p.id}" style="${liked?'color:var(--rose)':''}"><i class="ph ${liked?'ph-heart-straight-fill':'ph-heart-straight'}"></i> ${p.curtidas||0}</span>
        <span data-act="forum-coment:${p.id}"><i class="ph ph-chat-circle"></i> ${(p.comentarios||[]).length}</span>
      </div>
      ${(p.comentarios||[]).length?`<div style="margin-top:8px">${p.comentarios.map(comentHTML).join("")}</div>`:""}
      <div class="comment" style="border-top:1px solid var(--line)">
        <span class="avatar">${iniciais(u.nome)}</span>
        <div class="c-body" style="display:flex;gap:8px">
          <input class="input" id="c_${p.id}" placeholder="Comentar..." style="padding:8px 12px">
          <button class="icon-btn" data-act="forum-enviar:${p.id}"><i class="ph ph-paper-plane-tilt"></i></button>
        </div>
      </div>
    </div>`;
  }
  function comentHTML(c) {
    return `<div class="comment"><span class="avatar">${iniciais(c.autor)}</span><div class="c-body"><b>${esc(c.autor)}</b><p>${esc(c.texto)}</p></div></div>`;
  }

  function forumNovo() {
    openSheet(`
      <div class="sheet-head"><h3><i class="ph ph-feather"></i> Novo tópico</h3><div class="icon-btn" data-act="sheet-close"><i class="ph ph-x"></i></div></div>
      <div class="field"><label>Título</label><input class="input" id="np_titulo" placeholder="Sobre o que deseja falar?"></div>
      <div class="field"><label>Categoria</label><select class="input" id="np_cat">${CATEGORIAS.map(c=>`<option>${c}</option>`).join("")}</select></div>
      <div class="field"><label>Mensagem</label><textarea class="input" id="np_texto" placeholder="Compartilhe sua dúvida, dica ou experiência..." style="min-height:120px"></textarea></div>
      <button class="btn btn--gold btn--block" data-act="forum-publicar"><i class="ph ph-paper-plane-tilt"></i> Publicar</button>
    `);
  }
  async function forumPublicar() {
    const titulo = $("#np_titulo").value.trim(), categoria = $("#np_cat").value, texto = $("#np_texto").value.trim();
    if (!texto) return toast("Escreva a mensagem.", "err");
    try { await api.forumCriarPost({ titulo, categoria, texto }); closeSheet(); toast("Tópico publicado.", "ok"); showView("forum"); }
    catch (err) { toast(err.message, "err"); }
  }
  async function forumEnviar(postId) {
    const inp = $("#c_" + postId); const texto = inp.value.trim();
    if (!texto) return;
    try { await api.forumComentar({ postId, texto }); showView("forum"); }
    catch (err) { toast(err.message, "err"); }
  }
  async function forumLike(postId) {
    try { await api.forumCurtir(postId); showView("forum"); } catch (err) { toast(err.message, "err"); }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  PERFIL
  // ═══════════════════════════════════════════════════════════════════════════
  async function viewPerfil() {
    const u = api.currentUser();
    let stats = { leituras:0, notas:0 };
    try { const p = await api.perfil(); if (p && p.stats) stats = p.stats; } catch {}
    return `
      <div class="center" style="padding:14px 0">
        <span class="avatar" style="width:88px;height:88px;font-size:2rem;margin:0 auto">${iniciais(u.nome)}</span>
        <h2 style="margin-top:12px">${esc(u.nome)}</h2>
        <p class="faint">${esc(u.email)}</p>
      </div>
      <div class="grid grid--2" style="margin:10px 0">
        <div class="panel center"><div class="brand-title" style="font-size:2rem">${stats.leituras}</div><div class="eyebrow">Leituras</div></div>
        <div class="panel center"><div class="brand-title" style="font-size:2rem">${stats.notas}</div><div class="eyebrow">Notas de estudo</div></div>
      </div>
      <div class="panel" style="margin-bottom:12px">
        <div class="meaning-block" style="margin:0"><h4><i class="ph ph-database"></i> Armazenamento</h4>
        <p>${api.mode()==="local"
          ? "Modo local — seus dados ficam salvos apenas neste navegador/dispositivo. Configure a planilha (README) para sincronizar e ativar o fórum entre todas as discípulas."
          : "Conectado à planilha — seus dados e o fórum são compartilhados com as demais discípulas."}</p></div>
      </div>
      <button class="btn btn--ghost btn--block" data-act="logout"><i class="ph ph-sign-out"></i> Sair</button>
      <p class="faint center" style="margin-top:18px;font-size:.75rem">Discípulas de Hécate · v${(HECATE_CONFIG&&HECATE_CONFIG.VERSAO)||"1.0"}</p>
    `;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  DISPATCHER (eventos delegados)
  // ═══════════════════════════════════════════════════════════════════════════
  document.addEventListener("click", (e) => {
    const target = e.target.closest("[data-act]");
    if (!target) return;
    const act = target.getAttribute("data-act");
    const [verb, ...rest] = act.split(":");
    const arg = rest.join(":");

    switch (verb) {
      case "auth-tab": return renderAuth(arg);
      case "nav":
        if (arg === "nova-leitura") { state.rb = state.rb || newRB(); }
        return showView(arg);
      case "sheet-close": return closeSheet();
      case "logout": api.logout(); toast("Até logo."); return renderAuth("login");

      // Leituras
      case "leitura-ver": return viewReadingDetail(arg);
      case "leitura-del": return delLeitura(arg);

      // Reading builder
      case "rb-deck": state.rb.deckId = arg; state.rb.cartas = state.rb.cartas.map(()=>null); reRenderBuilder(); return;
      case "rb-spread": syncRBInputs(); state.rb.spreadId = arg; reRenderBuilder(); return;
      case "rb-addslot": syncRBInputs(); state.rb.cartas.push(null); reRenderBuilder(); return;
      case "rb-delslot": syncRBInputs(); if(state.rb.cartas.length>1) state.rb.cartas.pop(); reRenderBuilder(); return;
      case "rb-pick": syncRBInputs(); return openCardPicker(parseInt(arg,10));
      case "rb-slot": return slotActionSheet(parseInt(arg,10));
      case "rb-choose": { const [si,cid]=arg.split(":"); const card=HECATE.cartaPorId(state.rb.deckId,cid); state.rb.cartas[parseInt(si,10)]={card,reversed:false}; closeSheet(); reRenderBuilder(); return; }
      case "rb-inverter": { const i=parseInt(arg,10); state.rb.cartas[i].reversed=!state.rb.cartas[i].reversed; closeSheet(); reRenderBuilder(); return; }
      case "rb-trocar": closeSheet(); return openCardPicker(parseInt(arg,10));
      case "rb-remover": { const i=parseInt(arg,10); if(HECATE.spreadById(state.rb.spreadId).n) state.rb.cartas[i]=null; else state.rb.cartas.splice(i,1); closeSheet(); reRenderBuilder(); return; }
      case "rb-revelar": return revelarLeitura();
      case "rb-salvar": return salvarLeitura();

      // Estudo
      case "estudo-deck": state.deckEstudo = arg; return showView("estudo");
      case "estudo-card": { const [d,cid]=arg.split(":"); return openCardDetail(d,cid); }
      case "nota-add": { const [d,cid]=arg.split(":"); return addNota(d,cid); }
      case "nota-del": return void (currentCardCtx && delNota(currentCardCtx.deckId, currentCardCtx.cardId, arg));

      // Grimório
      case "grim-sec": return openGrimSec(arg);
      case "grim-item": { const [s,i]=arg.split(":"); return openGrimItem(s, parseInt(i,10)); }

      // Fórum
      case "forum-novo": return forumNovo();
      case "forum-publicar": return forumPublicar();
      case "forum-enviar": return forumEnviar(arg);
      case "forum-coment": { const inp=$("#c_"+arg); if(inp) inp.focus(); return; }
      case "forum-like": return forumLike(arg);
    }
  });

  function reRenderBuilder() {
    const root = $("#viewRoot");
    if (root) root.innerHTML = renderReadingBuilder();
  }

  async function delLeitura(id) {
    try { await api.leituraDeletar(id); toast("Leitura removida.", "ok"); showView("leituras"); }
    catch (err) { toast(err.message, "err"); }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  //  INIT
  // ═══════════════════════════════════════════════════════════════════════════
  function init() {
    if (api.isLogged()) showView("inicio");
    else renderAuth("login");
  }
  init();
})();
