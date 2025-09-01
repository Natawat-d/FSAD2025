// Tiny utilities
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));

function avatarColor(seed){
  // generate pastel hsl from seed
  let h =  (seed.split('').reduce((a,c)=>a+c.charCodeAt(0),0) % 360);
  return `hsl(${h} 70% 55%)`;
}
function makeAvatar(seed, size='28px'){
  const span = document.createElement('span');
  span.className = 'avatar';
  span.style.width = size;
  span.style.height = size;
  span.style.background = avatarColor(seed);
  span.textContent = seed[0].toUpperCase();
  span.title = seed;
  return span;
}

// Drawer (chat)
const drawer = $('.drawer');
function openChat(title){
  if(!drawer) return;
  drawer.classList.add('open');
  $('.chat-title').textContent = title || 'Group Chat';
  const msgs = $('.chat-messages'); msgs.innerHTML='';
  const seed = (Math.random()+1).toString(36).substring(2,7);
  pushMsg({me:false, text:`Welcome! You joined "${title}". Check pinned for details.` , from:'host'});
  pushMsg({me:false, text:`Say hi 👋`, from:seed});
}
function closeChat(){ drawer.classList.remove('open'); }
function pushMsg({me=false, text='', from='me'}){
  const wrap = document.createElement('div'); wrap.className = 'row'; wrap.style.gap='8px';
  const bubble = document.createElement('div'); bubble.className = 'msg'+(me?' me':'');
  bubble.textContent = text;
  const av = makeAvatar(from);
  if(me){ wrap.append(bubble,av); } else { wrap.append(av,bubble); }
  $('.chat-messages').append(wrap);
  $('.chat-messages').scrollTop = 1e9;
}
if($('.send-btn')){
  $('.send-btn').addEventListener('click', ()=>{
    const input = $('.send-input'); const val = input.value.trim(); if(!val) return;
    pushMsg({me:true, text:val});
    input.value='';
  });
}

// Toast
function toast(msg){
  const t = $('.toast'); t.textContent = msg; t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'), 1800);
}

// Events page interactions
function initEvents(){
  $$('.join-btn').forEach(btn=>btn.addEventListener('click', e=>{
    const card = e.target.closest('.card');
    const title = card.querySelector('h3').textContent;
    e.target.disabled = true; e.target.textContent = 'Joined';
    const badge = document.createElement('span'); badge.className='badge'; badge.textContent='In chat';
    card.querySelector('.row').append(badge);
    openChat(title);
  }));
  $('.create-event')?.addEventListener('click', ()=>$('#event-modal').classList.add('open'));
  $('.modal-close')?.addEventListener('click', ()=>$('#event-modal').classList.remove('open'));
  $('.event-save')?.addEventListener('click', ()=>{
    const title = $('#ev-title').value||'Untitled Event';
    const time = $('#ev-time').value||'Today 19:00';
    const loc  = $('#ev-loc').value||'Nearby';
    const tag  = $('#ev-tag').value||'General';
    const grid = $('.cards');
    const card = document.createElement('div');
    card.className='card';
    card.innerHTML = `
      <div class="media">🎯</div>
      <div class="body">
        <div class="row" style="justify-content:space-between">
          <h3 style="margin:0">${title}</h3>
          <span class="tag">${tag}</span>
        </div>
        <p style="color:#9fb3c8;margin:.25rem 0">${time} • ${loc}</p>
        <div class="spread">
          <div class="row"><span class="badge">New</span></div>
          <button class="btn small join-btn">Join</button>
        </div>
      </div>`;
    grid.prepend(card);
    $('#event-modal').classList.remove('open');
    toast('Event created');
    // attach join handler
    card.querySelector('.join-btn').addEventListener('click', (e)=>{
      e.target.disabled = true; e.target.textContent = 'Joined';
      card.querySelector('.row').append(Object.assign(document.createElement('span'),{className:'badge',textContent:'In chat'}));
      openChat(title);
    });
  });
  // filters (demo only)
  $('#q')?.addEventListener('input', e=>{
    const q = e.target.value.toLowerCase();
    $$('.card').forEach(c=>{
      const t = c.innerText.toLowerCase();
      c.style.display = t.includes(q) ? '' : 'none';
    });
  });
}

// Anonymous page interactions
function initAnon(){
  $('.post-btn')?.addEventListener('click', ()=>{
    const body = $('#post-body').value.trim(); if(!body) return;
    const seed = (Math.random()+1).toString(36).substring(2,8);
    const feed = $('#feed');
    const card = document.createElement('div'); card.className='card';
    card.innerHTML = `
      <div class="body">
        <div class="row" style="justify-content:space-between">
          <div class="row" style="gap:10px">
            <span class="avatar lg" style="background:${avatarColor(seed)}">${seed[0].toUpperCase()}</span>
            <div><strong>@${seed}</strong><div style="color:#9fb3c8;font-size:12px">just now · anonymous</div></div>
          </div>
          <button class="btn small invite-btn">Invite to chat</button>
        </div>
        <p style="margin:.5rem 0 0">${body}</p>
      </div>`;
    feed.prepend(card);
    $('#post-body').value='';
    toast('Posted anonymously');
    card.querySelector('.invite-btn').addEventListener('click', ()=>openChat('Anon thread chat'));
  });
  $$('.invite-btn').forEach(b=>b.addEventListener('click', ()=>openChat('Anon thread chat')));
}

// Router-ish init
const page = document.body.dataset.page;
if(page==='events') initEvents();
if(page==='anon') initAnon();
$('.chat-close')?.addEventListener('click', closeChat);
