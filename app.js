"use strict";
const KEY="athletica-awakening-v3";
const $=id=>document.getElementById(id);
const fa=n=>new Intl.NumberFormat("fa-IR").format(n);
const fresh={level:1,xp:0,sessions:0,minutes:0,streak:0,lastDate:null,questDate:null,history:[],character:{name:"مسافر بیداری",skin:"1",hair:"1",hairColor:"1",outfit:"1"},equipped:{head:"",body:"شنل مسافر",hand:"",relic:""}};
function loadState(){try{const old=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem("athletica-awakening-v2")||"null")||{};return {...fresh,...old,character:{...fresh.character,...old.character},equipped:{...fresh.equipped,...old.equipped},history:Array.isArray(old.history)?old.history:[]};}catch(e){return JSON.parse(JSON.stringify(fresh));}}
let state=loadState();
const today=()=>new Date().toLocaleDateString("en-CA");
function needed(level){return 100+10*(Math.max(1,level)-1);}
function addXP(n){state.xp+=n;while(state.xp>=needed(state.level)){state.xp-=needed(state.level);state.level++;}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}render();}
function setText(id,value){const el=$(id);if(el)el.textContent=value;}
function setWidth(id,value){const el=$(id);if(el)el.style.width=value+"%";}
function render(){
 const pct=Math.min(100,state.xp/needed(state.level)*100);
 setText("level",String(state.level).padStart(2,"0"));setText("xp-label",`${fa(state.xp)} / ${fa(needed(state.level))} XP`);setWidth("xp-bar",pct);
 ["sessions","minutes","streak"].forEach(k=>setText(k,fa(state[k])));
 const done=state.questDate===today();setText("quest-progress",done?"۱۰۰٪":"۰٪");setWidth("quest-bar",done?100:0);setText("quest-reward",done?"تکمیل شد":"+۳۰ XP");
 setText("character-level",String(state.level).padStart(2,"0"));setText("character-xp",`${fa(state.xp)} / ${fa(needed(state.level))} XP`);setWidth("character-xp-bar",pct);
 setText("profile-sessions",fa(state.sessions));setText("profile-minutes",fa(state.minutes));setText("profile-streak",fa(state.streak));
 setText("home-player-name",state.character.name);setText("inventory-player-name",state.character.name);
 const h=$("history-list");if(h){if(!state.history.length)h.innerHTML='<p class="muted">هنوز فعالیتی ثبت نشده است.</p>';else h.innerHTML=state.history.slice(0,5).map(x=>`<div class="history-item"><span>${(x.activities||[]).join("، ")}<small>${x.date||""} · ${fa(x.minutes||0)} دقیقه</small></span><b>+${fa(x.xp||0)} XP</b></div>`).join("");}
 renderAvatar();renderEquipment();
}
function go(tab){document.querySelectorAll(".screen").forEach(s=>s.classList.toggle("active",s.id==="screen-"+tab));document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));window.scrollTo({top:0,behavior:"smooth"});}
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.tab)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
const modal=$("session-modal");
function openSession(){modal.hidden=false;document.body.classList.add("modal-open");}
function closeSession(){modal.hidden=true;document.body.classList.remove("modal-open");}
$("open-session").addEventListener("click",openSession);$("close-session").addEventListener("click",closeSession);
modal.addEventListener("click",e=>{if(e.target===modal)closeSession();});
$("save-session").addEventListener("click",()=>{
 const selected=[...document.querySelectorAll(".exercise-check:checked")],minutes=Number($("duration").value);
 if(!selected.length){$("form-message").textContent="حداقل یک فعالیت انجام‌شده را انتخاب کن.";return;}
 if(!Number.isFinite(minutes)||minutes<1||minutes>240){$("form-message").textContent="مدت فعالیت باید بین ۱ تا ۲۴۰ دقیقه باشد.";return;}
 const date=today();let earned=50;state.sessions++;state.minutes+=minutes;
 if(state.lastDate!==date){const y=new Date();y.setDate(y.getDate()-1);state.streak=state.lastDate===y.toLocaleDateString("en-CA")?state.streak+1:1;state.lastDate=date;}
 if(state.questDate!==date){earned+=30;state.questDate=date;}addXP(earned);
 state.history.unshift({date,minutes,activities:selected.map(x=>x.value),xp:earned});state.history=state.history.slice(0,30);
 save();closeSession();document.querySelectorAll(".exercise-check").forEach(x=>x.checked=false);
 setText("result-xp",`+${fa(earned)} XP`);setText("result-detail",`تمرین ثبت شد · ${fa(minutes)} دقیقه · ${fa(selected.length)} فعالیت`);$("result-modal").hidden=false;
});
$("close-result").addEventListener("click",()=>$("result-modal").hidden=true);
$("result-modal").addEventListener("click",e=>{if(e.target===$("result-modal"))$("result-modal").hidden=true;});
function renderAvatar(){
 const a=$("avatar-preview");if(!a)return;
 a.className=`avatar-preview tone-${state.character.skin} hair-${state.character.hair} hc-${state.character.hairColor} outfit-${state.character.outfit}`;
 setText("preview-name",state.character.name);
 ["character-name","skin-choice","hair-choice","hair-color","outfit-choice"].forEach((id,i)=>{const el=$(id);if(el){const k=["name","skin","hair","hairColor","outfit"][i];el.value=state.character[k];}});
}
function renderEquipment(){
 const slots=[["head","سر","♙"],["body","زره","♧"],["hand","دست اصلی","⚔"],["relic","یادگار","◇"]];
 const box=$("gear-slots");if(!box)return;
 box.innerHTML=slots.map(([k,label,icon])=>`<div class="gear-slot"><span>${icon}</span><b>${label}</b><small>${state.equipped[k]||"خالی"}</small></div>`).join("");
 const items=[["شنل مسافر","body","لباس","شروع سفر"],["زره نگهبان","body","لباس","با رسیدن به سطح ۲"],["تاج برگ‌نقره","head","سر","با رسیدن به سطح ۳"],["نشان سپیده‌دم","relic","یادگار","با رسیدن به سطح ۴"],["شمشیر تمرینی","hand","دست اصلی","با رسیدن به سطح ۲"]];
 $("equipment-list").innerHTML=items.map(([name,slot,type,desc])=>{const req={"شنل مسافر":1,"زره نگهبان":2,"تاج برگ‌نقره":3,"نشان سپیده‌دم":4,"شمشیر تمرینی":2}[name],unlocked=state.level>=req||name==="شنل مسافر",active=state.equipped[slot]===name;return `<article class="equipment-card ${unlocked?"":"locked"}"><div class="equipment-icon">${slot==="head"?"♙":slot==="body"?"♧":slot==="hand"?"⚔":"◇"}</div><div class="equipment-copy"><b>${name}</b><small>${unlocked?type+" · "+desc:"قفل تا سطح "+req}</small></div><button data-equip="${name}" data-slot="${slot}" ${unlocked?"":"disabled"}>${active?"مجهز":"انتخاب"}</button></article>`}).join("");
 document.querySelectorAll("[data-equip]").forEach(b=>b.addEventListener("click",()=>{const slot=b.dataset.slot,name=b.dataset.equip;state.equipped[slot]=state.equipped[slot]===name?"":name;save();}));
}
document.querySelectorAll("#character-name,#skin-choice,#hair-choice,#hair-color,#outfit-choice").forEach(el=>el.addEventListener("input",()=>{
 const c={name:$("character-name").value.trim()||"مسافر بیداری",skin:$("skin-choice").value,hair:$("hair-choice").value,hairColor:$("hair-color").value,outfit:$("outfit-choice").value};
 const a=$("avatar-preview");a.className=`avatar-preview tone-${c.skin} hair-${c.hair} hc-${c.hairColor} outfit-${c.outfit}`;setText("preview-name",c.name);
}));
$("save-character").addEventListener("click",()=>{
 state.character={name:$("character-name").value.trim().slice(0,18)||"مسافر بیداری",skin:$("skin-choice").value,hair:$("hair-choice").value,hairColor:$("hair-color").value,outfit:$("outfit-choice").value};
 save();setText("character-message","ظاهر شخصیت ذخیره شد.");setTimeout(()=>setText("character-message",""),2500);
});
const regions={
 woods:{title:"جنگل خاموش · منطقه آغازین",body:"این منطقه در دسترس است. تمرین‌های پایه را انجام بده و تجربه جمع کن.",open:true},
 citadel:{title:"ارگ متروک · منطقه دوم",body:"برای باز شدن این منطقه باید به سطح ۳ برسی.",level:3},
 shrine:{title:"زیارتگاه سپیده‌دم · منطقه سوم",body:"این منطقه پس از رسیدن به سطح ۵ در دسترس قرار می‌گیرد.",level:5}
};
document.querySelectorAll("[data-region]").forEach(b=>b.addEventListener("click",()=>{
 const r=regions[b.dataset.region],open=r.open||state.level>=(r.level||99);
 $("region-detail").innerHTML=`<b>${r.title}</b><p>${open?r.body.replace("برای باز شدن این منطقه باید به سطح ۳ برسی.","اکنون می‌توانی این منطقه را بررسی کنی.").replace("این منطقه پس از رسیدن به سطح ۵ در دسترس قرار می‌گیرد.","اکنون می‌توانی این منطقه را بررسی کنی."):r.body}</p><span class="tag ${open?"open-tag":""}">${open?"در دسترس":"قفل‌شده"}</span>`;
}));
render();
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
// =================================
// ATHLETICA - TRAINING PROFILE
// =================================

