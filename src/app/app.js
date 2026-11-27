const $ = id => document.getElementById(id);
let sessionId = localStorage.getItem('biodex-session');
let round = null;
let total = 0;
let locked = false;

async function api(path, body, method = 'POST') {
  const response = await fetch(path, { method, headers: { 'Content-Type': 'application/json', ...(sessionId ? { 'X-BioDex-Session': sessionId } : {}) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  const result = await response.json();
  if (!response.ok) {
    const error = new Error(result.error?.message ?? 'Não foi possível concluir a ação.');
    error.status = response.status;
    throw error;
  }
  return result;
}
function message(text) { $('message').textContent = text; }
function syncControls() {
  const unlocked = round?.state === 'unlocked';
  $('clue').disabled = locked || !round || unlocked || !round.remainingClues;
  $('start').disabled = locked;
  $('taxonomy').disabled = locked;
  $('guess-form').querySelector('button').disabled = locked;
}
async function action(fn) {
  if (locked) return;
  locked = true; syncControls();
  try { await fn(); } catch (error) { message(error.message); }
  finally { locked = false; syncControls(); }
}
function renderRound(value) {
  round = value;
  const unlocked = round.state === 'unlocked';
  $('mystery-label').textContent = unlocked ? `#${String(round.plant.dexNumber).padStart(3, '0')}` : '?';
  $('plant-art').replaceChildren(window.bioDexArt(unlocked ? round.plant.illustration : 'unknown', !unlocked));
  $('encounter-state').textContent = unlocked ? 'REGISTRADA' : 'NÃO IDENTIFICADA';
  $('mystery').classList.toggle('unlocked', unlocked);
  $('plant-title').textContent = unlocked ? `${round.plant.name} descoberta!` : 'Uma nova planta apareceu!';
  $('round-info').textContent = `${round.attempts} tentativa(s) · ${round.remainingClues} pista(s) disponível(is)`;
  $('clues').replaceChildren(...round.clues.map(text => { const item = document.createElement('li'); item.textContent = text; return item; }));
  $('guess-form').hidden = unlocked;
  $('clue').hidden = unlocked;
  $('start').hidden = !unlocked;
  $('start').textContent = 'Próxima planta';
  $('result').hidden = !unlocked;
  $('taxonomy-result').textContent = '';
  syncControls();
}
async function refreshCollection() {
  const data = await api('/api/collection', undefined, 'GET');
  total = data.entries.length;
  $('xp').textContent = `${data.xp} XP`;
  $('level').textContent = `Nível ${data.level}`;
  $('rank').textContent = data.level >= 2 ? 'Naturalista' : total >= 3 ? 'Explorador' : 'Iniciante';
  $('xp-bar').value = data.xp % 100;
  $('xp-label').textContent = `${data.xp % 100} / 100 XP para o próximo nível`;
  $('progress').textContent = `${total} de ${data.totalPlants} plantas`;
  $('catalog-count').textContent = `${data.totalPlants} ESPÉCIES`;
  $('archive-info').hidden = !data.archivedCount;
  $('archive-info').textContent = `${data.archivedCount} registro(s) do catálogo anterior preservado(s) no histórico. O XP anterior foi mantido; esses registros não contam para completar esta coleção.`;
  $('storage').textContent = data.storage === 'disk' ? 'Progresso salvo no computador' : 'Sessão temporária';
  $('empty').hidden = total > 0;
  $('collection').replaceChildren(...Array.from({ length: data.totalPlants }, (_, i) => {
    const entry = data.entries.find(item => item.dexNumber === i + 1);
    const card = document.createElement('button'); card.type = 'button'; card.className = `dex-card ${entry ? 'found' : 'unknown'}`;
    const number = document.createElement('span'); number.className = 'dex-number'; number.textContent = `#${String(i + 1).padStart(3, '0')}`;
    const title = document.createElement('strong'); title.textContent = entry ? entry.name : '???';
    const label = document.createElement('span'); label.className = 'dex-status'; label.textContent = entry ? 'REGISTRADA' : 'NÃO DESCOBERTA';
    card.append(number, window.bioDexArt(entry?.illustration ?? 'unknown', !entry), title, label);
    card.setAttribute('aria-label', entry ? `Abrir ficha de ${entry.name}` : `Planta ${i + 1} ainda não descoberta`);
    card.addEventListener('click', () => entry ? showDetail(entry) : message('Continue a aventura para revelar esta planta.'));
    return card;
  }));
  $('achievements').replaceChildren(...[[1, 'Primeira descoberta'], [3, 'Trio botânico'], [data.totalPlants, 'BioDex completa']].map(([goal, name]) => {
    const badge = document.createElement('div'); badge.className = `badge ${total >= goal ? 'earned' : ''}`;
    const icon = document.createElement('span'); icon.textContent = total >= goal ? '★' : '☆';
    const text = document.createElement('span'); text.textContent = name;
    badge.append(icon, text); badge.title = `${Math.min(total, goal)}/${goal} descobertas`; return badge;
  }));
  return data;
}
async function nextRound() {
  $('guess-form').reset();
  try { renderRound(await api('/api/game/rounds')); message('Observe as pistas e registre sua hipótese.'); }
  catch (error) {
    if (error.status !== 409) throw error;
    round = null; $('guess-form').hidden = true; $('clue').hidden = true; $('start').hidden = true; $('result').hidden = true;
    $('mystery-label').textContent = '★'; $('plant-art').replaceChildren(window.bioDexArt('flower-tree')); $('mystery').classList.add('unlocked'); $('encounter-state').textContent = 'MISSÃO COMPLETA'; $('plant-title').textContent = 'BioDex completa!'; $('round-info').textContent = 'Você desbloqueou todas as plantas deste catálogo regional.'; $('clues').replaceChildren();
    message('Missão concluída. Explore suas fichas na coleção.');
  }
}
$('start').addEventListener('click', () => action(nextRound));
$('clue').addEventListener('click', () => action(async () => { renderRound(await api(`/api/game/rounds/${round.id}/clue`)); message('Nova pista revelada.'); }));
$('guess-form').addEventListener('submit', event => {
  event.preventDefault();
  action(async () => {
    const result = await api(`/api/game/rounds/${round.id}/guess`, { answer: $('answer').value, justification: $('justification').value });
    renderRound(result); await refreshCollection();
    message(result.correct ? `${result.plant.name} registrada na BioDex! +${result.earnedXp} XP.` : 'Ainda não! Observe mais uma pista e tente novamente.');
    if (result.correct) { $('mystery').classList.remove('celebrate'); requestAnimationFrame(() => $('mystery').classList.add('celebrate')); }
  });
});
$('taxonomy').addEventListener('click', () => action(async () => {
  $('taxonomy-result').textContent = 'Consultando GBIF…';
  try {
    const mapping = await api('/api/taxonomy', { scientificName: round.plant.scientificName, rank: 'species' });
    $('taxonomy-result').textContent = mapping.state === 'matched' ? `GBIF: ${mapping.acceptedName} · ${mapping.rank}. Correspondência taxonômica encontrada.` : 'Correspondência ausente ou ambígua. A ficha do jogo permanece disponível.';
  } catch (error) { $('taxonomy-result').textContent = 'GBIF indisponível. Sua descoberta continua salva.'; throw error; }
}));
function showDetail(entry) {
  const number = document.createElement('p'); number.className = 'eyebrow'; number.textContent = `REGISTRO #${String(entry.dexNumber).padStart(3, '0')}`;
  const title = document.createElement('h2'); title.textContent = entry.name;
  const name = document.createElement('p'); name.textContent = entry.scientificName;
  const note = document.createElement('p'); note.textContent = entry.justification ? `Sua anotação: ${entry.justification}` : 'Você ainda não adicionou uma anotação.';
  const state = document.createElement('p'); state.className = 'muted'; state.textContent = 'Descoberta do jogo. Ilustração estilizada; identificação científica não revisada.';
  const facts = document.createElement('dl'); facts.className = 'species-facts';
  for (const [label, value] of [['Família', entry.family], ['Origem', 'Nativa em parte do Nordeste brasileiro'], ['Ambiente', entry.habitat], ['Ocorrência regional', entry.regionalContext], ['Características', entry.description]]) {
    const term = document.createElement('dt'); term.textContent = label;
    const detail = document.createElement('dd'); detail.textContent = value ?? 'Não informado';
    facts.append(term, detail);
  }
  if (entry.taxonomicNote) {
    const term = document.createElement('dt'); term.textContent = 'Nota taxonômica';
    const detail = document.createElement('dd'); detail.textContent = entry.taxonomicNote;
    facts.append(term, detail);
  }
  const refs = document.createElement('div'); const refsTitle = document.createElement('h3'); refsTitle.textContent = 'Fontes consultadas'; refs.append(refsTitle);
  for (const reference of entry.source.references ?? []) {
    const paragraph = document.createElement('p'); const link = document.createElement('a'); link.href = reference.url; link.textContent = reference.title; link.target = '_blank'; link.rel = 'noopener noreferrer'; paragraph.append(link); refs.append(paragraph);
  }
  const review = document.createElement('p'); review.className = 'muted'; review.textContent = `Fontes consultadas em ${entry.source.consultedOn ?? 'data não informada'}. Revisão botânica e pedagógica humana pendente.`;
  $('detail-content').replaceChildren(number, window.bioDexArt(entry.illustration), title, name, facts, note, refs, review, state);
  $('dex-detail').showModal();
}
$('close-detail').addEventListener('click', () => $('dex-detail').close());

action(async () => {
  if (sessionId) {
    try { await refreshCollection(); }
    catch (error) { if (![401, 404].includes(error.status)) throw error; sessionId = null; }
  }
  if (!sessionId) {
    const session = await api('/api/game/sessions'); sessionId = session.sessionId;
    localStorage.setItem('biodex-session', sessionId); await refreshCollection();
  }
  await nextRound();
});
