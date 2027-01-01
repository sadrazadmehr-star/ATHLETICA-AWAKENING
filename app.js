
"use strict";

/* =====================================
   ATHLETICA: AWAKENING
   Main Application
===================================== */

const KEY = "athletica-awakening-v3";
const $ = id => document.getElementById(id);

const fa = n =>
  new Intl.NumberFormat("fa-IR").format(n);

const today = () =>
  new Date().toLocaleDateString("en-CA");

/* =====================================
   DEFAULT DATA
===================================== */

const fresh = {
  level: 1,
  xp: 0,
  sessions: 0,
  minutes: 0,
  streak: 0,
  lastDate: null,
  questDate: null,

  history: [],

  trainingProfile: {
    experience: "beginner",
    equipment: "none"
  },

  character: {
    name: "مسافر بیداری",
    skin: "1",
    hair: "1",
    hairColor: "1",
    outfit: "1"
  },

  equipped: {
    head: "",
    body: "شنل مسافر",
    hand: "",
    relic: ""
  }
};

/* =====================================
   LOAD / SAVE
===================================== */

function loadState() {
  try {
    const old = JSON.parse(
      localStorage.getItem(KEY) ||
      localStorage.getItem("athletica-awakening-v2") ||
      "null"
    ) || {};

    return {
      ...fresh,
      ...old,

      trainingProfile: {
        ...fresh.trainingProfile,
        ...(old.trainingProfile || {})
      },

      character: {
        ...fresh.character,
        ...(old.character || {})
      },

      equipped: {
        ...fresh.equipped,
        ...(old.equipped || {})
      },

      history: Array.isArray(old.history)
        ? old.history
        : []
    };

  } catch (error) {
    return JSON.parse(JSON.stringify(fresh));
  }
}

let state = loadState();

function save() {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify(state)
    );

    render();

  } catch (error) {
    console.error("Save error:", error);
  }
}

/* =====================================
   HELPERS
===================================== */

function setText(id, value) {
  const el = $(id);

  if (el) {
    el.textContent = value;
  }
}

function setWidth(id, value) {
  const el = $(id);

  if (el) {
    el.style.width =
      Math.max(0, Math.min(100, value)) + "%";
  }
}

function needed(level) {
  return 100 + 10 * (Math.max(1, level) - 1);
}

function addXP(amount) {
  state.xp += amount;

  while (state.xp >= needed(state.level)) {
    state.xp -= needed(state.level);
    state.level++;
  }
}

/* =====================================
   NAVIGATION
===================================== */

function go(tab) {

  document.querySelectorAll(".screen")
    .forEach(screen => {
      screen.classList.toggle(
        "active",
        screen.id === "screen-" + tab
      );
    });

  document.querySelectorAll(".nav-item")
    .forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.tab === tab
      );
    });

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

document.querySelectorAll("[data-tab]")
  .forEach(button => {
    button.addEventListener("click", () => {
      go(button.dataset.tab);
    });
  });

document.querySelectorAll("[data-go]")
  .forEach(button => {
    button.addEventListener("click", () => {
      go(button.dataset.go);
    });
  });

/* =====================================
   TRAINING PROFILE
===================================== */

function renderTrainingProfile() {

  const experience = $("training-experience");
  const equipment = $("training-equipment");

  if (!experience || !equipment) return;

  experience.value =
    state.trainingProfile.experience;

  equipment.value =
    state.trainingProfile.equipment;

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
    "سابقه: " +
    experienceNames[state.trainingProfile.experience] +
    " | تجهیزات: " +
    equipmentNames[state.trainingProfile.equipment]
  );

  const guidance = {
    beginner:
      "با حرکات پایه و آرام شروع کن و بین حرکت‌ها استراحت داشته باش.",

    returning:
      "به‌تدریج به فعالیت برگرد و به میزان راحتی بدنت توجه کن.",

    regular:
      "تنوع حرکات و استراحت کافی را در برنامه حفظ کن."
  };

  setText(
    "training-guidance",
    guidance[state.trainingProfile.experience]
  );
}

const trainingSaveButton = $("save-training-profile");