$("save-training-profile").addEventListener("click", () => {
  state.trainingProfile.experience =
    $("training-experience").value;

  state.trainingProfile.equipment =
    $("training-equipment").value;

  try {
    localStorage.setItem(KEY, JSON.stringify(state));

    renderTrainingProfile();

    setText(
      "training-profile-summary",
      "مشخصات تمرینی با موفقیت ذخیره شد."
    );
  } catch (error) {
    setText(
      "training-profile-summary",
      "ذخیره‌سازی ناموفق بود."
    );
  }
});

function renderTrainingProfile() {
  const experience = $("training-experience");
  const equipment = $("training-equipment");

  if (!experience || !equipment) return;

  experience.value = state.trainingProfile.experience;
  equipment.value = state.trainingProfile.equipment;

  const experienceNames = {
    beginner: "تازه‌کار",
    returning: "بازگشت به تمرین",
    regular: "تمرین منظم"
  };

  const equipmentNames = {
    none: "بدون تجهیزات",
    band: "کش ورزشی",
    bodyweight: "وزن بدن"
  };

  setText(
    "training-profile-summary",
    `سابقه: ${experienceNames[state.trainingProfile.experience]} | تجهیزات: ${equipmentNames[state.trainingProfile.equipment]}`
  );

  const guidance = {
    beginner: "پیشنهاد: با حرکات پایه و آرام شروع کن و بین حرکت‌ها استراحت داشته باش.",
    returning: "پیشنهاد: به‌تدریج به فعالیت برگرد و به میزان راحتی بدنت توجه کن.",
    regular: "پیشنهاد: تنوع حرکات و استراحت کافی را در برنامه حفظ کن."
  };

  setText(
    "training-guidance",
    guidance[state.trainingProfile.experience]
  );
}

$("save-training-profile").addEventListener("click", () => {
  state.trainingProfile = {
    experience: $("training-experience").value,
    equipment: $("training-equipment").value
  };

  save();

  setText(
    "training-profile-summary",
    "مشخصات تمرینی با موفقیت ذخیره شد."
  );
});

renderTrainingProfile();
