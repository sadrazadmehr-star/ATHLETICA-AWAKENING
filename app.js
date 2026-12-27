const KEY = 'athletica-awakening-v1';
const $ = id => document.getElementById(id);
const fa = n => new Intl.NumberFormat('fa-IR').format(n);
const fresh = {level:1,xp:0,sessions:0,minutes:0,streak:0,lastDate:null,questDate:null,history:[]};
let state = {...fresh, ...(JSON.parse(localStorage.getItem(KEY) || 'null') || {})};
const today = () => new Date().toLocaleDateString('en-CA');
function xpNeeded(level){ return 100 + 10 * (level - 1); }
function addXP(amount){
  state.xp += amount;
  while(state.xp >= xpNeeded(state.level)){ state.xp -= xpNeeded(state.level); state.level++; }
}
function save(){ localStorage.setItem(KEY, JSON.stringify(state)); render(); }
function render(){
  $('level').textContent = String(state.level).padStart(2,'0');
  $('xp-label').textContent = `${fa(state.xp)} / ${fa(xpNeeded(state.level))} XP`;
  $('xp-bar').style.width = `${Math.min(100,state.xp/xpNeeded(state.level)*100)}%`;
  $('sessions').textContent = fa(state.sessions);
  $('minutes').textContent = fa(state.minutes);
  $('streak').textContent = fa(state.streak);
  const done = state.questDate === today();
  $('quest-progress').textContent = done ? '۱۰۰٪' : '۰٪';
  $('quest-bar').style.width = done ? '100%' : '0%';
  const reward = $('quest-reward'); if(reward) reward.textContent = done ? 'تکمیل شد' : '+۳۰ XP';
}
function openTraining(){ $('training-modal').hidden = false; document.body.classList.add('modal-open'); }
function closeTraining(){ $('training-modal').hidden = true; document.body.classList.remove('modal-open'); }
$('start-training').addEventListener('click',openTraining);
$('close-training').addEventListener('click',closeTraining);
$('training-modal').addEventListener('click',e=>{if(e.target === $('training-modal')) closeTraining();});
$('save-session').addEventListener('click',()=>{
  const checked = [...document.querySelectorAll('.exercise-check:checked')];
  const minutes = Number($('duration').value);
  if(!checked.length){$('form-message').textContent='حداقل یک فعالیت را انتخاب کن.';return;}
  if(!Number.isFinite(minutes) || minutes < 1 || minutes > 240){$('form-message').textContent='مدت تمرین را بین ۱ تا ۲۴۰ دقیقه وارد کن.';return;}
  let earned = 50;
  state.sessions++;
  state.minutes += minutes;
  const date = today();
  if(state.lastDate !== date){
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate()-1);
    state.streak = state.lastDate === yesterday.toLocaleDateString('en-CA') ? state.streak+1 : 1;
    state.lastDate = date;
  }
  if(state.questDate !== date){ earned += 30; state.questDate = date; }
  addXP(earned);
  state.history.unshift({date,minutes,activities:checked.map(x=>x.value),xp:earned});
  save(); closeTraining();
  $('result-xp').textContent = `+${fa(earned)} XP`;
  $('result-detail').textContent = `تمرین ثبت شد · ${fa(minutes)} دقیقه · ${checked.length} فعالیت`;
  $('result-modal').hidden = false;
});
$('close-result').addEventListener('click',()=>{$('result-modal').hidden=true;});
$('result-modal').addEventListener('click',e=>{if(e.target === $('result-modal')) $('result-modal').hidden=true;});
document.querySelectorAll('.nav-item').forEach(btn=>btn.addEventListener('click',()=>{
  document.querySelectorAll('.nav-item').forEach(x=>x.classList.remove('active'));
  btn.classList.add('active');
  const tab=btn.dataset.tab;
  if(tab==='training') openTraining();
  else if(tab==='home') window.scrollTo({top:0,behavior:'smooth'});
  else {
    const messages={world:'جهان فعلاً شامل منطقه The Silent Woods است. بخش‌های بعدی به‌تدریج اضافه می‌شوند.',inventory:'کوله‌پشتی در نسخه بعدی تکمیل می‌شود.',character:`شخصیت تو در سطح ${fa(state.level)} است و ${fa(state.xp)} XP تا پیشرفت بعدی جمع کرده است.`};
    $('info-title').textContent=btn.innerText.trim(); $('info-text').textContent=messages[tab]; $('info-modal').hidden=false;
  }
}));
$('close-info').addEventListener('click',()=>$('info-modal').hidden=true);
render();
if('serviceWorker' in navigator && location.protocol.startsWith('http')) window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
