'use strict';
const KEY='athletica-awakening-v1';
const $=id=>document.getElementById(id);
const fa=n=>new Intl.NumberFormat('fa-IR').format(n);
const fresh={level:1,xp:0,sessions:0,minutes:0,streak:0,lastDate:null,questDate:null,history:[]};
function loadState(){
  try{
    const old=JSON.parse(localStorage.getItem(KEY)||'null')||{};
    return {...fresh,...old,history:Array.isArray(old.history)?old.history:[]};
  }catch(e){return {...fresh};}
}
let state=loadState();
const today=()=>new Date().toLocaleDateString('en-CA');
function needed(level){return 100+10*(Math.max(1,level)-1);}
function addXP(n){state.xp+=n;while(state.xp>=needed(state.level)){state.xp-=needed(state.level);state.level++;}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}render();}
function setText(id,value){const el=$(id);if(el)el.textContent=value;}
function setWidth(id,value){const el=$(id);if(el)el.style.width=value+'%';}
function render(){
  const pct=Math.min(100,state.xp/needed(state.level)*100);
  setText('level',String(state.level).padStart(2,'0'));setText('xp-label',`${fa(state.xp)} / ${fa(needed(state.level))} XP`);setWidth('xp-bar',pct);
  ['sessions','minutes','streak'].forEach(k=>setText(k,fa(state[k])));
  const done=state.questDate===today();setText('quest-progress',done?'۱۰۰٪':'۰٪');setWidth('quest-bar',done?100:0);setText('quest-reward',done?'تکمیل شد':'+۳۰ XP');
  setText('character-level',String(state.level).padStart(2,'0'));setText('character-xp',`${fa(state.xp)} / ${fa(needed(state.level))} XP`);setWidth('character-xp-bar',pct);
  setText('profile-sessions',fa(state.sessions));setText('profile-minutes',fa(state.minutes));setText('profile-streak',fa(state.streak));
  const history=$('history-list');
  if(history){
    if(!state.history.length)history.innerHTML='<p class="muted">هنوز فعالیتی ثبت نشده است.</p>';
    else history.innerHTML=state.history.slice(0,5).map(x=>`<div class="history-item"><span>${(x.activities||[]).join('، ')}<small>${x.date||''} · ${fa(x.minutes||0)} دقیقه</small></span><b>+${fa(x.xp||0)} XP</b></div>`).join('');
  }
}
function go(tab){
  document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('active',s.id==='screen-'+tab));
  document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));
  window.scrollTo({top:0,behavior:'smooth'});
}
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.tab)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
const modal=$('session-modal');
function openSession(){modal.hidden=false;document.body.classList.add('modal-open');}
function closeSession(){modal.hidden=true;document.body.classList.remove('modal-open');}
$('open-session').addEventListener('click',openSession);
$('close-session').addEventListener('click',closeSession);
modal.addEventListener('click',e=>{if(e.target===modal)closeSession();});
$('save-session').addEventListener('click',()=>{
  const selected=[...document.querySelectorAll('.exercise-check:checked')];
  const minutes=Number($('duration').value);
  if(!selected.length){$('form-message').textContent='حداقل یک فعالیت انجام‌شده را انتخاب کن.';return;}
  if(!Number.isFinite(minutes)||minutes<1||minutes>240){$('form-message').textContent='مدت فعالیت باید بین ۱ تا ۲۴۰ دقیقه باشد.';return;}
  const date=today();let earned=50;
  state.sessions++;state.minutes+=minutes;
  if(state.lastDate!==date){
    const y=new Date();y.setDate(y.getDate()-1);
    state.streak=state.lastDate===y.toLocaleDateString('en-CA')?state.streak+1:1;
    state.lastDate=date;
  }
  if(state.questDate!==date){earned+=30;state.questDate=date;}
  addXP(earned);
  state.history.unshift({date,minutes,activities:selected.map(x=>x.value),xp:earned});
  state.history=state.history.slice(0,30);
  save();closeSession();document.querySelectorAll('.exercise-check').forEach(x=>x.checked=false);
  $('result-xp').textContent=`+${fa(earned)} XP`;
  $('result-detail').textContent=`تمرین ثبت شد · ${fa(minutes)} دقیقه · ${fa(selected.length)} فعالیت`;
  $('result-modal').hidden=false;
});
$('close-result').addEventListener('click',()=>$('result-modal').hidden=true);
$('result-modal').addEventListener('click',e=>{if(e.target===$('result-modal'))$('result-modal').hidden=true;});
render();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
