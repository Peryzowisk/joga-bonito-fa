import {pitchPosition} from './model.js';
export function lineupExportData(match,state,positions,players,label) {
  return {opponent:match.opponent,date:match.date,time:match.time,formation:state.formation,label,
    slots:positions.map((pos,i)=>{const p=players.find(p=>String(p.id)===String(state.starters[i]));return {...pitchPosition(pos,state.flipped),name:p?.name||'Open slot',number:p?.number||'–'};})};
}
export function downloadLineupImage(data,filename='joga-bonito-lineup.png') {
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;
  const c=canvas.getContext('2d');
  if(!c) throw Error('Image export unavailable');
  c.fillStyle='#0b132b';c.fillRect(0,0,1080,1350);
  const text=(value,x,y,size,color='#fff',align='center',font='bold')=>{c.fillStyle=color;c.font=font+' '+size+'px Arial, sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillText(value,x,y,align==='center'?1000:900);};
  text('JOGA BONITO FA  /  MATCHDAY',540,65,35,'#facc15');
  text('vs '+data.opponent,540,126,48);text(data.date+' • '+data.time+' • '+data.formation,540,182,28,'#cbd5e1');
  text(data.label,540,222,24,'#facc15');
  const x=80,y=270,w=920,h=990;
  c.fillStyle='#116344';c.fillRect(x,y,w,h);
  for(let i=0;i<8;i++){if(i%2===0){c.fillStyle='#17734e';c.fillRect(x,y+i*h/8,w,h/8);}}
  c.strokeStyle='#ffffff88';c.lineWidth=4;c.strokeRect(x+18,y+18,w-36,h-36);
  c.beginPath();c.moveTo(x+18,y+h/2);c.lineTo(x+w-18,y+h/2);c.stroke();
  c.beginPath();c.arc(x+w/2,y+h/2,90,0,Math.PI*2);c.stroke();
  c.strokeRect(x+w/2-150,y+18,300,130);c.strokeRect(x+w/2-150,y+h-148,300,130);
  for(const slot of data.slots){
    const px=x+w*slot.x/100,py=y+h*slot.y/100;
    c.beginPath();c.arc(px,py,40,0,Math.PI*2);c.fillStyle=slot.role==='GK'?'#38bdf8':'#facc15';c.fill();
    text('#'+slot.number,px,py,28,'#0f172a');
    text(slot.role,px,py-59,21,'#fff');
    c.fillStyle='#0b132be8';c.fillRect(px-115,py+47,230,37);
    c.fillStyle='#fff';c.font='bold 22px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(slot.name,px,py+65,218);
  }
  text('JOGA BONITO  •  7v7',540,1306,25,'#cbd5e1');
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>{
    if(!blob){reject(Error('Could not encode PNG'));return;}
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);resolve();
  },'image/png'));
}
