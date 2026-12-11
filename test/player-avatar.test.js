import test from 'node:test';
import assert from 'node:assert/strict';
import {avatarPhoto,playerAvatarMarkup} from '../src/player-avatar.js';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;');
test('number and player photo are both present, including jersey zero',()=>{
  const html=playerAvatarMarkup({name:'A',number:0,position:'GK',photo:'/assets/avatars/14-taffarel.jpg'},esc,{variant:'pitch'});
  assert.match(html,/player-avatar-keeper/);
  assert.match(html,/src="\/assets\/avatars\/14-taffarel.jpg"/);
  assert.match(html,/player-avatar-number">#0</);
});
test('no or unsafe photo falls back to readable jersey number',()=>{
  assert.equal(avatarPhoto('javascript:alert(1)'),null);
  assert.equal(avatarPhoto('data:image/svg+xml,<svg>'),null);
  assert.equal(avatarPhoto(''),null);
  const html=playerAvatarMarkup({name:'A',number:44},esc);
  assert.doesNotMatch(html,/<img/);
  assert.match(html,/player-avatar-number">#44</);
});
