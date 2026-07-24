document.addEventListener("DOMContentLoaded", () => {
    const loadingScreen = document.getElementById("loadingScreen");
    const themeBtn = document.getElementById("themeBtn");
    const soundBtn = document.getElementById("soundBtn");
    const musicBtn = document.getElementById("musicBtn");
    const darkToggle = document.getElementById("darkToggle");
    const soundToggle = document.getElementById("soundToggle");
    const musicToggle = document.getElementById("musicToggle");
    const animToggle = document.getElementById("animToggle");
  
    const views = [...document.querySelectorAll(".view")];
    const menuCards = [...document.querySelectorAll("[data-view]")];
    const particlesWrap = document.querySelector(".particles");
  
    const storage = {
      theme: "tc_theme",
      sound: "tc_sound",
      music: "tc_music",
      anim: "tc_anim"
    };
  
    const state = {
      theme: localStorage.getItem(storage.theme) || "dark",
      sound: getBool(storage.sound, true),
      music: getBool(storage.music, true),
      anim: getBool(storage.anim, true),
    };
  
    function getBool(key, fallback) {
      const value = localStorage.getItem(key);
      if (value === null) return fallback;
      return value === "true";
    }
  
    function setBool(key, value) {
      localStorage.setItem(key, String(value));
    }
  
    function applyTheme(theme) {
      document.documentElement.dataset.theme = theme === "light" ? "light" : "dark";
      themeBtn.textContent = theme === "light" ? "☀" : "☾";
      darkToggle.checked = theme !== "light";
      localStorage.setItem(storage.theme, theme);
    }
  
    function applyToggles() {
      soundToggle.checked = state.sound;
      musicToggle.checked = state.music;
      animToggle.checked = state.anim;
      soundBtn.textContent = state.sound ? "🔊" : "🔇";
      musicBtn.textContent = state.music ? "♫" : "♪";
      document.body.classList.toggle("no-anim", !state.anim);
    }
  
    function showView(id) {
      views.forEach(view => view.classList.toggle("active", view.id === id));
      menuCards.forEach(card => {
        const isActive = card.dataset.view === id;
        card.classList.toggle("active", isActive);
      });
    }
  
    function createParticles() {
      if (!particlesWrap) return;
      particlesWrap.innerHTML = "";
  
      const count = 28;
      for (let i = 0; i < count; i++) {
        const dot = document.createElement("span");
        dot.className = "particle";
        const size = 2 + Math.random() * 6;
        dot.style.width = `${size}px`;
        dot.style.height = `${size}px`;
        dot.style.left = `${Math.random() * 100}%`;
        dot.style.top = `${100 + Math.random() * 100}%`;
        dot.style.opacity = `${0.15 + Math.random() * 0.55}`;
        dot.style.animationDuration = `${14 + Math.random() * 18}s`;
        dot.style.animationDelay = `${Math.random() * 8}s`;
        particlesWrap.appendChild(dot);
      }
    }
  
    function flashButton(btn) {
      btn.animate(
        [
          { transform: "scale(1)" },
          { transform: "scale(0.98)" },
          { transform: "scale(1)" }
        ],
        { duration: 180, easing: "ease-out" }
      );
    }
  
    // Loading screen
    window.setTimeout(() => {
      loadingScreen.classList.add("hidden");
    }, 900);
  
    // Theme init
    applyTheme(state.theme);
    applyToggles();
    createParticles();
  
    // Main view handling
    menuCards.forEach(card => {
      card.addEventListener("click", () => {
        showView(card.dataset.view);
        flashButton(card);
      });
    });
  
    // Top buttons
    themeBtn.addEventListener("click", () => {
      state.theme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
      applyTheme(state.theme);
      flashButton(themeBtn);
    });
  
    soundBtn.addEventListener("click", () => {
      state.sound = !state.sound;
      setBool(storage.sound, state.sound);
      applyToggles();
      flashButton(soundBtn);
    });
  
    musicBtn.addEventListener("click", () => {
      state.music = !state.music;
      setBool(storage.music, state.music);
      applyToggles();
      flashButton(musicBtn);
    });
  
    // Settings toggles
    darkToggle.addEventListener("change", () => {
      state.theme = darkToggle.checked ? "dark" : "light";
      applyTheme(state.theme);
    });
  
    soundToggle.addEventListener("change", () => {
      state.sound = soundToggle.checked;
      setBool(storage.sound, state.sound);
      applyToggles();
    });
  
    musicToggle.addEventListener("change", () => {
      state.music = musicToggle.checked;
      setBool(storage.music, state.music);
      applyToggles();
    });
  
    animToggle.addEventListener("change", () => {
      state.anim = animToggle.checked;
      setBool(storage.anim, state.anim);
      applyToggles();
    });
  
    // Hero buttons
    document.querySelectorAll(".hero-actions [data-view]").forEach(btn => {
      btn.addEventListener("click", () => {
        showView(btn.dataset.view);
        const matched = menuCards.find(card => card.dataset.view === btn.dataset.view);
        if (matched) matched.classList.add("active");
        flashButton(btn);
      });
    });
  
    // Claim reward placeholder
    const claimBtn = document.querySelector("#daily .primary-btn");
    if (claimBtn) {
      claimBtn.addEventListener("click", () => {
        claimBtn.textContent = "Reward Claimed";
        claimBtn.disabled = true;
        claimBtn.style.opacity = ".85";
        flashButton(claimBtn);
      });
    }
  
    // Reset placeholder
    const resetBtn = document.querySelector("#settings .ghost-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (confirm("Reset the stored UI preferences?")) {
          localStorage.removeItem(storage.sound);
          localStorage.removeItem(storage.music);
          localStorage.removeItem(storage.anim);
          localStorage.removeItem(storage.theme);
  
          state.theme = "dark";
          state.sound = true;
          state.music = true;
          state.anim = true;
  
          applyTheme(state.theme);
          applyToggles();
        }
      });
    }
  
    // Default view
    showView("play");
  
    // Optional lightweight animation-friendly class
    if (!state.anim) {
      document.body.classList.add("no-anim");
    }
  });

  /*====================================================
                GAME ENGINE V1
====================================================*/

