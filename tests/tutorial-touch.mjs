// Executar com Node, Playwright disponível no NODE_PATH e Chrome instalado.
// A página e o jogo são os do APK. A ponte nativa e os serviços externos são dublês.
import assert from 'node:assert/strict';
import {readFile, mkdir} from 'node:fs/promises';
import {extname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const {chromium} = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../',import.meta.url));
const origin = 'https://appassets.androidplatform.net';
const browser = await chromium.launch({channel:'chrome'});
const context = await browser.newContext({viewport:{width:360,height:740}, isMobile:true, hasTouch:true, locale:'pt-BR'});
const evidence = process.argv[2];
try {
  if (evidence) await mkdir(evidence,{recursive:true});
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await context.route('**/*',async route => {
    const url = new URL(route.request().url());
    assert.equal(url.origin,origin);
    const path = url.pathname.slice(1);
    const file = resolve(root,/^(src|content)\//.test(path) ? path : 'src/app/'+path);
    const type = {'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.webp':'image/webp'}[extname(file)];
    await route.fulfill({contentType:type,body:await readFile(file)});
  });
  await context.addInitScript(() => {
    const profile = sessionStorage.getItem('owner') || 'visitante';
    window.BioDexAndroid = {call(id,action,raw) {
      const args = JSON.parse(raw);
      const record = JSON.parse(localStorage.getItem(profile) || '{"state":[],"revision":0}');
      let result;
      switch(action) {
        case 'load': result={...record,personal:true}; break;
        case 'save':
          if (args.revision !== record.revision) throw Error('Conflito de gravação');
          result=record.revision+1;
          localStorage.setItem(profile,JSON.stringify({state:args.state,revision:result})); break;
        case 'profile': case 'connection': case 'copyCode':
          window.lastNative=action; break;
        case 'health': {
          const status=sessionStorage.getItem('provider');
          result=status==='simulated' ? {identification:'simulated',message:'Demonstração simulada'} :
            {identification:'not_configured',message:status || 'Token ausente'};
          break;
        }
        case 'choose': {
          if (!window.useFixture) { result=null; break; }
          const canvas=document.createElement('canvas'); canvas.width=32; canvas.height=32;
          result=canvas.toDataURL('image/jpeg').split(',')[1]; break;
        }
        case 'identify':
          result={source:'simulated',candidates:[
            {scientificName:'Pitangus sulphuratus',rank:'species',score:90},
            {scientificName:'Felis',rank:'genus',score:40}]}; break;
        case 'match': window.bioDexReply(id,false,'GBIF simulado indisponível'); return;
        default: throw Error('Ação inesperada '+action);
      }
      window.bioDexReply(id,true,result);
    }};
  });
  const tap = selector => page.locator(selector).tap();
  const step = name => page.waitForFunction(name => document.querySelector('#tutorial')?.dataset.step===name,name);
  const text = selector => page.locator(selector).innerText();
  const snap = async name => {if(evidence) await page.screenshot({path:join(evidence,name+'.png')});};
  const provider = status => page.evaluate(status=>{
    sessionStorage.setItem('provider',status); window.dispatchEvent(new Event('biodex-provider'));
  },status);
  const guided = async (name, selector, next) => {await step(name); await tap(selector); await step(next);};
  await page.goto(origin+'/index.html');
  await step('welcome'); await snap('01-primeira-abertura');
  await tap('#tutorial-skip'); await step('done'); await page.reload(); await step('done');
  const replay = () => page.evaluate(()=>window.dispatchEvent(new Event('biodex-replay')));
  await replay(); await step('welcome');
  await context.setOffline(true);
  await guided('welcome','#tutorial-action','profile');
  await guided('profile','#profile','filters');
  assert.equal(await page.evaluate(()=>window.lastNative),'profile');
  await guided('filters','#filters','unknown');
  await guided('unknown','[data-choice=unknown]','animals');
  await guided('animals','[data-choice=Animais]','mammals');
  assert.equal(await page.evaluate(()=>window.bioDexBack()),true);
  await page.getByRole('button',{name:'Retomar passo'}).tap();
  await guided('mammals','[data-choice=mamiferos]','sort');
  await guided('sort','#sort','card');
  await page.reload(); await step('card');
  assert.match(await text('#sort'),/↑/);
  assert.match(await text('[data-card="37"]'),/Que espécie/);
  await snap('02-carta-037');
  await guided('card','[data-card="37"]','clue');
  await guided('clue','#quiz-clue','answer');
  const wrong=page.locator('#quiz-options button').filter({hasNotText:'Tamanduá-mirim'}).first();
  await wrong.tap(); await page.waitForFunction(()=>document.querySelectorAll('#quiz-options button').length===3);
  assert.match(await text('#toast'),/Ainda não/);
  await page.reload(); await step('answer');
  assert.equal(await page.locator('#quiz-clues li').count(),2);
  assert.equal(await page.locator('#quiz-options button').count(),3);
  await page.getByRole('button',{name:'Tamanduá-mirim',exact:true}).tap(); await step('collection');
  const xp = await text('#xp'); assert.match(xp,/^[1-9]/);
  await snap('03-descoberta');
  await guided('collection','#return-entry','exp');
  assert.equal(await page.locator('[data-card="37"]').getAttribute('aria-current'),'true');
  await guided('exp','[data-tab=exp]','caatinga');
  await guided('caatinga','[data-trail=caatinga]','play');
  await guided('play','#play-trail','trailAnswer'); assert.match(await text('#quiz-xp'),/0 XP/);
  await page.getByRole('button',{name:'Tamanduá-mirim',exact:true}).tap(); await step('trailBack');
  assert.equal(await text('#xp'),xp);
  await guided('trailBack','#viewer-detail .gold','mangrove'); assert.match(await text('#mission'),/Parada 2 de 3/);
  await guided('mangrove','[data-trail=manguezal]','coast');
  await guided('coast','[data-trail=litoral]','team');
  await guided('team','[data-tab=team]','contribute');
  await guided('contribute','#contribute','paste');
  await guided('paste','[data-sticker="37"]','members'); assert.equal(await page.locator('.slot.filled').count(),1);
  await guided('members','#members','copy');
  await guided('copy','#copy-code','received'); await snap('04-turma');
  await guided('received','#tutorial-action','species');
  await guided('species','[data-tab=dex]','register');
  await guided('register','#open-register','connection');
  await guided('connection','#tutorial-action','token');
  assert.equal(await page.evaluate(()=>window.lastNative),'connection');
  await context.setOffline(false);
  await page.reload(); await step('token'); assert.match(page.url(),/#register$/);
  for (const message of ['Token inválido (simulação)','Token expirado (simulação)']) {
    await provider(message); await page.getByText(message,{exact:true}).waitFor(); await step('token');
    await tap('#tutorial-action');
  }
  await provider('simulated'); await step('photo'); assert.match(await text('#demo-banner'),/simulad/i);
  await tap('label.drop'); await page.getByText('Escolha cancelada.',{exact:false}).waitFor(); await step('photo');
  await page.evaluate(()=>{window.useFixture=true;});
  await guided('photo','label.drop','identify'); assert.equal(await page.locator('#photo-preview').isVisible(),true);
  await guided('identify','#identify','compare'); assert.equal(await page.locator('.candidate').count(),2);
  assert.match(await text('#candidates'),/Na BioDex/); assert.match(await text('#candidates'),/Fora da BioDex/);
  await snap('05-foto-simulada');
  await guided('compare','#tutorial-action','finish'); assert.match(page.url(),/#dex$/);
  await guided('finish','#tutorial-action','done'); assert.equal(await text('#xp'),xp);
  await page.evaluate(()=>{sessionStorage.setItem('owner','segundo');});
  await page.reload(); await step('welcome'); assert.equal(await text('#xp'),'0 XP');
  await page.evaluate(()=>{
    const old=JSON.parse(localStorage.getItem('visitante')); delete old.state[0][1].tutorial;
    localStorage.setItem('antigo',JSON.stringify(old)); sessionStorage.setItem('owner','antigo');
  });
  await page.reload(); await step('welcome'); assert.equal(await text('#xp'),xp);
  await tap('#tutorial-action'); await step('profile');
  for (const next of ['filters','unknown','animals','mammals','sort','card']) {
    await tap('#tutorial-skip'); await step(next);
  }
  await guided('card','[data-card="37"]','collection');
  await guided('collection','#return-entry','exp');
  await guided('exp','[data-tab=exp]','caatinga');
  await guided('caatinga','[data-trail=caatinga]','play');
  await guided('play','#tutorial-skip','mangrove');
  await guided('mangrove','#tutorial-skip','coast'); await guided('coast','#tutorial-skip','team');
  await guided('team','[data-tab=team]','members');
  await guided('members','#members','copy'); await guided('copy','#tutorial-skip','received');
  await guided('received','#tutorial-action','species'); await guided('species','[data-tab=dex]','register');
  await guided('register','#open-register','connection');
  await guided('connection','#tutorial-skip','finish'); await guided('finish','#tutorial-action','done');
  assert.equal(await text('#xp'),xp);
  assert.deepEqual(errors,[]);
  console.log('PASS · Toque 360 × 740 · instalação limpa simulada, offline, pista, erro, retomada, XP, treino, trilhas, álbum, foto, pular, rever e perfil antigo.');
} finally { await browser.close(); }
