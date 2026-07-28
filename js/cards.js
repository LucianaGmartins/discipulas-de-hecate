// ═══════════════════════════════════════════════════════════════════════════════
// CARTAS — biblioteca de glifos (SVG) + renderizador de cartas
// Design próprio, elegante e místico. Para trocar por um deck real depois,
// veja HECATE.cardImage() no final do arquivo.
// ═══════════════════════════════════════════════════════════════════════════════
window.HECATE = window.HECATE || {};

(function () {
  // Estilo padrão dos glifos: line-art. Formas cheias marcam fill explicitamente.
  const S = 'fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"';
  const F = 'fill="currentColor" stroke="none"';

  const GLYPHS = {
    // ── Celestes / natureza ──
    star:  `<path ${F} d="M50 10l10 27 29 1-23 18 8 28-24-16-24 16 8-28-23-18 29-1z"/>`,
    sun:   `<circle cx="50" cy="50" r="18" ${S}/><g ${S}><path d="M50 12v10M50 78v10M12 50h10M78 50h10M23 23l7 7M70 70l7 7M77 23l-7 7M30 70l-7 7"/></g>`,
    moon:  `<path ${S} d="M62 22a30 30 0 1 0 0 56 24 24 0 0 1 0-56z"/>`,
    moonstars: `<path ${S} d="M60 24a28 28 0 1 0 0 52 22 22 0 0 1 0-52z"/><path ${F} d="M78 20l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z"/>`,
    tree:  `<path ${S} d="M50 84V56"/><path ${S} d="M50 56a22 22 0 1 1 0-1z"/><path ${S} d="M50 60l-10-9M50 66l10-9"/>`,
    leaf:  `<path ${S} d="M28 74C20 40 46 22 76 24c2 30-16 54-48 50z"/><path ${S} d="M40 62L70 34"/>`,
    flower:`<circle cx="50" cy="50" r="9" ${S}/><g ${S}><circle cx="50" cy="28" r="9"/><circle cx="50" cy="72" r="9"/><circle cx="28" cy="50" r="9"/><circle cx="72" cy="50" r="9"/></g>`,
    lily:  `<path ${S} d="M50 82V44"/><path ${S} d="M50 44C40 22 24 26 30 40 34 50 50 44 50 44zM50 44c10-22 26-18 20-4-4 10-20 4-20 4zM50 44c0-16 0-24 0-24"/>`,
    clover:`<path ${S} d="M50 82V52"/><g ${S}><circle cx="50" cy="34" r="12"/><circle cx="34" cy="50" r="12"/><circle cx="66" cy="50" r="12"/></g>`,
    mountain:`<path ${S} d="M12 78L38 34l16 24 10-16 24 36z"/><path ${F} d="M38 34l7 12H31z"/>`,
    clouds:`<path ${S} d="M28 66h40a14 14 0 0 0 0-28 18 18 0 0 0-34-4 12 12 0 0 0-6 32z"/>`,
    // ── Objetos ──
    house: `<path ${S} d="M22 52l28-24 28 24"/><path ${S} d="M30 50v30h40V50"/><path ${S} d="M44 80V62h12v18"/>`,
    tower: `<path ${S} d="M34 84V32h32v52"/><path ${S} d="M34 32V24h6v6h6v-6h6v6h6v-6h6v8"/><path ${S} d="M46 84V66a4 4 0 0 1 8 0v18"/>`,
    ship:  `<path ${S} d="M18 66h64l-8 14H26z"/><path ${S} d="M50 62V16"/><path ${S} d="M50 22l22 30H50zM50 22L30 52h20"/>`,
    anchor:`<circle cx="50" cy="22" r="7" ${S}/><path ${S} d="M50 29v49"/><path ${S} d="M34 44h32"/><path ${S} d="M24 56a26 26 0 0 0 52 0"/><path ${S} d="M24 56l-6 4m6-4l7 3M76 56l6 4m-6-4l-7 3"/>`,
    key:   `<circle cx="38" cy="38" r="14" ${S}/><path ${S} d="M48 48l30 30"/><path ${S} d="M66 66l8-8M74 74l6-6"/>`,
    book:  `<path ${S} d="M50 28C40 22 24 22 18 26v44c6-4 22-4 32 2 10-6 26-6 32-2V26c-6-4-22-4-32 2z"/><path ${S} d="M50 30v44"/>`,
    letter:`<rect x="20" y="30" width="60" height="40" rx="4" ${S}/><path ${S} d="M22 34l28 22 28-22"/>`,
    ring:  `<path ${F} d="M50 18l7 10h-14z"/><circle cx="50" cy="56" r="22" ${S}/>`,
    cross: `<path ${S} d="M50 18v64M30 40h40"/>`,
    scythe:`<path ${S} d="M40 84V24"/><path ${S} d="M40 26c22-4 40 8 40 8"/><path ${S} d="M40 26c14 0 26 6 34 12"/>`,
    whip:  `<path ${S} d="M30 80l14-40"/><path ${S} d="M44 40c8-14 22-8 14 2s-20 2-14-2z"/><path ${S} d="M30 80c-6 2-10 0-12-2"/>`,
    chalice:`<path ${S} d="M32 26h36c0 18-8 28-18 30-10-2-18-12-18-30z"/><path ${S} d="M50 56v18M38 80h24"/>`,
    wand:  `<path ${S} d="M30 78L66 30"/><path ${F} d="M70 18l4 10 10 2-8 7 2 10-8-6-9 5 3-11-7-7 10-1z"/>`,
    lantern:`<path ${S} d="M42 20h16M50 20v6"/><rect x="34" y="26" width="32" height="42" rx="4" ${S}/><path ${S} d="M34 40h32M50 68v10M40 80h20"/><path ${F} d="M50 40l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" opacity=".9"/>`,
    scales:`<path ${S} d="M50 18v56M30 74h40"/><path ${S} d="M22 34h56M28 34L20 54M28 34l8 20M72 34l8 20M72 34l-8 20"/><path ${S} d="M20 54a8 8 0 0 0 16 0M64 54a8 8 0 0 0 16 0"/>`,
    wheel: `<circle cx="50" cy="50" r="30" ${S}/><circle cx="50" cy="50" r="7" ${S}/><path ${S} d="M50 20v14M50 66v14M20 50h14M66 50h14M29 29l10 10M61 61l10 10M71 29L61 39M39 61 29 71"/>`,
    // ── Símbolos / figuras ──
    crown: `<path ${S} d="M24 68h52M26 68l-4-30 16 14 12-22 12 22 16-14-4 30"/>`,
    heart: `<path ${F} d="M50 82C22 62 20 40 34 32c9-5 16 1 16 8 0-7 7-13 16-8 14 8 12 30-16 50z"/>`,
    infinity:`<path ${S} d="M50 50c8-14 30-14 30 0s-22 14-30 0-30-14-30 0 22 14 30 0z"/>`,
    hanged:`<path ${S} d="M26 20h48M62 20v10"/><circle cx="62" cy="40" r="8" ${S}/><path ${S} d="M62 48v20M62 60l-12 8M62 60l12 8M62 78l-10 8"/>`,
    skull: `<path ${S} d="M30 46a20 20 0 1 1 40 0c0 10-4 12-4 18H34c0-6-4-8-4-18z"/><circle cx="40" cy="46" r="5" ${F}/><circle cx="60" cy="46" r="5" ${F}/><path ${S} d="M42 72v6M50 68v10M58 72v6"/>`,
    devil: `<path ${S} d="M30 30c-6-8-8-16-8-16 10 2 16 8 18 14M70 30c6-8 8-16 8-16-10 2-16 8-18 14"/><path ${S} d="M32 40a18 18 0 0 1 36 0c0 12-10 20-18 24-8-4-18-12-18-24z"/><path ${F} d="M50 46l8 12H42z"/>`,
    wings: `<path ${S} d="M50 28v40M50 34c-8-10-24-10-32-4 8 2 6 10 14 10-8 2-6 10 2 10-6 4-2 12 4 10M50 34c8-10 24-10 32-4-8 2-6 10-14 10 8 2 6 10-2 10 6 4 2 12-4 10"/>`,
    world: `<ellipse cx="50" cy="50" rx="20" ry="30" ${S}/><circle cx="50" cy="50" r="30" ${S}/><path ${S} d="M20 50h60M50 20v60"/>`,
    fool:  `<circle cx="44" cy="26" r="8" ${S}/><path ${S} d="M44 34v24M44 44l-12 8M44 44l12 8M44 58l-8 22M44 58l8 22"/><path ${S} d="M66 22l-4 30"/><path ${F} d="M66 22l8 4-8 5z"/>`,
    chariot:`<rect x="30" y="34" width="40" height="24" rx="4" ${S}/><path ${S} d="M30 40h40"/><circle cx="38" cy="70" r="10" ${S}/><circle cx="62" cy="70" r="10" ${S}/><path ${S} d="M40 34l4-10h12l4 10"/>`,
    // ── Animais ──
    horse: `<path ${S} d="M34 82c-2-24 2-34 14-44 4-4 2-10 6-14 2 6 8 4 12 10 8 10 12 16 12 28 0 8-4 12-4 20"/><circle cx="60" cy="30" r="2.5" ${F}/><path ${S} d="M52 22l-6-8"/>`,
    snake: `<path ${S} d="M28 74c22 6 12-14 26-14s6 18 22 10"/><path ${S} d="M76 70c4-2 6-6 6-10"/><circle cx="80" cy="58" r="2.5" ${F}/><path ${S} d="M82 62l6-2"/>`,
    fish:  `<path ${S} d="M20 50c14-18 44-18 54 0-10 18-40 18-54 0z"/><path ${S} d="M74 50l12-10v20z"/><circle cx="34" cy="46" r="2.5" ${F}/>`,
    bird:  `<path ${S} d="M20 46c10-2 14 6 22 6s10-14 22-14"/><path ${S} d="M42 52c2 8 8 12 8 12"/>`,
    birds: `<path ${S} d="M16 40c8-6 12 2 18 2s8-8 14-8"/><path ${S} d="M52 52c8-6 12 2 18 2s8-8 14-8"/>`,
    stork: `<path ${S} d="M30 30c14 2 22 12 24 26"/><path ${F} d="M30 30l-12-2 8 8z"/><path ${S} d="M54 56v22M54 78l-8 6M54 78l8 6M54 60c10 0 18-6 22-14"/>`,
    dog:   `<path ${S} d="M28 44c0-10 8-14 8-14 2 6 8 6 14 6s12 0 14-6c0 0 8 4 8 14 0 14-10 26-22 26s-22-12-22-26z"/><circle cx="42" cy="50" r="2.5" ${F}/><circle cx="58" cy="50" r="2.5" ${F}/><path ${S} d="M50 58v4"/>`,
    fox:   `<path ${S} d="M30 40l6-16 8 12h12l8-12 6 16c0 18-12 30-20 34-8-4-20-16-20-34z"/><circle cx="42" cy="48" r="2.5" ${F}/><circle cx="58" cy="48" r="2.5" ${F}/><path ${S} d="M50 56l-4 4h8z"/>`,
    bear:  `<circle cx="34" cy="34" r="8" ${S}/><circle cx="66" cy="34" r="8" ${S}/><path ${S} d="M28 52a22 22 0 1 1 44 0c0 14-10 24-22 24S28 66 28 52z"/><circle cx="43" cy="52" r="2.5" ${F}/><circle cx="57" cy="52" r="2.5" ${F}/><path ${S} d="M46 62h8"/>`,
    mouse: `<circle cx="34" cy="36" r="10" ${S}/><circle cx="66" cy="36" r="10" ${S}/><path ${S} d="M34 52a20 18 0 1 0 32 0"/><path ${S} d="M66 70c10 2 16-4 16-12"/><circle cx="50" cy="58" r="2.5" ${F}/>`,
    // ── Pessoas ──
    child: `<circle cx="50" cy="30" r="10" ${S}/><path ${S} d="M38 78c0-16 6-24 12-24s12 8 12 24"/><path ${S} d="M40 60h20"/>`,
    man:   `<circle cx="50" cy="28" r="11" ${S}/><path ${S} d="M30 80c0-18 8-28 20-28s20 10 20 28"/><path ${S} d="M50 52v20"/>`,
    woman: `<circle cx="50" cy="28" r="11" ${S}/><path ${S} d="M32 80l18-28 18 28z"/><path ${S} d="M40 66h20"/>`,
    // ── Jardim / caminhos ──
    garden:`<path ${S} d="M22 80v-24M78 80V56M22 62h56M30 62V52M40 62V52M50 62V44M60 62V52M70 62V52"/><path ${F} d="M50 30l4 9 9-1-6 7 3 9-10-5-10 5 3-9-6-7 9 1z"/>`,
    crossroads:`<path ${S} d="M50 84V44"/><path ${S} d="M50 44L26 20M50 44l24-24"/><path ${S} d="M20 20l8 4-4 8M80 20l-8 4 4 8"/>`,
    coffin:`<path ${S} d="M38 18h24l10 24-10 40H38L28 42z"/><path ${S} d="M44 40h12M50 40v24"/>`,
    // ── Naipes (Tarot menor) ──
    wands: `<path ${S} d="M30 80L70 24"/><path ${S} d="M64 20l8 4-4 8M58 30q6-4 12 0M50 42q6-4 12 0"/>`,
    cups:  `<path ${S} d="M32 26h36c0 18-8 28-18 30-10-2-18-12-18-30z"/><path ${S} d="M50 56v18M38 80h24M40 26q10 8 20 0"/>`,
    swords:`<path ${S} d="M50 14v52"/><path ${S} d="M38 30h24M50 66l-8 8h16z"/><path ${S} d="M42 74v10M58 74v10M50 66v18"/>`,
    pentacles:`<circle cx="50" cy="50" r="28" ${S}/><path ${S} d="M50 28l7 20h21l-17 13 7 21-18-13-18 13 7-21-17-13h21z"/>`,
    // ── Naipes (Baralho comum) ──
    hearts:  `<path ${F} d="M50 82C22 62 20 40 34 32c9-5 16 1 16 8 0-7 7-13 16-8 14 8 12 30-16 50z"/>`,
    diamonds:`<path ${F} d="M50 16l24 34-24 34-24-34z"/>`,
    clubs:   `<path ${F} d="M50 20a13 13 0 0 1 9 22 13 13 0 1 1-4 12l-1 8 8 10H33l8-10-1-8a13 13 0 1 1-4-12A13 13 0 0 1 50 20z"/>`,
    spades:  `<path ${F} d="M50 16C40 34 22 44 22 58a13 13 0 0 0 22 9l-2 7 8 10H50 34l8-10M50 16c10 18 28 28 28 42a13 13 0 0 1-22 9l2 7-8 10h16"/><path ${F} d="M50 16c10 18 28 28 28 42a13 13 0 0 1-23 9l3 15H42l3-15a13 13 0 0 1-23-9C22 44 40 34 50 16z"/>`,
  };

  const ROMAN = ["0","I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV","XV","XVI","XVII","XVIII","XIX","XX","XXI"];
  function roman(n){ return (n>=0 && n<ROMAN.length) ? ROMAN[n] : String(n); }

  const ACCENTS = {
    cigano: { main:"#e3c37a", rgb:"227,195,122", g0:"#221634", g1:"#160f26" },
    tarot:  { main:"#b48cff", rgb:"180,140,255", g0:"#241a3f", g1:"#160f28" },
    comum:  { main:"#7fd3b0", rgb:"127,211,176", g0:"#132a26", g1:"#0f1f1c" },
  };
  HECATE.deckAccent = function (deckId) { return ACCENTS[deckId] || ACCENTS.cigano; };

  let _uid = 0;

  // Emblema centralizado (glifo 100x100 → escalado). A cor é "assada" no glifo
  // (substitui currentColor) para renderizar igual em qualquer navegador.
  function emblem(sym, cx, cy, size, color) {
    const g = (GLYPHS[sym] || GLYPHS.star).replace(/currentColor/g, color || "#e3c37a");
    const s = size / 100;
    const x = cx - size / 2, y = cy - size / 2;
    return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
  }

  // ── Renderiza uma carta como SVG (string) ──────────────────────────────────
  HECATE.renderCard = function (card, deckId, opts) {
    opts = opts || {};
    const ac = HECATE.deckAccent(deckId);
    const id = "cg" + (_uid++);
    const W = 300, H = 470;

    // Rótulo superior + tipo de miolo
    let topLabel = "", corner = "";
    if (deckId === "cigano") topLabel = String(card.n);
    else if (deckId === "tarot") topLabel = card.arcano === "maior" ? roman(card.n) : (card.naipeNome ? card.naipeNome[0] : "");
    else if (deckId === "comum") { topLabel = card.rank; corner = card.rank; }

    // Miolo
    let body;
    if (deckId === "comum") {
      // Índice de canto + pip central grande (carta de baralho)
      const idxColor = card.cor === "vermelho" ? "#e56b7d" : "#e9e3f5";
      const pip = emblem(card.sym, 150, 232, 150, idxColor);
      body = `
        <g fill="${idxColor}">
          <text x="34" y="70" font-family="Cinzel, serif" font-size="34" text-anchor="middle">${corner}</text>
          <g transform="translate(34 92) scale(.34)">${emblem(card.sym,50,50,60, idxColor)}</g>
          <g transform="rotate(180 266 400)">
            <text x="266" y="420" font-family="Cinzel, serif" font-size="34" text-anchor="middle">${corner}</text>
            <g transform="translate(250 300) scale(.34)">${emblem(card.sym,50,50,60, idxColor)}</g>
          </g>
        </g>
        <g opacity="0.95">${pip}</g>`;
    } else {
      const halo = `<circle cx="150" cy="205" r="92" fill="none" stroke="${ac.main}" stroke-opacity=".25" stroke-width="1.5"/>
        <circle cx="150" cy="205" r="104" fill="none" stroke="${ac.main}" stroke-opacity=".12" stroke-width="1"/>`;
      body = `${halo}${emblem(card.sym, 150, 205, 128, ac.main)}
        <text x="150" y="360" font-family="Cinzel, serif" font-weight="600" font-size="20" letter-spacing="1"
              text-anchor="middle" fill="#f3ecff">${escapeText(card.nome)}</text>
        ${topLabel ? `<circle cx="150" cy="52" r="22" fill="none" stroke="${ac.main}" stroke-opacity=".5"/>
        <text x="150" y="60" font-family="Cinzel, serif" font-size="18" text-anchor="middle" fill="${ac.main}">${topLabel}</text>` : ""}`;
    }

    return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeText(card.nome)}">
      <defs>
        <linearGradient id="${id}bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${ac.g0}"/><stop offset="1" stop-color="${ac.g1}"/>
        </linearGradient>
        <radialGradient id="${id}gl" cx="50%" cy="42%" r="60%">
          <stop offset="0" stop-color="rgba(${ac.rgb},.16)"/><stop offset="1" stop-color="rgba(${ac.rgb},0)"/>
        </radialGradient>
      </defs>
      <rect x="3" y="3" width="${W-6}" height="${H-6}" rx="16" fill="url(#${id}bg)" stroke="rgba(${ac.rgb},.55)" stroke-width="1.5"/>
      <rect x="12" y="12" width="${W-24}" height="${H-24}" rx="10" fill="url(#${id}gl)" stroke="rgba(${ac.rgb},.28)" stroke-width="1"/>
      <g class="card-body">${body}</g>
      ${opts.mini ? "" : cornerFlourishes(ac.main)}
    </svg>`;
  };

  function cornerFlourishes(color) {
    const star = (x,y)=>`<path d="M${x} ${y-5}l1.4 3.6 3.6.4-2.8 2.4.9 3.6L${x} ${y+2}l-3.1 1.6.9-3.6-2.8-2.4 3.6-.4z" fill="${color}" opacity=".6"/>`;
    return `<g>
      <path d="M22 40q0-18 18-18" fill="none" stroke="${color}" stroke-opacity=".4"/>
      <path d="M278 40q0-18-18-18" fill="none" stroke="${color}" stroke-opacity=".4"/>
      <path d="M22 430q0 18 18 18" fill="none" stroke="${color}" stroke-opacity=".4"/>
      <path d="M278 430q0 18-18 18" fill="none" stroke="${color}" stroke-opacity=".4"/>
      ${star(40,40)}${star(260,40)}${star(40,430)}${star(260,430)}
    </g>`;
  }

  // Verso decorado da carta
  HECATE.cardBack = function (deckId) {
    const ac = HECATE.deckAccent(deckId);
    const id = "cb" + (_uid++);
    return `<svg viewBox="0 0 300 470" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${ac.g0}"/><stop offset="1" stop-color="#0d0918"/></linearGradient></defs>
      <rect x="3" y="3" width="294" height="464" rx="16" fill="url(#${id})" stroke="rgba(${ac.rgb},.5)"/>
      <rect x="16" y="16" width="268" height="438" rx="10" fill="none" stroke="rgba(${ac.rgb},.3)"/>
      <g opacity=".9">${emblem("moonstars",150,235,150, ac.main)}</g>
      <circle cx="150" cy="235" r="120" fill="none" stroke="rgba(${ac.rgb},.2)"/>
      <circle cx="150" cy="235" r="100" fill="none" stroke="rgba(${ac.rgb},.15)"/>
    </svg>`;
  };

  // Carta pronta em HTML (com legenda opcional)
  HECATE.cardHTML = function (card, deckId, opts) {
    opts = opts || {};
    const rev = opts.reversed ? " is-reversed" : "";
    const cap = opts.caption === false ? "" :
      `<div class="card-caption">${escapeText(card.nome)}${opts.reversed ? '<span class="rev">Invertida</span>' : ""}</div>`;
    return `<div class="card-shell"><div class="tarot-card${rev}" ${opts.attrs||""}>${HECATE.renderCard(card, deckId, opts)}</div>${cap}</div>`;
  };

  // Ponto único para trocar por imagens reais no futuro:
  // se retornar uma URL, use <img> no lugar do SVG.
  HECATE.cardImage = function (/* card, deckId */) { return null; };

  function escapeText(s){ return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
  HECATE.escape = escapeText;
})();