const game = {

  running: false,

  startTime: 0,

  elapsed: 0,

  animation: null,

  target: 0,

  gamesPlayed: 0,

  bestDifference: 999,

  xp: Number(localStorage.getItem("xp")) || 0,

  coins: Number(localStorage.getItem("coins")) || 0,

  level: Number(localStorage.getItem("level")) || 1

};

const timerElement = document.querySelector(".big-clock");

const targetElement = document.querySelector(".timer-value");

const startBtn = document.querySelector(".play-controls .primary-btn");

const stopBtn = document.querySelector(".play-controls .danger-btn");

const resetBtn = document.querySelector(".play-controls .ghost-btn");

function randomTarget(){

  return (Math.random()*9+3).toFixed(2);

}

function updateTimer(){

  if(!game.running) return;

  game.elapsed=(performance.now()-game.startTime)/1000;

  timerElement.textContent=game.elapsed.toFixed(3);

  game.animation=requestAnimationFrame(updateTimer);

}

function startGame(){

  if(game.running) return;

  game.target=randomTarget();

  targetElement.textContent=game.target;

  timerElement.textContent="0.000";

  countdown();

}

function countdown(){

  const overlay=document.getElementById("countdownOverlay");

  const value=document.getElementById("countdownValue");

  overlay.classList.remove("hidden");

  let count=3;

  value.textContent=count;

  const interval=setInterval(()=>{

      count--;

      if(count>0){

          value.textContent=count;

      }

      else if(count===0){

          value.textContent="GO!";

      }

      else{

          clearInterval(interval);

          overlay.classList.add("hidden");

          game.running=true;

          game.startTime=performance.now();

          updateTimer();

      }

  },1000);

}

function stopGame(){

  if(!game.running) return;

  cancelAnimationFrame(game.animation);

  game.running=false;

  calculateResult();

}

function resetGame(){

  cancelAnimationFrame(game.animation);

  game.running=false;

  game.elapsed=0;

  timerElement.textContent="0.000";

}

startBtn.addEventListener("click",startGame);

stopBtn.addEventListener("click",stopGame);

resetBtn.addEventListener("click",resetGame);
/*====================================================
                RESULT SYSTEM
====================================================*/

function calculateResult(){

  const target=parseFloat(game.target);

  const player=parseFloat(game.elapsed);

  const diff=Math.abs(target-player);

  let accuracy=Math.max(0,100-(diff*20));

  if(accuracy>100) accuracy=100;

  document.getElementById("resultTarget").textContent=target.toFixed(2)+"s";

  document.getElementById("resultPlayer").textContent=player.toFixed(3)+"s";

  document.getElementById("resultDifference").textContent=diff.toFixed(3)+"s";

  document.getElementById("resultAccuracy").textContent=accuracy.toFixed(2)+"%";

  let rating="Try Again";

  let stars=1;

  if(accuracy>=99){

      rating="LEGENDARY";

      stars=5;

  }

  else if(accuracy>=97){

      rating="EXCELLENT";

      stars=4;

  }

  else if(accuracy>=94){

      rating="GREAT";

      stars=3;

  }

  else if(accuracy>=90){

      rating="GOOD";

      stars=2;

  }

  document.getElementById("ratingText").textContent=rating;

  document.querySelectorAll(".stars span").forEach((star,index)=>{

      star.style.opacity=index<stars?1:.2;

  });

  rewardPlayer(accuracy);

  document.getElementById("resultModal").classList.remove("hidden");

}
/*====================================================
                XP + COINS
====================================================*/

function rewardPlayer(acc){

  let xp=Math.round(acc*2);

  let coins=Math.round(acc);

  game.xp+=xp;

  game.coins+=coins;

  document.getElementById("xpEarned").textContent="+"+xp+" XP";

  document.getElementById("coinsEarned").textContent="+"+coins;

  while(game.xp>=game.level*500){

      game.xp-=game.level*500;

      game.level++;

      showLevelUp();

  }

  localStorage.setItem("xp",game.xp);

  localStorage.setItem("coins",game.coins);

  localStorage.setItem("level",game.level);

}

function showLevelUp(){

  const popup=document.getElementById("levelPopup");

  popup.classList.remove("hidden");

  document.getElementById("newLevel").textContent=game.level;

  setTimeout(()=>{

      popup.classList.add("hidden");

  },2500);

}