import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {initializeTestEnvironment} from '@firebase/rules-unit-testing';
import {ref,set,get} from 'firebase/database';
import {seedSchedule,seedPlayers} from '../src/seed.js';
import {teamFixtures} from '../src/matchday.js';

const repo=fileURLToPath(new URL('../',import.meta.url));
const artifacts=process.env.VERIFICATION_ARTIFACTS || path.join(repo,'verification/artifacts');
await fs.mkdir(artifacts,{recursive:true});
const coachId='YLwmcJsGGTU766nGzLJTztJaZZT2', projectId='demo-joga-bonito';
const fixtures=teamFixtures(seedSchedule), first=fixtures[0], second=fixtures[1];
const photos=['14-taffarel','10-cafu','15-thiago-silva','04-socrates','05-romario','06-ronaldo','01-pele','09-roberto-carlos','12-neymar','02-garrincha','03-zico','11-kaka','13-dida','08-rivaldo'];
const playersWithPortraits=seedPlayers.map((p,i)=>({...p,photo:'./assets/avatars/'+photos[i]+'.jpg'}));
const responses=Object.fromEntries(Array.from({length:7},(_,i)=>[i+1,'going']));responses[8]='no';responses[9]='maybe';
const env=await initializeTestEnvironment({projectId:projectId+'-default-rtdb',database:{host:'127.0.0.1',port:9000}});
const password='demo-test-only-123';
async function createUser(localId,email){
  const r=await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/'+projectId+'/accounts',{
    method:'POST',headers:{Authorization:'Bearer owner','Content-Type':'application/json'},body:JSON.stringify({localId,email,password})
  });assert.equal(r.status,200,await r.text());
}
await createUser(coachId,'coach@example.test');
await createUser('player1','player@example.test');
await env.withSecurityRulesDisabled(async context=>set(ref(context.database(),'jogaBonitoFA'),{
  scheduleData:seedSchedule,players:playersWithPortraits,userPlayers:{player1:'1'},rsvpsByMatch:{[first.id]:responses,[second.id]:responses}
}));
const server=http.createServer(async(req,res)=>{
  try {
    const file=path.resolve(repo,'.'+new URL(req.url,'http://localhost').pathname.replace(/^\/$/,'/index.html'));
    if(!file.startsWith(repo)||file.includes('node_modules')){res.writeHead(404).end();return;}
    const body=await fs.readFile(file);
    res.writeHead(200,{'Content-Type':file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':file.endsWith('.jpg')?'image/jpeg':file.endsWith('.png')?'image/png':'text/html'}).end(body);
  } catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const appURL='http://127.0.0.1:'+server.address().port+'/?emulator=1';
const browser=await chromium.launch({headless:true,executablePath:process.env.BROWSER_EXECUTABLE||undefined,args:['--disable-dev-shm-usage']});
const errors=[],productionRequests=[];
async function createContext(viewport){
  const context=await browser.newContext({viewport,acceptDownloads:true});
  // exact version of SDK from npm mirrors the CDN modules, eliminating external CDN/certificate noise.
  await context.route('https://www.gstatic.com/firebasejs/10.8.0/firebase-*.js',async route=>{
    const name=new URL(route.request().url()).pathname.split('/').at(-1);
    const body=await fs.readFile(path.join(repo,'node_modules/firebase',name));
    await route.fulfill({body,contentType:'text/javascript',headers:{'Access-Control-Allow-Origin':'*'}});
  });
  await context.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(url.hostname==='127.0.0.1'||url.hostname==='localhost'||url.hostname==='www.gstatic.com')return route.fallback();
    if(/firebaseio|firebaseapp|googleapis/.test(url.hostname)&&!url.hostname.includes('fonts.'))productionRequests.push(url.hostname);
    await route.abort();
  });
  const page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(appURL,{waitUntil:'domcontentloaded'});
  await page.locator('#matchday-content').getByText('Starting seven').waitFor();
  await page.waitForFunction(()=>document.getElementById('team-shield')?.naturalWidth===640&&document.querySelector('[data-team-shield]')?.naturalWidth===640);
  await page.waitForFunction(()=>document.getElementById('user-role-indicator').textContent.includes('Guest'));
  await page.locator('#matchday-select').selectOption(first.id);
  await page.locator('#matchday-content').getByText('Seven confirmed').waitFor();
  return {context,page};
}
async function login(page,email){
  await page.locator('#admin-auth-btn').click();
  assert.equal(await page.locator('#modal-admin-pin .app-dialog').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(254, 221, 0)');
  await page.locator('#admin-email-input').fill(email);
  await page.locator('#admin-pin-input').fill(password);
  await page.locator('#login-submit-btn').click();
}
async function noPageOverflow(page,label){
  const dimensions=await page.evaluate(()=>({viewport:window.innerWidth,width:document.documentElement.scrollWidth}));
  if(dimensions.width>dimensions.viewport+1)console.error('overflow candidates',await page.evaluate(()=>[...document.querySelectorAll('body *')].filter(el=>el.getBoundingClientRect().right>innerWidth+1).slice(0,12).map(el=>[el.tagName,el.id,el.className?.toString(),Math.round(el.getBoundingClientRect().right)])));
  assert.ok(dimensions.width<=dimensions.viewport+1,`${label}: page overflows ${JSON.stringify(dimensions)}`);
}
// The approved national-colors theme must cover every tab without changing
// navigation, pitch or interactive status contrast.
async function checkBrazilTheme(page,viewportLabel){
  const colors=await page.evaluate(()=>({body:getComputedStyle(document.body).backgroundColor,nav:getComputedStyle(document.querySelector('header')).backgroundColor}));
  assert.deepEqual(colors,{body:'rgb(0, 156, 59)',nav:'rgb(11, 19, 43)'});
  const tabs={dashboard:'#matchday-content > div:first-child',schedule:'#view-schedule > div:first-child',standings:'#view-standings > div:first-child',roster:'#view-roster > div:first-child',tactics:'#view-tactics > div:first-child',hub:'#view-hub > div:first-child',analytics:'#analytics-content > div:first-child > div:first-child'};
  for(const [tab,selector] of Object.entries(tabs)){
    await page.evaluate(tab=>window.switchTab(tab),tab);
    const surface=page.locator(selector);await surface.waitFor();
    assert.equal(await surface.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(254, 221, 0)',tab+' primary card must be yellow');
    if(tab==='dashboard'){
      const counters=page.locator('#matchday-content > div:first-child .grid.grid-cols-2 > div');
      assert.equal(await counters.count(),4);
      assert.ok(await counters.evaluateAll(els=>els.every(el=>getComputedStyle(el).backgroundColor==='rgb(255, 245, 181)')));
    }
    if(tab==='schedule'){
      const kickoff=page.locator('#schedule-container span.bg-slate-900').first();
      assert.equal(await kickoff.evaluate(el=>getComputedStyle(el).color),'rgb(255, 255, 255)');
    }
    await noPageOverflow(page,viewportLabel+' '+tab);
    await page.screenshot({path:path.join(artifacts,viewportLabel+'-theme-'+tab+'.png'),animations:'disabled'});
  }
  await page.evaluate(()=>window.switchTab('tactics'));
  assert.equal(await page.locator('#tactical-pitch').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(6, 95, 70)');
  await page.evaluate(()=>window.switchTab('dashboard'));
}
async function png(page,name){
  const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export PNG'}).click()]);
  assert.match(download.suggestedFilename(),/\.png$/);
  const dest=path.join(artifacts,name);await download.saveAs(dest);
  const bytes=await fs.readFile(dest);assert.deepEqual([...bytes.subarray(0,8)],[137,80,78,71,13,10,26,10]);
  assert.equal(bytes.readUInt32BE(16),1080);assert.equal(bytes.readUInt32BE(20),1350);assert.ok(bytes.length>10000);
  // Decode the downloaded PNG and compare the goalkeeper's portrait center against
  // the JPEG itself, proving export drew the image rather than only a flat token.
  const matches=await page.evaluate(async ({png})=>{
    const load=src=>new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=src;});
    const [exported,portrait,shield]=await Promise.all([load('data:image/png;base64,'+png),load('./assets/avatars/14-taffarel.jpg'),load('./assets/brand/joga-bonito-shield.png')]);
    const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;
    const ctx=canvas.getContext('2d');ctx.drawImage(exported,0,0);
    const sample=document.createElement('canvas');sample.width=1080;sample.height=1350;const sc=sample.getContext('2d');sc.drawImage(portrait,501,349.8,78,78);
    const pixel=ctx.getImageData(530,379,20,20).data,expected=sc.getImageData(530,379,20,20).data;
    let error=0;for(let i=0;i<pixel.length;i+=4)error+=Math.abs(pixel[i]-expected[i])+Math.abs(pixel[i+1]-expected[i+1])+Math.abs(pixel[i+2]-expected[i+2]);
    // The official shield is also drawn into its dedicated header column.
    const logoCanvas=document.createElement('canvas');logoCanvas.width=1080;logoCanvas.height=1350;
    const lc=logoCanvas.getContext('2d');lc.fillStyle='#0b132b';lc.fillRect(0,0,1080,1350);lc.drawImage(shield,42,36,192,192);
    const actualLogo=ctx.getImageData(42,36,192,192).data,wantedLogo=lc.getImageData(42,36,192,192).data;
    let logoError=0,changed=0;
    for(let i=0;i<actualLogo.length;i+=4){
      logoError+=Math.abs(actualLogo[i]-wantedLogo[i])+Math.abs(actualLogo[i+1]-wantedLogo[i+1])+Math.abs(actualLogo[i+2]-wantedLogo[i+2]);
      if(Math.abs(actualLogo[i]-11)+Math.abs(actualLogo[i+1]-19)+Math.abs(actualLogo[i+2]-43)>50)changed++;
    }
    return error/(20*20*3)<20&&logoError/(192*192*3)<8&&changed>2000;
  },{png:bytes.toString('base64')});
  assert.ok(matches,'exported PNG must contain the selected goalkeeper portrait and official shield pixels');
  return dest;
}
try{
  const {context:desktop,page}=await createContext({width:1440,height:960});
  await noPageOverflow(page,'desktop dashboard');
  await checkBrazilTheme(page,'desktop');
  await login(page,'coach@example.test');
  await page.waitForFunction(()=>document.getElementById('user-role-indicator').textContent.includes('COACH'));
  await page.getByRole('button',{name:'Open tactics board'}).click();
  await page.locator('#tactics-unavailable-container').getByText('Casemiro').waitFor();
  await page.waitForFunction(()=>[...document.querySelectorAll('#pitch-tokens-container img.player-avatar-photo')].length===7&&[...document.querySelectorAll('#pitch-tokens-container img.player-avatar-photo')].every(img=>img.complete&&img.naturalWidth===272));
  assert.equal(await page.locator('#pitch-tokens-container .player-avatar-number').count(),7);
  assert.match(await page.locator('#pitch-tokens-container .player-avatar-number').first().innerText(),/#1/);
  await page.waitForFunction(()=>document.querySelector('#tactics-unavailable-container img.player-avatar-photo')?.naturalWidth===272);
  await page.locator('#formation-select').selectOption('3-2-1');
  const keeperBefore=await page.locator('#pitch-tokens-container > div').first().getAttribute('style');
  await page.getByRole('button',{name:'Swap Sides'}).click();
  assert.notEqual(await page.locator('#pitch-tokens-container > div').first().getAttribute('style'),keeperBefore);
  assert.match(await page.locator('#pitch-tokens-container > div').first().innerText(),/Marcus Silva[\s\S]*GK/);
  await page.getByRole('button',{name:'Save Lineup'}).click();
  await page.locator('#lineup-state').getByText('Saved draft').waitFor();
  await png(page,'lineup-draft.png');
  await page.screenshot({path:path.join(artifacts,'desktop-tactics.png'),fullPage:true});
  await page.reload();await page.waitForFunction(()=>document.getElementById('user-role-indicator').textContent.includes('COACH'));
  await page.locator('#matchday-select').selectOption(first.id);
  await page.getByRole('button',{name:'Open tactics board'}).click();
  await page.locator('#lineup-state').getByText('Saved draft').waitFor();
  assert.equal(await page.locator('#formation-select').inputValue(),'3-2-1');
  await page.locator('#tactics-match-select').selectOption(second.id);
  assert.equal(await page.locator('#formation-select').inputValue(),'2-3-1');
  await page.locator('#tactics-match-select').selectOption(first.id);
  assert.equal(await page.locator('#formation-select').inputValue(),'3-2-1');
  await page.getByRole('button',{name:'Publish Lineup'}).click();
  await page.waitForFunction(()=>document.getElementById('toast-msg').textContent.includes('Lineup published'));
  // Public data actually reached Firebase and has preserved starting seven.
  const publicDb=env.unauthenticatedContext().database();
  const published=(await get(ref(publicDb,'jogaBonitoFA/publishedLineups/'+first.id))).val();
  assert.equal(published.formation,'3-2-1');assert.equal(published.flipped,true);assert.equal(published.starters[0],1);
  await page.locator('#nav-hub').click();
  const loggedMatch=page.locator('#hub-match-'+first.id);
  await loggedMatch.locator('.hub-player-card').first().waitFor();
  await page.waitForFunction(id=>{const cards=[...document.querySelectorAll('#hub-match-'+id+' .hub-player-card')];return cards.length===14&&cards.every(card=>card.querySelector('img.player-avatar-photo')?.naturalWidth===272&&card.querySelector('.player-avatar-number')?.textContent.startsWith('#'));},first.id);
  assert.equal(await loggedMatch.locator('.hub-player-card .player-avatar-number').count(),14);
  await loggedMatch.getByRole('button',{name:'Log Match Stats'}).click();
  await page.locator('#stats-participation-1').selectOption('played');
  await page.locator('#stats-assists-1').fill('1');
  await page.locator('#stats-participation-2').selectOption('attended');
  await page.getByRole('button',{name:'Save Match Stats'}).click();
  await page.waitForFunction(()=>document.getElementById('toast-msg').textContent.includes('Match participation saved'));
  const stats=(await get(ref(publicDb,'jogaBonitoFA/matchStatsById/'+first.id))).val();
  assert.equal(stats[1].participation,'played');assert.equal(stats[1].assists,1);assert.equal(stats[2].participation,'attended');
  await page.locator('#nav-analytics').click();
  await page.getByText('Player performance & attendance').waitFor();
  await page.waitForFunction(()=>{const rows=[...document.querySelectorAll('.analytics-player-profile')];return rows.length===14&&rows.every(r=>r.querySelector('img.player-avatar-photo')?.naturalWidth===272&&r.querySelector('.player-avatar-number')?.textContent.startsWith('#'));});
  assert.equal(await page.locator('.analytics-player-profile .player-avatar-number').count(),14);
  await page.screenshot({path:path.join(artifacts,'desktop-analytics.png'),fullPage:true});
  const {context:mobile,page:phone}=await createContext({width:390,height:844});
  await phone.locator('#matchday-content').getByText('Published lineup').waitFor();
  await checkBrazilTheme(phone,'mobile');
  assert.match(await phone.locator('#matchday-content').innerText(),/Marcus Silva/);
  await phone.waitForFunction(()=>[...document.querySelectorAll('#matchday-content img.player-avatar-photo')].length===7&&[...document.querySelectorAll('#matchday-content img.player-avatar-photo')].every(img=>img.complete&&img.naturalWidth===272));
  assert.equal(await phone.locator('#matchday-content .player-avatar-number').count(),7);
  await noPageOverflow(phone,'mobile dashboard');
  await phone.screenshot({path:path.join(artifacts,'mobile-matchday.png'),fullPage:true});
  await phone.getByRole('button',{name:'Open tactics board'}).click();
  await phone.locator('#lineup-state').getByText('Published lineup').waitFor();
  await noPageOverflow(phone,'mobile tactics');
  await phone.waitForFunction(()=>[...document.querySelectorAll('#pitch-tokens-container img.player-avatar-photo')].length===7&&[...document.querySelectorAll('#pitch-tokens-container img.player-avatar-photo')].every(img=>img.complete&&img.naturalWidth===272));
  assert.equal(await phone.locator('#pitch-tokens-container .player-avatar-number').count(),7);
  const overlaps=await phone.locator('.tactics-token-caption').evaluateAll(els=>{
    const boxes=els.map(el=>el.getBoundingClientRect());
    return boxes.some((a,i)=>boxes.slice(i+1).some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top));
  });
  assert.equal(overlaps,false,'mobile player captions must not overlap');
  assert.ok(await phone.getByRole('button',{name:'Save Lineup'}).isDisabled());
  await png(phone,'lineup-published.png');
  await phone.screenshot({path:path.join(artifacts,'mobile-tactics.png'),fullPage:true});
  await phone.setViewportSize({width:320,height:700});
  await noPageOverflow(phone,'320px tactics');
  await phone.setViewportSize({width:390,height:844});
  await phone.locator('#mob-nav-analytics').click();
  await noPageOverflow(phone,'mobile analytics');
  await phone.waitForFunction(()=>{const rows=[...document.querySelectorAll('.analytics-player-profile')];return rows.length===14&&rows.every(r=>r.querySelector('img.player-avatar-photo')?.naturalWidth===272);});
  assert.equal(await phone.locator('.analytics-player-profile .player-avatar-number').count(),14);
  await phone.screenshot({path:path.join(artifacts,'mobile-analytics.png'),fullPage:true});
  await login(phone,'player@example.test');
  await phone.waitForFunction(()=>document.getElementById('user-role-indicator').textContent.includes('Signed in as'));
  await phone.locator('#modal-profile').getByRole('button',{name:'Set my availability'}).click();
  const playerMatch=phone.locator('#hub-match-'+first.id);
  await noPageOverflow(phone,'mobile Hub');
  await phone.waitForFunction(id=>{const cards=[...document.querySelectorAll('#hub-match-'+id+' .hub-player-card')];return cards.length===14&&cards.every(card=>card.querySelector('img.player-avatar-photo')?.naturalWidth===272);},first.id);
  assert.equal(await playerMatch.locator('.hub-player-card .player-avatar-number').count(),14);
  await playerMatch.screenshot({path:path.join(artifacts,'mobile-hub-portraits.png')});
  await phone.evaluate(id=>window.setPlayerRSVP(id,1,'maybe'),first.id);
  await phone.waitForFunction(()=>document.getElementById('toast-msg').textContent.includes('Availability saved'));
  assert.equal((await get(ref(publicDb,'jogaBonitoFA/rsvpsByMatch/'+first.id+'/1'))).val(),'maybe');
  await phone.evaluate(id=>window.setPlayerRSVP(id,2,'no'),first.id);
  assert.equal((await get(ref(publicDb,'jogaBonitoFA/rsvpsByMatch/'+first.id+'/2'))).val(),'going');
  await desktop.close();await mobile.close();
  assert.deepEqual(errors,[]);assert.deepEqual(productionRequests,[]);
  console.log('PASS: actual Chromium desktop/mobile rendering, coach authentication, save/restore/flip/publish, PNG downloads, participation analytics, and linked player RSVP isolation.');
} finally {
  await browser.close();await new Promise(resolve=>server.close(resolve));await env.cleanup();
}
