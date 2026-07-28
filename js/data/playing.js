// ═══════════════════════════════════════════════════════════════════════════════
// BARALHO COMUM — 52 cartas — cartomancia tradicional
// Naipes: Copas (amor), Ouros (dinheiro/notícias), Paus (trabalho/sorte), Espadas (desafios)
// ═══════════════════════════════════════════════════════════════════════════════
window.HECATE_DECKS = window.HECATE_DECKS || {};

(function () {
  const naipes = [
    { nome:"Copas",   sym:"hearts",   cor:"vermelho", tom:"positivo", area:"amor, emoções, família e amizade" },
    { nome:"Ouros",   sym:"diamonds", cor:"vermelho", tom:"neutro",   area:"dinheiro, notícias, negócios e documentos" },
    { nome:"Paus",    sym:"clubs",    cor:"preto",    tom:"positivo", area:"trabalho, sorte, ação e conquistas" },
    { nome:"Espadas", sym:"spades",   cor:"preto",    tom:"desafio",  area:"desafios, cuidados, conflitos e decisões" },
  ];

  // [significado, kw..]  por rank e naipe
  const base = {
    Copas: {
      "Ás":  ["Novo amor, começo emocional feliz, o lar e o coração se abrindo.", ["novo amor","lar","emoção"]],
      "2":   ["União e parceria amorosa; atração mútua e cumplicidade.", ["união","parceria","atração"]],
      "3":   ["Celebração e alegria afetiva; cuidado apenas com os excessos.", ["celebração","alegria"]],
      "4":   ["Estabilidade no amor, mas certo tédio; segurança no lar.", ["estabilidade","rotina"]],
      "5":   ["Pequena decepção ou ciúme; uma escolha do coração se apresenta.", ["ciúme","escolha"]],
      "6":   ["Nostalgia e reencontros; carinho que volta do passado.", ["reencontro","nostalgia"]],
      "7":   ["Sonhos e promessas no amor; cuidado com ilusões, hora de escolher.", ["sonhos","ilusão","escolha"]],
      "8":   ["Convite, aproximação afetiva, movimento social favorável.", ["convite","aproximação"]],
      "9":   ["A 'carta dos desejos' — realização e felicidade emocional.", ["desejo realizado","felicidade"]],
      "10":  ["Felicidade plena, harmonia familiar e sucesso no amor.", ["harmonia","família","plenitude"]],
      "Valete":["Jovem amável; uma mensagem de amor ou um amigo do coração.", ["mensagem","amigo"]],
      "Dama":["Mulher amorosa e intuitiva — a consulente ou uma amiga querida.", ["mulher afetuosa","intuição"]],
      "Rei": ["Homem afetuoso e generoso; um bom conselheiro do coração.", ["homem afetuoso","conselho"]],
    },
    Ouros: {
      "Ás":  ["Dinheiro novo, notícia importante ou um presente/anel a caminho.", ["dinheiro","notícia","presente"]],
      "2":   ["Parceria financeira ou negociação; troca vantajosa.", ["negociação","parceria"]],
      "3":   ["Trabalho e finanças estáveis; documentos e questões legais.", ["documentos","estabilidade"]],
      "4":   ["Segurança material; possível mudança de endereço ou pequena herança.", ["segurança","mudança"]],
      "5":   ["Prosperidade e boas notícias nos negócios; sucesso material.", ["prosperidade","sucesso"]],
      "6":   ["Equilíbrio entre dinheiro e relações; ajuste financeiro justo.", ["equilíbrio","ajuste"]],
      "7":   ["Pequena decepção financeira ou fofoca; cautela com jogo e apostas.", ["cautela","fofoca"]],
      "8":   ["Dinheiro em movimento; viagem a trabalho ou novo aprendizado.", ["movimento","viagem"]],
      "9":   ["Surpresa financeira; teimosia em torno de valores — novidade chega.", ["surpresa","novidade"]],
      "10":  ["Dinheiro em abundância; viagem e mudança prósperas.", ["abundância","viagem"]],
      "Valete":["Notícia sobre dinheiro ou trabalho; jovem prático e estudioso.", ["notícia","estudo"]],
      "Dama":["Mulher prática e elegante; atenção a uma possível rival social.", ["mulher prática","rival"]],
      "Rei": ["Homem influente e empresário; habilidoso com dinheiro.", ["homem influente","negócios"]],
    },
    Paus: {
      "Ás":  ["Sorte e sucesso que começam; boas novas de negócio e riqueza.", ["sorte","sucesso","riqueza"]],
      "2":   ["Um pequeno obstáculo ou oposição passageira aos planos.", ["obstáculo","oposição"]],
      "3":   ["Parceria de sucesso; ajuda que impulsiona seus projetos.", ["parceria","ajuda"]],
      "4":   ["Estabilidade a ser testada; atenção a uma mudança de sorte.", ["estabilidade","atenção"]],
      "5":   ["Apoio e alianças; um novo amigo ou colaborador útil.", ["apoio","aliança"]],
      "6":   ["Negócio bem-sucedido; ganhos merecidos pelo esforço.", ["ganhos","conquista"]],
      "7":   ["Sucesso com uma preocupação à parte; mantenha o foco.", ["sucesso","preocupação"]],
      "8":   ["Cuidado com ganância ou disputa; desejo de querer sempre mais.", ["ganância","disputa"]],
      "9":   ["Conquista após persistência; teimosia que vale a pena.", ["persistência","conquista"]],
      "10":  ["Sorte inesperada, viagem, fortuna e grande sucesso.", ["fortuna","sorte","viagem"]],
      "Valete":["Amigo confiável e esforçado; boa notícia de trabalho.", ["amigo fiel","boa notícia"]],
      "Dama":["Mulher confiável, prestativa e cheia de energia.", ["mulher confiável","energia"]],
      "Rei": ["Homem honesto e generoso; ótimo conselheiro profissional.", ["homem honesto","conselho"]],
    },
    Espadas: {
      "Ás":  ["Grande mudança e decisão firme; pode trazer tensão ou paixão intensa.", ["mudança","decisão"]],
      "2":   ["Separação ou escolha difícil; um impasse a resolver.", ["separação","impasse"]],
      "3":   ["Rompimento e mágoa; cuidado com triângulos amorosos.", ["rompimento","mágoa"]],
      "4":   ["Descanso forçado e recuo; atenção redobrada à saúde.", ["descanso","saúde"]],
      "5":   ["Conflito e pequena perda; atenção a intrigas ao redor.", ["conflito","intriga"]],
      "6":   ["Melhora após a dificuldade; travessia para tempos mais calmos.", ["melhora","travessia"]],
      "7":   ["Preocupações e planos frustrados; cuidado com maus conselhos.", ["preocupação","cautela"]],
      "8":   ["Notícia difícil ou obstáculo; cautela nas decisões.", ["obstáculo","cautela"]],
      "9":   ["Carta de atenção: ansiedade, atrasos e cuidados de saúde.", ["ansiedade","atenção"]],
      "10":  ["O pior já passou; fim de uma fase difícil, alívio à vista.", ["alívio","fim do difícil"]],
      "Valete":["Jovem imprudente ou notícia a conferir; mantenha a vigilância.", ["vigilância","notícia"]],
      "Dama":["Mulher astuta ou solitária; alguém que pede cautela.", ["cautela","astúcia"]],
      "Rei": ["Homem sério e autoritário; figura de lei, juiz ou chefia rígida.", ["autoridade","lei"]],
    },
  };

  const tomOverride = {
    "Ás-Espadas":"neutro", "6-Espadas":"positivo", "10-Espadas":"positivo",
    "5-Copas":"desafio", "7-Copas":"neutro", "4-Copas":"neutro",
    "7-Ouros":"desafio", "2-Paus":"desafio", "8-Paus":"desafio", "4-Paus":"neutro",
  };

  const ranks = ["Ás","2","3","4","5","6","7","8","9","10","Valete","Dama","Rei"];
  const cartas = [];
  naipes.forEach((naipe) => {
    ranks.forEach((rank) => {
      const [sig, kw] = base[naipe.nome][rank];
      const key = `${rank}-${naipe.nome}`;
      cartas.push({
        id: key.toLowerCase().replace(/[áàâ]/g,"a").replace(/[éê]/g,"e"),
        nome: `${rank} de ${naipe.nome}`,
        rank, sym: naipe.sym, naipeNome: naipe.nome, cor: naipe.cor,
        arcano: "comum",
        tom: tomOverride[key] || naipe.tom,
        kw, sig,
        desc: `Carta de ${naipe.nome} (${naipe.cor}) — ${naipe.area}.`,
        area: naipe.area,
      });
    });
  });

  window.HECATE_DECKS.comum = {
    id: "comum",
    nome: "Baralho Comum",
    curto: "Comum",
    sub: "52 cartas · Cartomancia",
    icone: "ph-spade",
    intro: "O baralho de jogar como oráculo. Copas falam do amor; Ouros, do dinheiro; Paus, do trabalho; Espadas, dos desafios.",
    cartas,
  };
})();