if (trainingSaveButton) {

  trainingSaveButton.addEventListener("click", () => {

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

}

/* =====================================
   CHARACTER
===================================== */

function renderAvatar() {

  const avatar = $("avatar-preview");

  if (!avatar) return;

  avatar.className =
    "avatar-preview" +
    " tone-" + state.character.skin +
    " hair-" + state.character.hair +
    " hc-" + state.character.hairColor +
    " outfit-" + state.character.outfit;

  setText(
    "preview-name",
    state.character.name
  );

  const fields = [
    ["character-name", "name"],
    ["skin-choice", "skin"],
    ["hair-choice", "hair"],
    ["hair-color", "hairColor"],
    ["outfit-choice", "outfit"]
  ];

  fields.forEach(([id, key]) => {

    const el = $(id);

    if (el) {
      el.value = state.character[key];
    }

  });
}

const characterFields = [
  "character-name",
  "skin-choice",
  "hair-choice",
  "hair-color",
  "outfit-choice"
];

characterFields.forEach(id => {

  const el = $(id);

  if (!el) return;

  el.addEventListener("input", () => {

    const character = {
      name:
        $("character-name").value.trim() ||
        "مسافر بیداری",

      skin: $("skin-choice").value,
      hair: $("hair-choice").value,
      hairColor: $("hair-color").value,
      outfit: $("outfit-choice").value
    };

    const avatar = $("avatar-preview");

    if (avatar) {
      avatar.className =
        "avatar-preview" +
        " tone-" + character.skin +
        " hair-" + character.hair +
        " hc-" + character.hairColor +
        " outfit-" + character.outfit;
    }

    setText("preview-name", character.name);

  });

});

const saveCharacterButton = $("save-character");

if (saveCharacterButton) {

  saveCharacterButton.addEventListener("click", () => {

    state.character = {
      name:
        $("character-name").value.trim().slice(0, 18) ||
        "مسافر بیداری",

      skin: $("skin-choice").value,
      hair: $("hair-choice").value,
      hairColor: $("hair-color").value,
      outfit: $("outfit-choice").value
    };

    save();

    setText(
      "character-message",
      "ظاهر شخصیت ذخیره شد."
    );

  });

}

/* =====================================
   EQUIPMENT / INVENTORY
===================================== */

function renderEquipment() {

  const slots = [
    ["head", "سر", "♙"],
    ["body", "زره", "♧"],
    ["hand", "دست اصلی", "⚔"],
    ["relic", "یادگار", "◇"]
  ];

  const box = $("gear-slots");

  if (!box) return;

  box.innerHTML = slots.map(
    ([key, label, icon]) => `
      <div class="gear-slot">
        <span>${icon}</span>
        <b>${label}</b>
        <small>${state.equipped[key] || "خالی"}</small>
      </div>
    `
  ).join("");

  const items = [
    ["شنل مسافر", "body", "لباس", 1],
    ["زره نگهبان", "body", "لباس", 2],
    ["تاج برگ‌نقره", "head", "سر", 3],
    ["نشان سپیده‌دم", "relic", "یادگار", 4],
    ["شمشیر تمرینی", "hand", "دست اصلی", 2]
  ];

  const list = $("equipment-list");

  if (!list) return;

  list.innerHTML = items.map(
    ([name, slot, type, requiredLevel]) => {

      const unlocked =
        state.level >= requiredLevel;

      const active =
        state.equipped[slot] === name;

      const icon =
        slot === "head" ? "♙" :
        slot === "body" ? "♧" :
        slot === "hand" ? "⚔" : "◇";

      return `
        <article class="equipment-card ${unlocked ? "" : "locked"}">

          <div class="equipment-icon">${icon}</div>

          <div class="equipment-copy">
            <b>${name}</b>
            <small>
              ${
                unlocked
                  ? type
                  : "قفل تا سطح " + requiredLevel
              }
            </small>
          </div>

          <button
            data-equip="${name}"
            data-slot="${slot}"
            ${unlocked ? "" : "disabled"}
          >
            ${active ? "مجهز" : "انتخاب"}
          </button>

        </article>
      `;

    }
  ).join("");

  list.querySelectorAll("[data-equip]")
    .forEach(button => {

      button.addEventListener("click", () => {

        const slot = button.dataset.slot;
        const name = button.dataset.equip;

        state.equipped[slot] =
          state.equipped[slot] === name
            ? ""
            : name;

        save();

      });

    });

}

/* =====================================
   WORLD MAP
===================================== */

const regions = {

  woods: {
    title: "جنگل خاموش · منطقه آغازین",
    body:
      "این منطقه در دسترس است. تمرین‌های پایه را انجام بده و تجربه جمع کن.",
    level: 1
  },

  citadel: {
    title: "ارگ متروک · منطقه دوم",
    body:
      "برای باز شدن این منطقه باید به سطح ۳ برسی.",
    level: 3
  },

  shrine: {
    title: "زیارتگاه سپیده‌دم · منطقه سوم",
    body:
      "این منطقه پس از رسیدن به سطح ۵ در دسترس قرار می‌گیرد.",
    level: 5
  }

};

document.querySelectorAll("[data-region]")
  .forEach(button => {

    button.addEventListener("click", () => {

      const region = regions[button.dataset.region];

      if (!region) return;

      const unlocked =
        state.level >= region.level;

      const detail = $("region-detail");

      if (!detail) return;

      detail.innerHTML = `
        <b>${region.title}</b>

        <p>
          ${
            unlocked
              ? "این منطقه اکنون در دسترس تو قرار دارد."
              : region.body
          }
        </p>

        <span class="tag ${unlocked ? "open-tag" : ""}">
          ${unlocked ? "در دسترس" : "قفل‌شده"}
        </span>
      `;

    });

  });

/* =====================================
   TRAINING SESSION
===================================== */

const modal = $("session-modal");

function openSession() {

  if (!modal) return;

  modal.hidden = false;

  document.body.classList.add("modal-open");
}

function closeSession() {

  if (!modal) return;

  modal.hidden = true;

  document.body.classList.remove("modal-open");
}

const openButton = $("open-session");
const closeButton = $("close-session");

if (openButton) {
  openButton.addEventListener("click", openSession);
}

if (closeButton) {
  closeButton.addEventListener("click", closeSession);
}

if (modal) {

  modal.addEventListener("click", event => {

    if (event.target === modal) {
      closeSession();
    }

  });

}

const saveSessionButton = $("save-session");

if (saveSessionButton) {

  saveSessionButton.addEventListener("click", () => {

    const selected = [
      ...document.querySelectorAll(
        ".exercise-check:checked"
      )
    ];

    const duration = $("duration");

    const minutes = Number(
      duration ? duration.value : 0
    );

    if (!selected.length) {

      setText(
        "form-message",
        "حداقل یک فعالیت انجام‌شده را انتخاب کن."
      );

      return;
    }

    if (
      !Number.isFinite(minutes) ||
      minutes < 1 ||
      minutes > 240
    ) {

      setText(
        "form-message",
        "مدت فعالیت باید بین ۱ تا ۲۴۰ دقیقه باشد."
      );

      return;
    }

    const date = today();

    let earned = 50;

    state.sessions++;
    state.minutes += minutes;

    if (state.lastDate !== date) {

      const yesterday = new Date();

      yesterday.setDate(
        yesterday.getDate() - 1
      );

      const yesterdayString =
        yesterday.toLocaleDateString("en-CA");

      state.streak =
        state.lastDate === yesterdayString
          ? state.streak + 1
          : 1;

      state.lastDate = date;

    }

    if (state.questDate !== date) {

      earned += 30;

      state.questDate = date;

    }

    addXP(earned);

    state.history.unshift({

      date,
      minutes,

      activities: selected.map(
        item => item.value
      ),

      xp: earned

    });

    state.history =
      state.history.slice(0, 30);

    save();

    closeSession();

    document.querySelectorAll(".exercise-check")
      .forEach(item => {
        item.checked = false;
      });

    setText(
      "result-xp",
      "+" + fa(earned) + " XP"
    );

    setText(
      "result-detail",
      "تمرین ثبت شد · " +
      fa(minutes) +
      " دقیقه · " +
      fa(selected.length) +
      " فعالیت"
    );

    const result = $("result-modal");

    if (result) {
      result.hidden = false;
    }

  });

}

/* =====================================
   RESULT MODAL
===================================== */

const closeResult = $("close-result");
const resultModal = $("result-modal");

if (closeResult && resultModal) {

  closeResult.addEventListener("click", () => {
    resultModal.hidden = true;
  });

}

if (resultModal) {

  resultModal.addEventListener("click", event => {

    if (event.target === resultModal) {
      resultModal.hidden = true;
    }

  });

}

/* =====================================
   MAIN RENDER
===================================== */

function render() {

  const percentage = Math.min(
    100,
    state.xp / needed(state.level) * 100
  );

  setText(
    "level",
    String(state.level).padStart(2, "0")
  );

  setText(
    "xp-label",
    fa(state.xp) +
    " / " +
    fa(needed(state.level)) +
    " XP"
  );

  setWidth("xp-bar", percentage);

  ["sessions", "minutes", "streak"]
    .forEach(key => {
      setText(key, fa(state[key]));
    });

  const questDone =
    state.questDate === today();

  setText(
    "quest-progress",
    questDone ? "۱۰۰٪" : "۰٪"
  );

  setWidth(
    "quest-bar",
    questDone ? 100 : 0
  );

  setText(
    "quest-reward",
    questDone ? "تکمیل شد" : "+۳۰ XP"
  );

  setText(
    "character-level",
    String(state.level).padStart(2, "0")
  );

  setText(
    "character-xp",
    fa(state.xp) +
    " / " +
    fa(needed(state.level)) +
    " XP"
  );

  setWidth(
    "character-xp-bar",
    percentage
  );

  setText("profile-sessions", fa(state.sessions));
  setText("profile-minutes", fa(state.minutes));
  setText("profile-streak", fa(state.streak));

  setText(
    "home-player-name",
    state.character.name
  );

  setText(
    "inventory-player-name",
    state.character.name
  );

  const history = $("history-list");

  if (history) {

    if (!state.history.length) {

      history.innerHTML =
        '<p class="muted">هنوز فعالیتی ثبت نشده است.</p>';

    } else {

      history.innerHTML =
        state.history.slice(0, 5).map(item => `
          <div class="history-item">

            <span>
              ${(item.activities || []).join("، ")}

              <small>
                ${item.date || ""} ·
                ${fa(item.minutes || 0)} دقیقه
              </small>
            </span>

            <b>
              +${fa(item.xp || 0)} XP
            </b>

          </div>
        `).join("");

    }

  }

  renderAvatar();
  renderEquipment();
  renderTrainingProfile();

}

/* =====================================
   START APPLICATION
===================================== */

render();

if (
  "serviceWorker" in navigator &&
  location.protocol.startsWith("http")
) {

  window.addEventListener("load", () => {

    navigator.serviceWorker
      .register("./sw.js")
      .catch(error => {
        console.warn("Service worker:", error);
      });

  });

}
