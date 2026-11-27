(() => {
  const element = id => document.getElementById(id);
  let configured = false;
  let busy = false;
  let prepared = null;
  let previewUrl = null;
  let revision = 0;
  function status(text) { element('photo-message').textContent = text; }
  function controls() {
    element('recognize').disabled = busy || !configured || !prepared;
    element('photo').disabled = busy;
  }
  async function checkProvider() {
    try {
      const response = await fetch('/api/health');
      if (!response.ok) throw new Error();
      const health = await response.json();
      configured = health.identification === 'configured';
      element('photo-provider').textContent = configured
        ? 'iNaturalist configurado. Selecione uma imagem para consultar sugestões.'
        : 'Reconhecimento aguardando autenticação do iNaturalist. Configure o acesso local para ativar o envio. O jogo de pistas continua disponível.';
    } catch { element('photo-provider').textContent = 'Não foi possível verificar a conexão com o servidor.'; }
    controls();
  }
  element('photo').addEventListener('change', async () => {
    const current = ++revision;
    prepared = null;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    element('photo-preview').hidden = true;
    element('photo-candidates').replaceChildren();
    controls();
    const file = element('photo').files[0];
    if (!file) { status(''); return; }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { status('Escolha uma imagem JPEG, PNG ou WebP.'); return; }
    if (file.size > 10 * 1024 * 1024) { status('A foto excede o limite de 10 MiB.'); return; }
    status('Preparando foto…');
    let bitmap;
    try {
      // Recria os pixels para remover metadados como coordenadas EXIF antes do envio.
      bitmap = await createImageBitmap(file);
      if (current !== revision) return;
      const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.9));
      if (current !== revision) return;
      if (!blob) throw new Error();
      prepared = blob;
      previewUrl = URL.createObjectURL(blob);
      element('photo-preview').src = previewUrl;
      element('photo-preview').hidden = false;
      status('Foto pronta. Clique em reconhecer para enviar.');
    } catch { if (current === revision) status('Não foi possível abrir a imagem. Escolha outra foto.'); }
    finally { bitmap?.close(); controls(); }
  });
  element('photo-form').addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || !configured || !prepared) return;
    busy = true; controls();
    element('photo-candidates').replaceChildren();
    status('Analisando imagem no iNaturalist…');
    try {
      const response = await fetch('/api/identification', { method: 'POST', headers: { 'Content-Type': prepared.type }, body: prepared, signal: AbortSignal.timeout(90_000) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? 'Não foi possível reconhecer esta foto.');
      if (!Array.isArray(result.candidates)) throw new Error('O serviço retornou uma resposta inesperada.');
      status(result.candidates.length ? 'Sugestões automáticas: compare as características antes de escolher.' : 'Nenhuma sugestão encontrada. Tente outra foto com mais detalhes.');
      for (const candidate of result.candidates) {
        const card = document.createElement('article'); card.className = 'card';
        const title = document.createElement('h3'); title.textContent = candidate.commonName ?? candidate.scientificName;
        const name = document.createElement('p'); name.textContent = candidate.scientificName;
        const mapping = document.createElement('p'); mapping.className = 'note';
        mapping.textContent = candidate.taxonomy?.state === 'matched' ? `GBIF: ${candidate.taxonomy.acceptedName}` : 'Correspondência taxonômica ainda não confirmada.';
        const source = document.createElement('a'); source.textContent = 'Ver táxon no iNaturalist'; source.target = '_blank'; source.rel = 'noopener noreferrer';
        // Não usar URLs arbitrárias retornadas por terceiros.
        source.href = `https://www.inaturalist.org/taxa/${encodeURIComponent(candidate.externalId)}`;
        const choose = document.createElement('button'); choose.type = 'button'; choose.className = 'secondary'; choose.textContent = 'Usar como hipótese';
        choose.addEventListener('click', () => {
          if (element('guess-form').hidden) { status('Inicie uma rodada disponível para registrar sua hipótese.'); return; }
          element('answer').value = candidate.scientificName;
          element('answer').focus();
          element('message').textContent = 'Sugestão preenchida. Você pode editar e confirmar sua hipótese.';
        });
        card.append(title, name, mapping, source, document.createElement('br'), choose);
        element('photo-candidates').append(card);
      }
    } catch (error) {
      status(error.name === 'TimeoutError' ? 'A consulta demorou demais. Tente novamente.' : error.message);
    } finally { busy = false; controls(); }
  });
  checkProvider();
})();
