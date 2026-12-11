// Use the saved profile image in every lineup surface. Reject non-web URL schemes.
export function avatarPhoto(value) {
  if(typeof value!=='string' || !value.trim())return null;
  try{
    const parsed=new URL(value,'https://avatar.invalid/');
    return ['http:','https:'].includes(parsed.protocol)?value.trim():null;
  }catch{return null;}
}
export function playerAvatarMarkup(player,esc,{variant='row',role=player.position,selected=false}={}) {
  const photo=avatarPhoto(player.photo);
  const number=player.number ?? '–';
  const classes=['player-avatar',variant==='pitch'?'tactics-token-circle player-avatar-pitch':variant==='pool'?'player-avatar-pool':'player-avatar-row',role==='GK'?'player-avatar-keeper':'player-avatar-outfield',selected?'ring-4 ring-yellow-300 scale-110':''].filter(Boolean).join(' ');
  return `<span class="${classes}" title="${esc(player.name)} · #${esc(number)}">
    <span class="player-avatar-fallback" aria-hidden="true">${esc(number)}</span>
    ${photo?`<img class="player-avatar-photo" src="${esc(photo)}" alt="" draggable="false" onerror="this.remove()">`:''}
    <span class="player-avatar-number">#${esc(number)}</span>
  </span>`;
}
