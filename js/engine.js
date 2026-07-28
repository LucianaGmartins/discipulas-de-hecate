// ═══════════════════════════════════════════════════════════════════════════════
// MOTOR DE INTERPRETAÇÃO (offline, determinístico)
// Cruza pergunta + cartas + posição + combinações → um "norte" de leitura.
// ═══════════════════════════════════════════════════════════════════════════════
window.HECATE = window.HECATE || {};

(function () {
  // ── Tiragens disponíveis ──────────────────────────────────────────────────
  HECATE.SPREADS = [
    { id:"mensagem", nome:"Mensagem do Dia", n:1, icone:"ph-sparkle",
      desc:"Uma carta. Um recado direto.", posicoes:["A Mensagem"] },
    { id:"caminho", nome:"Passado · Presente · Futuro", n:3, icone:"ph-path",
      desc:"A linha do tempo da questão.", posicoes:["Passado","Presente","Futuro"] },
    { id:"conselho", nome:"Situação · Obstáculo · Conselho", n:3, icone:"ph-compass",
      desc:"Onde está, o que trava, o que fazer.", posicoes:["A Situação","O Obstáculo","O Conselho"] },
    { id:"decisao", nome:"Encruzilhada", n:3, icone:"ph-arrows-split",
      desc:"Uma situação e dois caminhos possíveis.", posicoes:["A Situação","Se seguir pelo Caminho A","Se seguir pelo Caminho B"] },
    { id:"cruz", nome:"Cruz Mística", n:5, icone:"ph-cross",
      desc:"Visão completa da questão.", posicoes:["A Situação","O Obstáculo","A Raiz","O Futuro Próximo","O Resultado"] },
    { id:"livre", nome:"Tiragem Livre", n:0, icone:"ph-cards-three",
      desc:"Escolha quantas cartas quiser.", posicoes:[] },
  ];
  HECATE.spreadById = (id) => HECATE.SPREADS.find(s => s.id === id) || HECATE.SPREADS[0];

  // ── Temas / classificação da pergunta ─────────────────────────────────────
  const TEMAS = {
    amor:      { label:"Amor & Relações", icone:"ph-heart",
      termos:["amor","ama ","amo ","relaci","namor","casa","casame","paix","ex ","crush","coração","romance","ficar","termin","separ","volta","marido","esposa","parceir","gosta","sentiment","conquist","traiç","ciúme","affair","amante"] },
    trabalho:  { label:"Trabalho & Carreira", icone:"ph-briefcase",
      termos:["trabalh","emprego","carreira","chefe","profiss","negóci","empresa","projeto","entrevist","contrat","facul","estud","concurso","cliente","promoç","demiss","sócio","vaga","curso","prova"] },
    dinheiro:  { label:"Dinheiro & Prosperidade", icone:"ph-coins",
      termos:["dinheiro","dívid","divid","grana","financ","pagar","salári","invest","venda","vender","lucro","conta","comprar","empréstim","renda","prosper","bens","imóvel"] },
    saude:     { label:"Saúde & Bem-estar", icone:"ph-heartbeat",
      termos:["saúde","saud","doen","corpo","exame","cura","ansied","depress","dorm","insôni","dor ","médic","gravid","gestaç","tratam","emocional","cansa","peso","víci"] },
    espiritual:{ label:"Espiritual & Propósito", icone:"ph-hands-praying",
      termos:["espirit","deus","guia","propósit","alma","mediun","caminho ","destino","sinal","energia","missão","karma","carma","evoluç","medita","ritual","fé "] },
  };

  HECATE.classificarPergunta = function (pergunta) {
    const q = " " + String(pergunta || "").toLowerCase() + " ";
    let best = "geral", bestScore = 0;
    for (const [tema, cfg] of Object.entries(TEMAS)) {
      let score = 0;
      for (const t of cfg.termos) if (q.includes(t)) score++;
      if (score > bestScore) { bestScore = score; best = tema; }
    }
    return best;
  };
  HECATE.temaLabel = (t) => TEMAS[t] ? TEMAS[t].label : "Panorama Geral";
  HECATE.temaIcone = (t) => TEMAS[t] ? TEMAS[t].icone : "ph-eye";

  // ── Significado de uma carta segundo o tema ───────────────────────────────
  function significado(card, deckId, tema, reversed) {
    if (deckId === "cigano") {
      const base = (card.temas && card.temas[tema]) ? card.temas[tema] : card.desc;
      return base;
    }
    if (deckId === "tarot") {
      if (card.arcano === "maior") {
        const base = (card.temas && card.temas[tema]) ? card.temas[tema] : card.desc;
        return reversed && card.invertido ? `${card.invertido}` : base;
      }
      return reversed ? (card.invertido || card.desc) : (card.direito || card.desc);
    }
    // comum
    return card.sig;
  }

  function tomDe(card, reversed) {
    let t = card.tom || "neutro";
    if (reversed && t === "positivo") t = "neutro";
    else if (reversed && t === "desafio") t = "desafio";
    return t;
  }
  const tomPeso = { positivo:1, neutro:0, desafio:-1 };

  // ── Combinações (Lenormand) ───────────────────────────────────────────────
  function acharCombos(cardIds) {
    if (!window.HECATE_COMBOS) return [];
    const set = new Set(cardIds);
    const hits = [];
    for (const c of HECATE_COMBOS) {
      if (c.cards.every(id => set.has(id))) hits.push(c);
    }
    return hits;
  }

  // ── Núcleo: interpretar ────────────────────────────────────────────────────
  // params: { deckId, pergunta, tema?, spreadId?, cartas:[{card, reversed}] }
  HECATE.interpretar = function (params) {
    const deckId = params.deckId;
    const cartas = params.cartas || [];
    const tema = params.tema || HECATE.classificarPergunta(params.pergunta);
    const spread = params.spreadId ? HECATE.spreadById(params.spreadId) : null;
    const posicoes = (spread && spread.posicoes.length >= cartas.length && spread.posicoes.length)
      ? spread.posicoes.slice(0, cartas.length)
      : cartas.map((_, i) => `Carta ${i + 1}`);

    // Leitura carta a carta
    const leituras = cartas.map((sel, i) => {
      const card = sel.card;
      return {
        card, reversed: !!sel.reversed,
        pos: posicoes[i] || `Carta ${i + 1}`,
        texto: significado(card, deckId, tema, sel.reversed),
        tom: tomDe(card, sel.reversed),
        conselho: card.conselho || null,
      };
    });

    // Tom geral
    let soma = 0;
    leituras.forEach(l => soma += (tomPeso[l.tom] || 0));
    let overall = soma > 0 ? "favoravel" : soma < 0 ? "cautela" : "misto";
    const toneLabel = { favoravel:"Panorama favorável", cautela:"Momento que pede cautela", misto:"Energia equilibrada e mista" }[overall];

    // Combinações
    const combos = acharCombos(leituras.map(l => l.card.id));

    // Síntese
    const synthesis = montarSintese({ deckId, tema, pergunta: params.pergunta, leituras, overall, combos });
    const advice = montarConselho({ leituras, overall, combos });

    return { tema, temaLabel: HECATE.temaLabel(tema), temaIcone: HECATE.temaIcone(tema),
      overall, toneLabel, leituras, combos, synthesis, advice };
  };

  // ── Redação da síntese ─────────────────────────────────────────────────────
  function nomeSimples(card){ return card.nome.replace(/^(O|A|Os|As)\s+/,''); }

  function montarSintese({ tema, pergunta, leituras, overall, combos }) {
    if (!leituras.length) return "Selecione ao menos uma carta para revelar a leitura.";
    const temaTxt = tema === "geral" ? "seu momento" : HECATE.temaLabel(tema).toLowerCase();
    const primeira = leituras[0], ultima = leituras[leituras.length - 1];
    let s = "";

    const abertura = {
      favoravel: `As cartas se abrem com boa energia sobre ${temaTxt}. `,
      cautela:   `As cartas pedem atenção e cuidado em relação a ${temaTxt}. `,
      misto:     `As cartas mostram um cenário de luzes e sombras sobre ${temaTxt}. `,
    }[overall];
    s += abertura;

    if (leituras.length === 1) {
      s += `${primeira.card.nome} traz o recado central: ${primeira.texto.toLowerCase()}`;
    } else {
      s += `Tudo começa com ${primeira.card.nome} em "${primeira.pos}", indicando que ${primeira.texto.toLowerCase()} `;
      if (leituras.length >= 3) {
        const meio = leituras[Math.floor(leituras.length / 2)];
        s += `No centro da questão, ${meio.card.nome} revela que ${meio.texto.toLowerCase()} `;
      }
      s += `O caminho aponta para ${ultima.card.nome} em "${ultima.pos}": ${ultima.texto.toLowerCase()}`;
    }

    if (combos.length) {
      s += ` Há um sinal importante nas combinações: ${combos.map(c => c.texto.toLowerCase()).join(" E ainda, ")}`;
    }
    return s.replace(/\s+/g, " ").trim();
  }

  function montarConselho({ leituras, overall, combos }) {
    const conselhos = leituras.map(l => l.conselho).filter(Boolean);
    if (conselhos.length) {
      // usa até 2 conselhos das cartas
      return conselhos.slice(0, 2).join(" ");
    }
    const desafio = leituras.find(l => l.tom === "desafio");
    if (overall === "favoravel") return "O céu está aberto: confie no movimento e dê o próximo passo com fé.";
    if (overall === "cautela") return desafio
      ? `Atenção especial a ${nomeSimples(desafio.card)}: respire, observe e não decida no impulso.`
      : "Vá com calma e escute a intuição antes de agir — o tempo aqui é aliado.";
    return "Pese os dois lados com serenidade: nem tudo é obstáculo, nem tudo é certeza. A escolha é sua.";
  }

  // Busca carta por id dentro de um baralho
  HECATE.cartaPorId = function (deckId, id) {
    const deck = window.HECATE_DECKS[deckId];
    if (!deck) return null;
    return deck.cartas.find(c => c.id === id) || null;
  };
})();
