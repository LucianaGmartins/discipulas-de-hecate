// ═══════════════════════════════════════════════════════════════════════════════
// CAMADA DE API
// Modo REMOTO  → planilha via Apps Script (quando HECATE_CONFIG.API_URL existe)
// Modo LOCAL   → localStorage do navegador (para testar sem configurar nada)
// A interface (app.js) usa os MESMOS métodos nos dois modos.
// ═══════════════════════════════════════════════════════════════════════════════
window.HECATE = window.HECATE || {};

(function () {
  const CFG = window.HECATE_CONFIG || {};
  const API_URL = (CFG.API_URL || "").trim();
  const MODE = API_URL ? "remote" : "local";

  // ── Armazenamento de sessão ────────────────────────────────────────────────
  const TK = "hecate:token", USR = "hecate:user";
  const getToken = () => { try { return localStorage.getItem(TK); } catch { return null; } };
  const setToken = (t) => { try { t ? localStorage.setItem(TK, t) : localStorage.removeItem(TK); } catch {} };
  const setUser  = (u) => { try { u ? localStorage.setItem(USR, JSON.stringify(u)) : localStorage.removeItem(USR); } catch {} };
  const getUser  = () => { try { return JSON.parse(localStorage.getItem(USR) || "null"); } catch { return null; } };

  // ── Utils ──────────────────────────────────────────────────────────────────
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function hash(str) { // hash simples (modo local apenas)
    let h = 5381; str = String(str);
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return "h" + h.toString(16);
  }

  // ═══════════ MODO REMOTO ═══════════
  async function remote(action, payload) {
    const body = JSON.stringify(Object.assign({ action, token: getToken() }, payload || {}));
    let res;
    try {
      res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body, redirect: "follow",
      });
    } catch (e) { throw new Error("Sem conexão com o servidor. Verifique a internet."); }
    let json;
    try { json = await res.json(); }
    catch (e) { throw new Error("Resposta inválida do servidor. Confira a URL do Apps Script."); }
    if (!json || json.ok === false) throw new Error((json && json.error) || "Erro na comunicação.");
    return json.data !== undefined ? json.data : json;
  }

  // ═══════════ MODO LOCAL (localStorage como "planilha") ═══════════
  const L = {
    read(k, def) { try { return JSON.parse(localStorage.getItem("hecate:db:" + k) || JSON.stringify(def)); } catch { return def; } },
    write(k, v) { try { localStorage.setItem("hecate:db:" + k, JSON.stringify(v)); } catch {} },
  };
  const local = {
    cadastrar({ nome, email, senha }) {
      email = String(email || "").trim().toLowerCase();
      if (!nome || !email || !senha) throw new Error("Preencha nome, e-mail e senha.");
      if (senha.length < 4) throw new Error("A senha precisa ter ao menos 4 caracteres.");
      const users = L.read("users", []);
      if (users.some(u => u.email === email)) throw new Error("Este e-mail já está cadastrado.");
      const u = { id: uid(), nome: nome.trim(), email, senhaHash: hash(senha), criadoEm: new Date().toISOString() };
      users.push(u); L.write("users", users);
      return sessionFor(u);
    },
    login({ email, senha }) {
      email = String(email || "").trim().toLowerCase();
      const users = L.read("users", []);
      const u = users.find(x => x.email === email);
      if (!u || u.senhaHash !== hash(senha)) throw new Error("E-mail ou senha incorretos.");
      return sessionFor(u);
    },
    perfil() { const u = getUser(); if (!u) throw new Error("Não autenticada.");
      const leituras = L.read("leituras:" + u.id, []).length;
      const notas = L.read("notas:" + u.id, []).length;
      return { user: u, stats: { leituras, notas } };
    },
    leiturasList() { return L.read("leituras:" + me().id, []).sort((a,b)=> b.criadoEm.localeCompare(a.criadoEm)); },
    leituraCriar(d) { const arr = L.read("leituras:" + me().id, []); const r = Object.assign({ id: uid(), criadoEm: new Date().toISOString() }, d); arr.push(r); L.write("leituras:" + me().id, arr); return r; },
    leituraDeletar(id) { let arr = L.read("leituras:" + me().id, []); arr = arr.filter(r => r.id !== id); L.write("leituras:" + me().id, arr); return { ok: true }; },
    notasList({ deckId, cardId }) { return L.read("notas:" + me().id, []).filter(n => n.deckId === deckId && n.cardId === cardId).sort((a,b)=> b.criadoEm.localeCompare(a.criadoEm)); },
    notaCriar(d) { const arr = L.read("notas:" + me().id, []); const n = Object.assign({ id: uid(), criadoEm: new Date().toISOString() }, d); arr.push(n); L.write("notas:" + me().id, arr); return n; },
    notaDeletar(id) { let arr = L.read("notas:" + me().id, []); arr = arr.filter(n => n.id !== id); L.write("notas:" + me().id, arr); return { ok: true }; },
    forumPosts() {
      const posts = L.read("forum:posts", []);
      const coms = L.read("forum:coments", []);
      return posts.map(p => Object.assign({}, p, { comentarios: coms.filter(c => c.postId === p.id).sort((a,b)=>a.criadoEm.localeCompare(b.criadoEm)) }))
        .sort((a,b)=> b.criadoEm.localeCompare(a.criadoEm));
    },
    forumCriarPost(d) { const u = me(); const arr = L.read("forum:posts", []); const p = Object.assign({ id: uid(), autorId: u.id, autor: u.nome, curtidas: 0, likedBy: [], criadoEm: new Date().toISOString() }, d); arr.push(p); L.write("forum:posts", arr); return p; },
    forumComentar({ postId, texto }) { const u = me(); const arr = L.read("forum:coments", []); const c = { id: uid(), postId, autorId: u.id, autor: u.nome, texto, criadoEm: new Date().toISOString() }; arr.push(c); L.write("forum:coments", arr); return c; },
    forumCurtir({ postId }) { const u = me(); const arr = L.read("forum:posts", []); const p = arr.find(x => x.id === postId); if (!p) throw new Error("Publicação não encontrada."); p.likedBy = p.likedBy || []; const i = p.likedBy.indexOf(u.id); if (i >= 0) { p.likedBy.splice(i, 1); } else { p.likedBy.push(u.id); } p.curtidas = p.likedBy.length; L.write("forum:posts", arr); return { curtidas: p.curtidas, liked: i < 0 }; },
  };
  function sessionFor(u) { const pub = { id: u.id, nome: u.nome, email: u.email }; const token = "local:" + u.id; setToken(token); setUser(pub); return { user: pub, token }; }
  function me() { const u = getUser(); if (!u) throw new Error("Sessão expirada. Faça login novamente."); return u; }

  // ═══════════ SUPERFÍCIE PÚBLICA ═══════════
  async function call(action, payload) {
    if (MODE === "local") {
      const fn = local[action];
      if (!fn) throw new Error("Ação desconhecida: " + action);
      return fn(payload || {}); // síncrono, mas retornamos via await
    }
    return remote(action, payload);
  }

  HECATE.api = {
    mode: () => MODE,
    currentUser: () => getUser(),
    isLogged: () => !!getToken() && !!getUser(),
    logout() { setToken(null); setUser(null); },

    async cadastrar(d) { const r = await call("cadastrar", d); if (r && r.token) { setToken(r.token); setUser(r.user); } return r.user || r; },
    async login(d) { const r = await call("login", d); if (r && r.token) { setToken(r.token); setUser(r.user); } return r.user || r; },
    perfil() { return call("perfil"); },

    leiturasList() { return call("leiturasList"); },
    leituraCriar(d) { return call("leituraCriar", d); },
    leituraGet(id) { return call("leituraGet", { id }); },
    leituraDeletar(id) { return call("leituraDeletar", { id }); },

    notasList(deckId, cardId) { return call("notasList", { deckId, cardId }); },
    notaCriar(d) { return call("notaCriar", d); },
    notaDeletar(id) { return call("notaDeletar", { id }); },

    forumPosts() { return call("forumPosts"); },
    forumCriarPost(d) { return call("forumCriarPost", d); },
    forumComentar(d) { return call("forumComentar", d); },
    forumCurtir(postId) { return call("forumCurtir", { postId }); },
  };
})();
