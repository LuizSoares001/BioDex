// Cada alvo pertence à interface do jogo. Só o manipulador da ação concluída emite seu passo.
const card = '[data-card="37"]';
const steps = {
  welcome: [null, 'Quer descobrir sua primeira espécie? Você pode jogar como visitante.', 'profile'],
  profile: ['#profile', 'Toque em Perfil. Você pode entrar depois. Criar uma conta a partir do visitante preserva sua coleção.', 'filters'],
  filters: ['#filters', 'Abra os filtros da coleção.', 'unknown'],
  unknown: ['[data-choice=unknown]', 'Marque A descobrir para procurar silhuetas.', 'animals'],
  animals: ['[data-choice=Animais]', 'Abra Animais para escolher um grupo.', 'mammals'],
  mammals: ['[data-choice=mamiferos]', 'Escolha Mamíferos.', 'sort'],
  sort: ['#sort', 'Toque em Raridade para inverter a ordem das cartas.', 'card'],
  card: [card, 'Toque na silhueta da carta nº 037.', 'clue'],
  clue: ['#quiz-clue', 'Peça uma pista sobre esta espécie.', 'answer'],
  answer: ['#quiz-options', 'Compare a pista com as opções e escolha sua resposta.', 'collection'],
  collection: ['#return-entry', 'A ficha foi revelada! Volte à coleção para encontrar a mesma carta.', 'exp'],
  exp: ['[data-tab=exp]', 'Abra Expedições para explorar a Caatinga.', 'caatinga'],
  caatinga: ['[data-trail=caatinga]', 'Escolha a Caatinga no mapa.', 'play'],
  play: ['#play-trail', 'Veja as três paradas. Toque em Jogar desafio para visitar a parada indicada.', 'trailAnswer'],
  trailAnswer: ['#quiz-options', 'Responda para salvar a parada. Uma espécie já descoberta vale como treino, sem XP extra.', 'trailBack'],
  trailBack: ['#viewer-detail .gold', 'Parada salva! Volte à trilha para ver seu avanço.', 'mangrove'],
  mangrove: ['[data-trail=manguezal]', 'Conheça as paradas do Manguezal. Você pode jogar depois.', 'coast'],
  coast: ['[data-trail=litoral]', 'Toque em Litoral para ver o terceiro destino.', 'team'],
  team: ['[data-tab=team]', 'Abra Turma para encontrar o álbum Mamíferos do Nordeste.', 'contribute'],
  contribute: ['#contribute', 'Toque em Contribuir com uma carta.', 'paste'],
  paste: ['[data-sticker="37"]', 'Cole a carta nº 037 no álbum.', 'members'],
  members: ['#members', 'Abra Ver turma para encontrar o código do álbum.', 'copy'],
  copy: ['#copy-code', 'Copie o código da turma. A troca é manual e funciona offline.', 'received'],
  received: ['#received-code', 'Aqui você cola um código recebido e toca em Usar código quando quiser.', 'species'],
  species: ['[data-tab=dex]', 'Volte a Espécies para experimentar o registro por foto.', 'register'],
  register: ['#open-register', 'Toque em Registrar com foto.', 'connection'],
  connection: ['#photo-connection', 'A identificação por foto usa internet e um token do iNaturalist. O jogo e a coleção funcionam offline.', 'token'],
  token: ['#photo-connection', 'Abra a página oficial pelo diálogo. Para renovar um token expirado, use o mesmo caminho.', 'photo'],
  photo: ['label.drop', 'Se quiser testar, escolha na câmera ou galeria uma foto que você tenha permissão para enviar.', 'identify'],
  identify: ['#identify', 'Confira a prévia. Toque em Identificar se quiser enviar esta foto ao iNaturalist.', 'compare'],
  compare: ['#candidates-panel', 'Compare os selos Na BioDex e Fora da BioDex nas sugestões disponíveis.', 'finish'],
  finish: [null, 'Sua coleção está pronta. Qual silhueta você quer descobrir agora?', 'done'],
};
const skip = {card:'exp', answer:'exp', play:'mangrove', trailAnswer:'mangrove',
  contribute:'members', paste:'members', connection:'finish', token:'finish', photo:'finish', identify:'finish', compare:'finish'};

