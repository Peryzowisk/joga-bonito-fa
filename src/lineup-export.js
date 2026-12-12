import {pitchPosition} from './model.js';
import {avatarPhoto} from './player-avatar.js';
import {TEAM_SHIELD_URL} from './team-brand.js';
export function lineupExportData(match,state,positions,players,label) {
  return {opponent:match.opponent,date:match.date,time:match.time,formation:state.formation,label,
    slots:positions.map((pos,i)=>{const p=players.find(p=>String(p.id)===String(state.starters[i]));return {...pitchPosition(pos,state.flipped),name:p?.name||'Open slot',number:p?.number??'–',photo:avatarPhoto(p?.photo)};})};
}
// Load images in parallel before drawing. A missing/blocked image must never taint
// the canvas or prevent lineup export; the number-only token still works.
function loadAvatar(url) {
  return new Promise(resolve=>{
    if(!url){resolve(null);return;}
    const image=new Image();
    let settled=false;
    const settle=value=>{if(settled)return;settled=true;clearTimeout(timer);resolve(value);};
    const timer=setTimeout(()=>settle(null),5000);
    image.crossOrigin='anonymous';
    image.onload=()=>settle(image.naturalWidth&&image.naturalHeight?image:null);
    image.onerror=()=>settle(null);
    image.src=url;
  });
}
export async function downloadLineupImage(data,filename='joga-bonito-lineup.png') {
  const [shield,...portraits]=await Promise.all([loadAvatar(TEAM_SHIELD_URL),...data.slots.map(slot=>loadAvatar(slot.photo))]);
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;
  const c=canvas.getContext('2d');
  if(!c) throw Error('Image export unavailable');
  c.fillStyle='#0b132b';c.fillRect(0,0,1080,1350);
  const text=(value,x,y,size,color='#fff',align='center',font='bold')=>{c.fillStyle=color;c.font=font+' '+size+'px Arial, sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(value,x,y,align==='center'?1000:900);};
  if(shield){
    // Leave a dedicated crest column; no opponent name can cover the official shield.
    const scale=Math.min(192/shield.naturalWidth,192/shield.naturalHeight);
    const sw=shield.naturalWidth*scale,sh=shield.naturalHeight*scale;
    c.drawImage(shield,42+(192-sw)/2,36+(192-sh)/2,sw,sh);
    const header=(value,y,size,color='#fff')=>{c.fillStyle=color;c.font='bold '+size+'px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(value,640,y,790);};
    header('JOGA BONITO FA  /  MATCHDAY',65,33,'#facc15');
    header('vs '+data.opponent,126,48);header(data.date+' • '+data.time+' • '+data.formation,182,28,'#cbd5e1');
    header(data.label,222,24,'#facc15');
  }else{
    text('JOGA BONITO FA  /  MATCHDAY',540,65,35,'#facc15');
    text('vs '+data.opponent,540,126,48);text(data.date+' • '+data.time+' • '+data.formation,540,182,28,'#cbd5e1');
    text(data.label,540,222,24,'#facc15');
  }
  const x=80,y=270,w=920,h=990;
  c.fillStyle='#116344';c.fillRect(x,y,w,h);
  for(let i=0;i<8;i++){if(i%2===0){c.fillStyle='#17734e';c.fillRect(x,y+i*h/8,w,h/8);}}
  c.strokeStyle='#ffffff88';c.lineWidth=4;c.strokeRect(x+18,y+18,w-36,h-36);
  c.beginPath();c.moveTo(x+18,y+h/2);c.lineTo(x+w-18,y+h/2);c.stroke();
  c.beginPath();c.arc(x+w/2,y+h/2,90,0,Math.PI*2);c.stroke();
  c.strokeRect(x+w/2-150,y+18,300,130);c.strokeRect(x+w/2-150,y+h-148,300,130);
  for(const [i,slot] of data.slots.entries()){
    const px=x+w*slot.x/100,py=y+h*slot.y/100;
    const rim=slot.role==='GK'?'#38bdf8':'#facc15', avatar=portraits[i], radius=43;
    c.beginPath();c.arc(px,py,radius,0,Math.PI*2);c.fillStyle=rim;c.fill();
    if(avatar){
      const side=Math.min(avatar.naturalWidth,avatar.naturalHeight);
      c.save();c.beginPath();c.arc(px,py,radius-4,0,Math.PI*2);c.clip();
      c.drawImage(avatar,(avatar.naturalWidth-side)/2,(avatar.naturalHeight-side)/2,side,side,px-radius+4,py-radius+4,(radius-4)*2,(radius-4)*2);c.restore();
      // High-contrast number badge on the lower-right of the portrait.
      const badgeX=px+32,badgeY=py+30;
      c.fillStyle='#0f172a';c.strokeStyle=rim;c.lineWidth=3;
      c.beginPath();c.roundRect(badgeX-27,badgeY-16,54,32,8);c.fill();c.stroke();
      text('#'+slot.number,badgeX,badgeY,21,'#ffffff');
    }else text(slot.number==='–'?'–':'#'+slot.number,px,py,28,'#0f172a');
    text(slot.role,px,py-59,21,'#fff');
    c.fillStyle='#0b132be8';c.fillRect(px-90,py+53,180,36);
    c.fillStyle='#fff';c.font='bold 22px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(slot.name,px,py+71,168);
  }
  text('JOGA BONITO  •  7v7',540,1306,25,'#cbd5e1');
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>{
    if(!blob){reject(Error('Could not encode PNG'));return;}
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);resolve();
  },'image/png'));
}
