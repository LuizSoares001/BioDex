(() => {
  const $ = id => document.getElementById(id);
  const el = (tag, props = {}, ...children) => {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else if (key === 'style') node.style.cssText = value; // CSSOM: permitido pela CSP sem 'unsafe-inline'
      else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
      else node.setAttribute(key, value);
    }
    node.append(...children.filter(child => child != null));
    return node;
  };
  const pad = number => String(number).padStart(3, '0');
  const SESSION_KEY = 'biodex-dex-session';
  const android = typeof window.BioDexAndroid !== 'undefined';
  let mobile;
  let tutorial;
  const advance = step => tutorial?.signal(step).catch(error => toast(error.message));
  let sessionId = android ? null : localStorage.getItem(SESSION_KEY);
  let dex = null;
  let selected = null;
  let busy = false;
  let destination = 'caatinga';
  let quizTrail = null;
  let submenu = '';
  let kingdom = '';
  let group = '';
  let descending = true;
  const states = new Set();
  const targets = [41,36,30,37];
  const rarityNames = {lendario:'Lendárias', raro:'Raras', incomum:'Incomuns', comum:'Comuns'};
  const groups = {Animais:{aquatica:'Vida aquática',aves:'Aves',mamiferos:'Mamíferos',insetos:'Insetos',repteis:'Répteis',anfibios:'Anfíbios'},
    Plantas:{briofitas:'Briófitas',pteridofitas:'Pteridófitas',angiospermas:'Angiospermas'}};


  async function api(path, { body, raw, method = body === undefined && !raw ? 'GET' : 'POST' } = {}) {
    if (android) return mobile.request(path, { body, raw });
    const headers = sessionId ? { 'X-BioDex-Session': sessionId } : {};
    if (raw) headers['Content-Type'] = raw.type;
    else if (body !== undefined) headers['Content-Type'] = 'application/json';
    const response = await fetch(path, { method, headers, body: raw ?? (body === undefined ? undefined : JSON.stringify(body)), signal: AbortSignal.timeout(90_000) });
    const result = await response.json();
    if (!response.ok) {
      const error = new Error(result.error?.message ?? 'Não foi possível concluir a ação.');
      error.status = response.status; error.code = result.error?.code;
      throw error;
    }
    return result;
  }
  let toastTimer;
  function toast(text) {
    $('toast').textContent = text; $('toast').hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { $('toast').hidden = true; }, 4200);
  }
  async function guard(fn) {
    if (busy) return;
    busy = true;
    try { await fn(); } catch (error) { toast(error.name === 'TimeoutError' ? 'A consulta demorou demais. Tente de novo.' : error.message); }
    finally { busy = false; }
  }

  function showPanel(name) {
    closeFilter();
    if ($('team-dialog').open) $('team-dialog').close();
    const tab = ['exp','team'].includes(name) ? name : (name === 'quiz' && quizTrail ? 'exp' : 'dex');
    document.querySelectorAll('[data-tab]').forEach(button => button.setAttribute('aria-current',String(button.dataset.tab === tab)));
    if (name === 'exp') renderExpedition();
    if (name === 'team') renderTeam();
    for (const panel of ['dex', 'entry', 'register', 'quiz','exp','team']) $(`panel-${panel}`).hidden = panel !== name;
    if (location.hash !== `#${name}`) history.replaceState(null, '', `#${name}`);
    $('back').hidden = ['dex','exp','team'].includes(name);
    window.scrollTo(0, 0);
    tutorial?.draw();
  }
  function returnToCollection() {
    const entry = dex?.entries.find(item => item.dexNumber === selected);
    if (entry && !visible(entry)) clearFilters();
    showPanel('dex');
    const card = document.querySelector('.dex-row[aria-current="true"]');
    if (card) { card.focus({preventScroll:true}); card.scrollIntoView({block:'nearest'}); }
    if (selected === 37) advance('collection');
  }
  for (const id of ['open-dex','back','return-entry']) $(id).addEventListener('click', returnToCollection);
  $('open-register').addEventListener('click', () => { showPanel('register'); advance('register'); });

  async function openEntry(entry) {
      quizTrail = null;
      selected = entry.dexNumber;
      if (entry.state === 'unknown') {
        quiz = await api('/api/biodex/quiz', { body: { speciesId: entry.quizSpeciesId } });
        renderQuiz();
        showPanel('quiz');
      } else {
        renderViewer(entry);
        showPanel('entry');
      }
      renderList();
  }
  function selectEntry(entry) {
    return guard(async () => {
      await openEntry(entry);
      if (entry.dexNumber === 37) await advance('card');
    });
  }

  // ---------- BioDex ----------
  async function refresh() {
    dex = await api('/api/biodex');
    const discovered = dex.entries.filter(entry => entry.state !== 'unknown').length;
    document.querySelector('.list-hint').hidden = discovered > 0;
    $('discovered').textContent = `${discovered} de ${dex.counts.total} descobertas`;
    $('collection-progress').max = dex.counts.total;
    $('collection-progress').value = discovered;
    $('level').textContent = `Nível ${dex.level}`;
    $('xp').textContent = `${dex.xp} XP`;
    $('storage').textContent = `${dex.counts.registered} de ${dex.counts.total} registradas`;
    renderList();
    renderExtras();
  }
  function visible(entry) {
    return (!kingdom || entry.kingdom === kingdom) && (!group || entry.group === group)
      && (!states.size || states.has(entry.state) || (entry.state === 'registered' && states.has('seen')));
  }
  function thumb(entry) {
    if (entry.state === 'registered') return el('img', { src: entry.photoUrl, alt: '' });
    if (entry.state === 'seen' && targets.includes(entry.dexNumber)) return sticker(entry.dexNumber);
    return window.bioDexSilhouette(entry.silhouette, entry.dexNumber);
  }
  function renderList() {
    const order = Object.keys(rarityNames);
    if (!descending) order.reverse();
    const priority = [41,29,37,13,90];
    const rank = entry => priority.includes(entry.dexNumber) ? priority.indexOf(entry.dexNumber) : 1000 + entry.dexNumber;
    const rows = [];
    for (const rarity of order) {
      const entries = dex.entries.filter(entry => entry.rarity === rarity && visible(entry)).sort((a,b) => rank(a)-rank(b));
      if (!entries.length) continue;
      rows.push(el('li',{class:'rarity-heading '+rarity},el('h2',{text:rarityNames[rarity]})));
      for (const entry of entries) {
      const state = {unknown:'A descobrir',seen:'Descoberta',registered:'Registrada com foto'}[entry.state];
      const title = entry.state === 'unknown' ? 'Que espécie é essa?' : entry.name;
      const button = el('button', {
        type:'button', class:`dex-row ${entry.state} ${entry.rarity}`,
        'data-card':entry.dexNumber, 'aria-current':String(entry.dexNumber === selected),
        'aria-label':`Nº ${pad(entry.dexNumber)}: ${title}, ${state}`, onclick:() => selectEntry(entry),
      }, el('span',{class:'art '+entry.group},el('span',{class:'num',text:'#'+pad(entry.dexNumber)}),
        el('span',{class:'scarcity',text:'✦ '+entry.rarityLabel}),el('span',{class:'thumb'},thumb(entry))),
        el('span',{class:'caption'},el('span',{class:'state'},el('i',{class:entry.state==='registered'?'camera':'',text:entry.state==='seen'?'✓':entry.state==='unknown'?'◌':''}),state),
        el('strong',{class:'name',text:title}),el('span',{class:'arrow',text:'↗','aria-hidden':'true'})));
      rows.push(el('li', {}, button));
      }
    }
    $('dex-list').replaceChildren(...(rows.length ? rows : [el('li', { class: 'empty-list', text: 'Nenhuma espécie neste filtro ainda.' })]));
  }
  function fact(label, value, wide) { return value ? el('div', { class: wide ? 'wide' : '' }, el('dt', { text: label }), el('dd', { text: value })) : null; }
  function renderViewer(entry, earnedXp) {
    $('reward').hidden = earnedXp === undefined;
    $('reward').textContent = earnedXp === undefined ? '' : `✦ Nova descoberta!  +${earnedXp} XP`;
    $('viewer').className = `viewer ${entry.state}`;
    $('viewer-number').textContent = `Nº ${pad(entry.dexNumber)}`;
    $('viewer-rarity').textContent = entry.rarityLabel; $('viewer-rarity').className = `rarity ${entry.rarity}`;
    $('viewer-art').replaceChildren(thumb(entry));
    $('viewer-state').textContent = { registered: 'REGISTRADA', seen: 'DESCOBERTA NO QUIZ', unknown: 'NÃO DESCOBERTA' }[entry.state];
    $('viewer-name').textContent = entry.state === 'unknown' ? '?????' : entry.name;
    $('viewer-sub').textContent = entry.state === 'registered' ? entry.scientificName : `${entry.groupLabel} · ${entry.kingdom}`;
    const detail = [];
    if (entry.state === 'registered') {
      if (entry.safety) detail.push(el('p', { class: 'alert', text: `⚠ ${entry.safety}` }));
      detail.push(el('dl', { class: 'facts' },
        fact('Grupo', `${entry.groupLabel}${entry.exotic ? ' · exótica' : ''}`), fact('Raridade', entry.rarityLabel),
        fact('Habitat', entry.habitat, true), fact('O que come', entry.diet), fact('Como se defende', entry.defense),
        fact('Curiosidade', entry.curiosity, true), fact('Onde encontrar', entry.where, true)));
      const review = el('p', { class: 'review', text: `${entry.review.note} Registrada em ${new Date(entry.registeredAt).toLocaleDateString('pt-BR')}. ` });
      for (const reference of entry.references) review.append(el('a', { href: reference.url, target: '_blank', rel: 'noopener noreferrer', text: reference.title }), ' ');
      detail.push(review);
    } else if (entry.state === 'seen') {
      detail.push(el('div', { class: 'hint' }, el('p', {}, el('strong', { text: 'Você já sabe quem é. Agora encontre e fotografe!' })),
        el('p', { text: `Onde encontrar: ${entry.where}` }),
        ...entry.institutions.map(item => el('p', { text: `★ ${item.name} — ${item.city}` })),
        el('button', { class: 'capture', type: 'button', text: 'Registrar com foto', onclick: () => showPanel('register') })));
    }
    $('viewer-detail').replaceChildren(...detail);
  }
  function clearFilters() {
    kingdom = ''; group = ''; states.clear(); updateFilters();
  }
  function updateFilters() {
    const count = states.size + Number(Boolean(kingdom));
    $('filters').textContent = count ? `☷　Filtrar (${count})` : '☷　Filtrar';
    if (dex) renderList();
    if (!$('filter-popup').hidden) renderFilters();
  }
  function closeFilter() {
    $('filter-popup').hidden = true;
    $('filters').setAttribute('aria-expanded','false');
    document.body.classList.remove('filtering');
    submenu = '';
  }
  function filterRow(label, fn, checked, key) {
    const props = {class:'filter-row', type:'button', 'data-choice':key, onclick:fn};
    if (checked !== undefined) props['aria-pressed'] = String(checked);
    return el('button',props,el('span',{text:label}),el('b',{text:checked === undefined ? '›' : checked ? '✓' : '□'}));
  }
  function renderFilters() {
    const items = [];
    if (submenu) {
      items.push(el('button',{class:'menu-title',text:'‹　'+submenu,onclick:() => {submenu='';renderFilters();}}));
      for (const [key,label] of Object.entries({'':submenu === 'Animais' ? 'Todos os animais':'Todas as plantas',...groups[submenu]})) {
        items.push(filterRow(label,() => {kingdom=submenu;group=key;updateFilters();closeFilter();if(key==='mamiferos') advance('mammals');},kingdom === submenu && group === key,key || 'all-group'));
      }
    } else {
      items.push(el('strong',{class:'menu-title',text:'Filtrar'}));
      for (const [key,label] of Object.entries({unknown:'A descobrir',seen:'Descobertas',registered:'Com foto'})) {
        items.push(filterRow(label,() => {if (states.has(key)) states.delete(key); else states.add(key); updateFilters();if(key==='unknown' && states.has(key)) advance('unknown');},states.has(key),key));
      }
      for (const name of Object.keys(groups)) items.push(filterRow(name + (kingdom === name ? ' ✓':''),() => {submenu=name;renderFilters();if(name==='Animais') advance('animals');},undefined,name));
      if (kingdom || states.size) items.push(el('button',{class:'clear',text:'Limpar filtros',onclick:clearFilters}));
    }
    $('filter-popup').replaceChildren(...items);
  }
  $('filters').onclick = () => {
    if (!$('filter-popup').hidden) return closeFilter();
    $('filter-popup').hidden = false; $('filters').setAttribute('aria-expanded','true');
    document.body.classList.add('filtering'); renderFilters(); advance('filters');
  };
  document.addEventListener('click',event => {
    const path = event.composedPath();
    if (!$('filter-popup').hidden && !path.includes(document.querySelector('.toolbar')) && !path.includes($('tutorial'))) closeFilter();
  });
  $('sort').onclick = () => {
    descending = !descending;
    renderSort();
    closeFilter();renderList();advance('sort');
  };
  function renderSort() {
    $('sort').textContent = descending ? 'Raridade ↓':'Raridade ↑';
    $('sort').setAttribute('aria-label',descending ? 'Raridade, mais raras primeiro':'Raridade, mais comuns primeiro');
  }
  document.querySelectorAll('[data-tab]').forEach(button => button.onclick = () => {
    if (!dex || busy) return;
    const tab = button.dataset.tab;
    showPanel(tab);
    advance(tab === 'dex' ? 'species' : tab);
  });
  function sticker(number) {return el('img',{src:`/art/${number}.webp`,alt:'',class:'sticker'});}
  function renderExpedition() {
    const trail = dex.trails[destination], done = dex.progress[destination] || 0;
    const finished = done >= trail.stops.length;
    document.querySelectorAll('[data-trail]').forEach(pin => pin.setAttribute('aria-pressed',String(pin.dataset.trail === destination)));
    $('mission').replaceChildren(el('span',{class:'trail-symbol',text:finished?'✓':'✧'}),el('div',{},
      el('h2',{text:trail.title}),el('p',{text:finished?'Trilha concluída!':`Parada ${done+1} de ${trail.stops.length}`}),
      el('div',{class:'steps','aria-hidden':'true'},...trail.stops.map((_,i)=>el('i',{class:i<=done?'lit':''}))),
      el('strong',{text:finished?'Todas as paradas descobertas.':trail.prompts[done]})));
    $('play-trail').textContent = finished ? 'Ver na coleção':'▶　Jogar desafio';
  }
  document.querySelectorAll('[data-trail]').forEach(pin => pin.onclick=()=>{
    destination=pin.dataset.trail;renderExpedition();
    advance({caatinga:'caatinga',manguezal:'mangrove',litoral:'coast'}[destination]);
  });
  async function startTrail() {
    const trail = dex.trails[destination];
    if (dex.progress[destination] === trail.stops.length) {
      selected = trail.stops[trail.stops.length-1]; clearFilters(); returnToCollection(); return;
    }
    quiz = await api('/api/biodex/quiz',{body:{trail:destination}});
    quizTrail = destination; selected=quiz.dexNumber; renderQuiz();showPanel('quiz');
  }
  $('play-trail').onclick = () => guard(async () => {
    await startTrail();
    if (destination === 'caatinga' && location.hash === '#quiz') await advance('play');
  });
  function renderTeam() {
    const cards = dex.album.cards;
    $('album-progress').textContent = cards.length === 4 ? '✓ Álbum completo! · 4 de 4 espécies' : `${cards.length} de 4 espécies`;
    $('team-meter').value = cards.length;
    $('album-book').replaceChildren(...targets.map(number => {
      const entry = dex.entries.find(item => item.dexNumber === number);
      const filled = cards.includes(number);
      const name = {41:'Onça-pintada',36:'Tatu-peba',30:'Sagui',37:'Tamanduá-mirim'}[number];
      return el('div',{class:'slot '+(filled?'filled':'missing')},filled ? sticker(number) : window.bioDexSilhouette(entry.silhouette,number),
        el('strong',{text:filled?'✓ '+name:'Quem falta?'}));
    }));
    $('contribute').disabled = cards.length===4;
  }
  function dialog(title,...items) {
    $('dialog-title').textContent=title; $('dialog-content').replaceChildren(...items);
    if (!$('team-dialog').open) $('team-dialog').showModal();
  }
  $('dismiss').onclick=()=>$('team-dialog').close();
  $('contribute').onclick = () => {
    const choices = dex.entries.filter(item => targets.includes(item.dexNumber) && item.state!=='unknown' && !dex.album.cards.includes(item.dexNumber));
    dialog('Escolha uma carta',...(choices.length ? choices.map(entry => el('button',{class:'pick-card','data-sticker':entry.dexNumber,text:entry.name,onclick:()=>guard(async()=>{
      await api('/api/biodex/album',{body:{number:entry.dexNumber}});await refresh();renderTeam();$('team-dialog').close();toast('✓ Carta colada no álbum!');
      if (entry.dexNumber === 37) await advance('paste');
    })})) : [el('p',{text:'Descubra um dos mamíferos que faltam para colar sua carta.'}),el('button',{class:'gold',text:'Buscar mamíferos',onclick:()=>{
      states.clear();states.add('unknown');kingdom='Animais';group='mamiferos';updateFilters();showPanel('dex');
    }})]));
    advance('contribute');
  };
  function showMembers() {
    const {room,member,members,code}=dex.album;
    const bits = mask => [1,2,4,8].filter(bit=>bit & mask).length;
    const share = el('textarea',{readonly:'','aria-label':'Código para compartilhar',rows:'2'});
    share.value=code;share.onclick=()=>share.select();
    const input=el('textarea',{id:'received-code','aria-label':'Código recebido',placeholder:'Cole o código recebido',rows:'2'});
    const feedback=el('p',{role:'status'});
    const apply = async (join=false) => {
      try {
        const result=await api('/api/biodex/album',{body:{code:input.value,join}});
        if (result.confirm) {
          dialog('Entrar nessa turma?',el('p',{text:'Suas cartas pessoais continuam com você.'}),
            el('button',{class:'gold',text:'Entrar na turma',onclick:()=>guard(()=>apply(true))}),
            el('button',{class:'outline',text:'Cancelar',onclick:showMembers}));return;
        }
        await refresh();renderTeam();showMembers();toast('✓ Álbum atualizado');
      } catch(error){feedback.textContent=error.message;toast(error.message);}
    };
    dialog('Ver turma',el('strong',{text:'Guardiões da Caatinga · '+room.toUpperCase()}),
      el('ul',{class:'members'},...Object.entries(members).map(([id,mask])=>el('li',{text:`${id===member?'Você':'Explorador '+id.slice(-4).toUpperCase()} · ${bits(mask)} carta(s)` }))),
      el('p',{text:'Envie este código para convidar alguém ou atualizar o álbum em outro aparelho.'}),share,
      el('button',{id:'copy-code',class:'outline',text:'Copiar código',onclick:async()=>{
        try {
          if(android) await mobile.copyCode(code); else await navigator.clipboard.writeText(code);
          toast('Código copiado');
          await advance('copy');
        } catch {share.focus();share.select();feedback.textContent='Selecione e copie o código acima.';}
      }}),input,el('button',{class:'gold',text:'Usar código',onclick:()=>guard(()=>apply())}),feedback);
  }
  $('members').onclick=()=>{showMembers();advance('members');};
  window.bioDexBack = () => {
    tutorial?.draw();
    if ($('team-dialog').open) {$('team-dialog').close();return true;}
    if (!$('filter-popup').hidden) {if(submenu){submenu='';renderFilters();}else closeFilter();return true;}
    if (location.hash === '#dex') return false;
    if ((location.hash === '#quiz' || location.hash === '#entry') && quizTrail) {showPanel('exp');advance('trailBack');} else returnToCollection();
    return true;
  };
  document.addEventListener('keydown',event => {if(event.key==='Escape' && !$('filter-popup').hidden) window.bioDexBack();});
  // ---------- Registrar ----------
  let configured = false;
  let prepared = null;
  let previewUrl = null;
  let capture = null;
  let photoGeneration = 0;
  async function checkProvider() {
    try {
      const health = await api('/api/health');
      configured = ['configured', 'simulated'].includes(health.identification);
      $('demo-banner').hidden = health.identification !== 'simulated';
      $('provider').textContent = health.message ?? ({
        configured: 'Identificação por foto ativa (iNaturalist).',
        simulated: 'Demonstração simulada. As sugestões seguem uma fila fixa e a foto fica neste computador.',
        not_configured: 'Identificação por foto sem configuração. O quiz continua disponível.',
      })[health.identification];
      $('photo-privacy').hidden = health.identification === 'simulated';
    } catch {
      configured = false;
      $('provider').textContent = 'Não foi possível verificar o serviço de identificação.';
    }
    $('identify').textContent = configured ? 'Identificar' : 'Identificação indisponível';
    syncCapture();
    if (configured) await advance('token');
    if (!configured && ['photo','identify'].includes(tutorial?.step)) await tutorial.resume();
    tutorial?.draw();
  }
  function syncCapture() { $('identify').disabled = busy || !configured || !prepared; }
  $('photo').addEventListener('change', () => preparePhoto($('photo').files[0]));
  if (android) $('photo').addEventListener('click', event => {
    event.preventDefault();
    guard(async () => {
      const file = await mobile.choosePhoto();
      if (file) { await preparePhoto(file); if (prepared) await advance('photo'); }
      else $('capture-status').textContent = 'Escolha cancelada. Você pode tentar de novo.';
    }).finally(syncCapture);
  });
  async function preparePhoto(file) {
    prepared = null; capture = null; $('candidates-panel').hidden = true; $('reveal').hidden = true; syncCapture();
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { $('capture-status').textContent = 'Escolha uma imagem JPEG, PNG ou WebP.'; return; }
    if (file.size > 10 * 1024 * 1024) { $('capture-status').textContent = 'A foto passa de 10 MiB.'; return; }
    let bitmap;
    try {
      // Recria os pixels: remove metadados como coordenadas antes do envio.
      bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
      const canvas = el('canvas'); canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      prepared = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.9));
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      previewUrl = URL.createObjectURL(prepared);
      $('photo-preview').src = previewUrl; $('photo-preview').hidden = false; $('drop-text').hidden = true;
      $('capture-status').textContent = 'Foto pronta para prévia.';
    } catch { $('capture-status').textContent = 'Não foi possível abrir a imagem.'; }
    finally { bitmap?.close(); syncCapture(); }
  }
  $('capture-form').addEventListener('submit', event => {
    event.preventDefault();
    guard(async () => {
      syncCapture();
      const generation = photoGeneration;
      $('capture-status').textContent = 'Buscando sugestões…';
      try {
        const result = await api('/api/biodex/captures', { raw: prepared });
        if (generation !== photoGeneration) return;
        capture = result;
      } catch (error) {
        if (generation !== photoGeneration) return;
        $('capture-status').textContent = error.message; await checkProvider(); throw error;
      }
      $('capture-status').textContent = capture.candidates.length ? '' : 'Nenhuma sugestão. Tente uma foto mais próxima e nítida.';
      renderCandidates();
      if (capture.candidates.length) await advance('identify');
    }).finally(syncCapture);
  });
  function renderCandidates() {
    $('simulated-result').hidden = $('demo-banner').hidden && capture.source !== 'simulated';
    const best = Math.max(...capture.candidates.map(candidate => candidate.score), 1);
    $('candidates').replaceChildren(...capture.candidates.map(candidate => {
      const badge = candidate.inBiodex
        ? el('span', { class: `badge ${candidate.alreadyRegistered ? 'done' : 'in'}`, text: candidate.alreadyRegistered ? `Na BioDex · Registrada · Nº ${pad(candidate.dexNumber)}` : `Na BioDex · Nº ${pad(candidate.dexNumber)}` })
        : el('span', { class: 'badge out', text: 'Fora da BioDex' });
      return el('label', { class: 'candidate' },
        el('input', { type: 'radio', name: 'candidate', value: String(candidate.index), 'aria-label': `${candidate.commonName ?? candidate.scientificName} (${candidate.scientificName})${candidate.inBiodex ? ', está na BioDex' : ', fora da BioDex'}`, onchange: () => { $('confirm').disabled = false; } }),
        el('span', {}, el('strong', { text: candidate.commonName ?? candidate.scientificName }), el('em', { text: candidate.scientificName }),
          el('span', { class: 'candidate-description', text: candidate.description }),
          el('span', { class: 'score', title: 'Força relativa da sugestão' }, el('i', { style: `width:${Math.round(candidate.score / best * 100)}%` }))),
        badge);
    }));
    $('confirm').disabled = true;
    $('candidates-panel').hidden = !capture.candidates.length;
  }
  $('discard').addEventListener('click', () => { capture = null; $('candidates-panel').hidden = true; $('capture-status').textContent = 'Sem problema. Tente outra foto.'; });
  $('confirm').addEventListener('click', () => guard(async () => {
    const choice = document.querySelector('input[name=candidate]:checked');
    if (!choice || !capture) return;
    const result = await api(`/api/biodex/captures/${capture.captureId}/confirm`, { body: { index: Number(choice.value) } });
    const photoUrl = android ? previewUrl : capture.photoUrl;
    capture = null; $('candidates-panel').hidden = true;
    const reveal = $('reveal'); reveal.hidden = false;
    reveal.classList.remove('reveal'); void reveal.offsetWidth; reveal.classList.add('reveal');
    if (result.result === 'registered') {
      selected = result.entry.dexNumber;
      reveal.replaceChildren(el('span', { class: 'eyebrow', text: `NOVO REGISTRO · Nº ${pad(result.entry.dexNumber)}` }), el('img', { src: photoUrl, alt: `Sua foto de ${result.entry.name}` }),
        el('h3', { text: `${result.entry.name} revelada!` }), el('span', { class: `rarity ${result.entry.rarity}`, text: result.entry.rarityLabel }),
        el('p', { class: 'xp', text: `+${result.earnedXp} XP` }), el('button', { class: 'capture', type: 'button', text: 'Ver na BioDex', onclick: () => { selected = result.entry.dexNumber; renderViewer(result.entry); showPanel('entry'); } }));
    } else if (result.result === 'already_registered') {
      reveal.replaceChildren(el('h3', { text: `${result.entry.name} já está na sua BioDex` }), el('p', { text: 'Continue explorando para encontrar espécies novas.' }));
    } else {
      reveal.replaceChildren(el('span', { class: 'eyebrow', text: 'Fora da BioDex' }), el('img', { src: photoUrl, alt: 'Sua foto' }),
        el('h3', { text: result.extra.commonName ?? result.extra.scientificName }), el('p', { text: `${result.extra.scientificName} ainda não faz parte desta BioDex. Guardamos sua descoberta para futuras versões da BioDex regional.` }),
        el('p', { class: 'xp', text: result.earnedXp ? `+${result.earnedXp} XP` : 'Espécie já anotada antes: sem XP extra.' }));
    }
    $('photo').value = ''; prepared = null; $('photo-preview').hidden = true; $('drop-text').hidden = false; syncCapture();
    await refresh();
    if (result.earnedXp) toast(`+${result.earnedXp} XP`);
  }));
  function renderExtras() {
    $('extras').replaceChildren(...(dex.extras.length ? dex.extras.map(extra => el('li', {}, el('img', { src: extra.photoUrl, alt: '' }),
      el('span', {}, el('strong', { text: extra.commonName ?? extra.scientificName }), el('br'), el('em', { text: `${extra.scientificName} · ${extra.count} registro(s)` }))))
      : [el('li', { class: 'note', text: 'Nada por aqui ainda.' })]));
  }

  // ---------- Quiz ----------
  let quiz = null;
  function renderQuiz() {
    $('quiz-clue').hidden = false;
    $('quiz-meta').textContent = `Que espécie é essa?`;
    $('quiz-rarity').textContent = quiz.rarityLabel; $('quiz-rarity').className = `rarity ${quiz.rarity}`;
    $('quiz-number').textContent = `Nº ${pad(quiz.dexNumber)}`;
    $('quiz-art').replaceChildren(window.bioDexSilhouette(quiz.silhouette, quiz.dexNumber));
    $('quiz-clues').replaceChildren(...quiz.clues.map(clue => el('li', {}, el('b', { text: clue.label }), clue.text)));
    $('quiz-clue').disabled = !quiz.remainingClues;
    $('quiz-clue').textContent = quiz.remainingClues ? `Pedir uma pista` : 'Sem mais pistas';
    $('quiz-xp').textContent = `Vale ${quiz.potentialXp} XP`;
    $('quiz-options').replaceChildren(...quiz.options.map(option => el('button', { type: 'button', text: option, onclick: () => guard(() => answer(option)) })));
  }
  async function answer(option) {
    const result = await api(`/api/biodex/quiz/${quiz.id}/answer`, { body: { option } });
    if (!result.correct) { quiz = result.quiz; renderQuiz(); toast('Ainda não! Leia outra pista.'); return; }
    selected = result.entry.dexNumber;
    quiz = null;
    await refresh();
    renderViewer(result.entry, result.earnedXp);
    showPanel('entry');
    if (result.trail) {
      destination=result.trail;
      $('reward').textContent = `✓ Parada concluída!  +${result.earnedXp} XP`;
      $('viewer-detail').prepend(el('button',{class:'gold',text:'Voltar à trilha',onclick:()=>{showPanel('exp');advance('trailBack');}}));
    }
    if (!result.trail) toast(`Você descobriu ${result.entry.name}! +${result.earnedXp} XP`);
    if (result.trail === 'caatinga') await advance('trailAnswer');
    else if (!result.trail && selected === 37) {
      if (tutorial?.step === 'clue') await advance('clue');
      await advance('answer');
    }
  }
  $('quiz-clue').addEventListener('click', () => guard(async () => {
    quiz = await api(`/api/biodex/quiz/${quiz.id}/clue`, { method: 'POST' }); renderQuiz();
    if (quiz.dexNumber === 37 && !quizTrail) await advance('clue');
  }));
  // ---------- Início ----------
  function tutorialContext() {
    const entry = dex.entries.find(item => item.dexNumber === 37);
    return {known:entry.state !== 'unknown', pasted:dex.album.cards.includes(37),
      trailDone:dex.progress.caatinga || 0, trailLength:dex.trails.caatinga.stops.length,
      noClues:quiz?.dexNumber === 37 && quiz.remainingClues === 0,
      configured, prepared:!!prepared, compared:!!capture?.candidates.length, online:navigator.onLine,
      rightQuiz:!quizTrail && quiz?.dexNumber === 37, rightTrail:destination === 'caatinga',
      trailQuiz:quizTrail === 'caatinga', simulated:!$('simulated-result').hidden, descending};
  }
  function discardTutorialPhoto() {
    photoGeneration++;
    capture = null; prepared = null; mobile.discardPhoto();
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = null;
    $('photo-preview').removeAttribute('src'); $('photo-preview').hidden = true;
    $('candidates').replaceChildren(); $('candidates-panel').hidden = true;
    $('capture-status').textContent = ''; $('drop-text').hidden = false; $('photo').value = ''; syncCapture();
  }
  async function restoreTutorial(step, savedOrder) {
    const entry = dex.entries.find(item => item.dexNumber === 37);
    if (typeof savedOrder === 'boolean') { descending=savedOrder; renderSort(); }
    if (['unknown','animals','mammals','sort','card'].includes(step)) {
      showPanel('dex'); clearFilters();
      if (step !== 'unknown' && !(step === 'card' && entry.state !== 'unknown')) states.add('unknown');
      if (step === 'sort' || step === 'card') {kingdom='Animais'; group='mamiferos';}
      updateFilters();
      if (['unknown','animals','mammals'].includes(step)) {
        submenu = step === 'mammals' ? 'Animais' : '';
        $('filter-popup').hidden = false; $('filters').setAttribute('aria-expanded','true');
        document.body.classList.add('filtering'); renderFilters();
      }
    } else if (['clue','answer','collection'].includes(step)) {
      await openEntry(entry);
      if (step === 'clue' && !quiz?.remainingClues) await advance('clue');
    } else if (['caatinga','play','trailAnswer','mangrove','coast','team'].includes(step)) {
      destination = step === 'team' ? 'litoral' : step === 'coast' ? 'manguezal' : 'caatinga';
      showPanel('exp');
      if (step === 'trailAnswer') await startTrail();
    } else if (['contribute','paste','members','copy','received','species'].includes(step)) {
      showPanel('team');
      if (step === 'paste') $('contribute').click();
      if (['copy','received'].includes(step)) showMembers();
    } else if (['connection','token','photo','identify','compare'].includes(step)) {
      showPanel('register');
    } else {
      showPanel('dex'); clearFilters();
      if (step === 'exp' && entry.state !== 'unknown') {
        selected = 37; renderList();
        document.querySelector('[data-card="37"]').scrollIntoView({block:'center'});
      }
    }
  }
  guard(async () => {
    if (android) {
      const { openMobile } = await import('/src/app/mobile.mjs');
      mobile = await openMobile();
      const guide = mobile.personal ? await import('/src/app/tutorial.mjs') : null;
      $('profile').hidden = false;
      $('profile').onclick = () => guard(async () => { await advance('profile'); await mobile.openProfile(); });
      $('photo-connection').hidden = false;
      $('photo-connection').onclick = () => guard(async () => { await advance('connection'); await mobile.openConnection(); });
      window.addEventListener('biodex-provider', checkProvider);
      await checkProvider();
      await refresh();
      showPanel('dex');
      if (guide) {
        tutorial = guide.createTutorial({saved:mobile.tutorial, save:mobile.saveTutorial, context:tutorialContext,
          restore:restoreTutorial, configure:mobile.openConnection, discardPhoto:discardTutorialPhoto, report:error=>toast(error.message)});
        await tutorial.resume();
      }
      return;
    }
    if (sessionId) {
      try { await refresh(); } catch (error) { if (![401, 404].includes(error.status)) throw error; sessionId = null; }
    }
    if (!sessionId) {
      ({ sessionId } = await api('/api/biodex/sessions', { method: 'POST' }));
      localStorage.setItem(SESSION_KEY, sessionId);
      await refresh();
    }
    await checkProvider();
    showPanel(location.hash === '#register' ? 'register' : 'dex');
  });
})();