export function createTutorial({saved, save, context, restore, configure, discardPhoto, report}) {
  const coach = document.getElementById('tutorial');
  const dock = document.getElementById('tutorial-dock');
  const title = document.getElementById('tutorial-title');
  const text = document.getElementById('tutorial-text');
  const primary = document.getElementById('tutorial-action');
  const skipButton = document.getElementById('tutorial-skip');
  let state = saved && (Object.hasOwn(steps,saved.step) || saved.step === 'done') ? saved : {step:'welcome'};
  let marked;
  let frame;
  let restoring = false;
  function render() {
    const step = state.step;
    const info = steps[step];
    const dialog = document.getElementById('team-dialog');
    const parent = dialog.open ? dialog : dock;
    if (coach.parentElement !== parent) parent.prepend(coach);
    coach.hidden = !info;
    coach.dataset.step = step;
    const target = info?.[0] && document.querySelector(info[0]);
    const ctx = context();
    const matchesRound = !['clue','answer'].includes(step) || ctx.rightQuiz;
    const matchesTrail = step !== 'trailAnswer' || ctx.trailQuiz;
    const visible = target && matchesRound && matchesTrail && (step !== 'play' || ctx.rightTrail)
      && target.getClientRects().length && (!dialog.open || dialog.contains(target)) && !target.disabled;
    const nextMark = visible ? target : null;
    if (marked !== nextMark) {
      marked?.classList.remove('tutorial-target');
      nextMark?.classList.add('tutorial-target');
      marked = nextMark;
      if (marked) {
        const bounds = marked.getBoundingClientRect();
        const top = dialog.open ? dialog.getBoundingClientRect().top : coach.offsetHeight+6;
        const bottom = dialog.open ? dialog.getBoundingClientRect().bottom : innerHeight-115;
        if (bounds.top < top || bounds.bottom > bottom)
          marked.scrollIntoView({block:'center',behavior:'instant'});
      }
    }
    if (!info) return;
    title.textContent = step === 'welcome' ? 'Primeiros passos' : step === 'finish' ? 'Tutorial concluído' : 'Tutorial BioDex';
    if (step === 'compare' && ctx.simulated) title.textContent = 'Demonstração · Identificação simulada';
    text.textContent = step === 'card' && ctx.known ? 'A nº 037 já está na sua coleção. Toque para rever a ficha.' : info[1];
    if (step === 'photo' && !ctx.online) text.textContent = 'Você está offline. Retome o teste de foto quando tiver internet ou termine o tutorial agora.';
    if (step === 'connection' && ctx.configured) text.textContent = 'A identificação já está configurada. Com internet, você pode experimentar uma foto.';
    const actions = {welcome:'Começar tutorial', finish:'Começar a jogar', received:'Entendi', connection:'Configurar agora', token:'Abrir configuração', compare:'Sair sem registrar'};
    const missing = info[0] && !visible;
    if (step === 'connection' && ctx.configured) actions.connection = 'Testar com foto';
    primary.textContent = missing ? 'Retomar passo' : actions[step] || '';
    primary.hidden = !primary.textContent;
    skipButton.hidden = step === 'finish';
    skipButton.textContent = step === 'welcome' ? 'Pular' : ['connection','token','photo','identify'].includes(step) ? 'Fazer depois' : 'Pular passo';
  }
  function draw() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(render);
  }
  async function go(requested, rebuild = false) {
    const ctx = context();
    let step = requested;
    if (step === 'play' && ctx.trailDone >= ctx.trailLength) step = 'mangrove';
    if (['contribute','paste'].includes(step) && (!ctx.known || ctx.pasted)) step = 'members';
    if (step === 'clue' && ctx.known) step = 'collection';
    if (step === 'clue' && ctx.noClues) step = 'answer';
    if (step === 'photo' && !ctx.configured) step = 'token';
    const next = {step,descending:ctx.descending};
    if (step === 'trailAnswer') next.stop = ctx.trailDone;
    if (step === 'finish') discardPhoto();
    const previous = state;
    state = next;
    try { await save(next); }
    catch (error) {
      if (state === next) state = previous;
      draw();
      throw error;
    }
    if (state !== next) return;
    if (rebuild || step === 'finish' || (step === 'card' && ctx.known)) await resume();
    draw();
  }
  async function resume() {
    if (state.step === 'done') { draw(); return; }
    if (restoring) return;
    restoring = true;
    try {
      const ctx = context();
      let step = state.step;
      if (['clue','answer'].includes(step) && ctx.known) step = 'collection';
      if ((step === 'trailAnswer' && state.stop < ctx.trailDone) || step === 'trailBack') step = 'mangrove';
      if (step === 'play' && ctx.trailDone >= ctx.trailLength) step = 'mangrove';
      if (['contribute','paste'].includes(step) && (!ctx.known || ctx.pasted)) step = 'members';
      if (step === 'token' && ctx.configured) step = 'photo';
      if (['identify','compare'].includes(step) && !ctx.prepared) step = 'photo';
      if (step === 'compare' && !ctx.compared) step = 'identify';
      if (['photo','identify'].includes(step) && !ctx.configured) step = 'token';
      if (step !== state.step) await go(step);
      await restore(step,state.descending);
    } finally { restoring = false; draw(); }
  }
  function signal(step) {
    if (state.step !== step) return Promise.resolve();
    return go(steps[step][2]);
  }
  function run(fn) { return () => Promise.resolve().then(fn).catch(report); }
  primary.onclick = run(async () => {
    const step = state.step;
    if (primary.textContent === 'Retomar passo') return resume();
    if (step === 'connection' || step === 'token') {
      if (step === 'connection' && context().configured) return go('photo');
      if (step === 'connection') await signal(step);
      await configure();
    } else if (step === 'received') {
      document.getElementById('team-dialog').close();
      await signal(step);
    } else await go(steps[step][2], true);
  });
  skipButton.onclick = run(() => go(state.step === 'welcome' ? 'done' : skip[state.step] || steps[state.step][2], true));
  window.addEventListener('biodex-replay', run(() => go('welcome',true)));
  window.addEventListener('online', draw);
  window.addEventListener('offline', draw);
  document.addEventListener('click', draw);
  document.getElementById('team-dialog').addEventListener('close', draw);
  return { resume, signal, draw, get step() { return state.step; } };
}
