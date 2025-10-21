// Simple fight logic for the boxing match
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const logEl = document.getElementById('log');
const autoCheckbox = document.getElementById('autoCheckbox');

const boxerRed = document.getElementById('boxerRed');
const boxerGreen = document.getElementById('boxerGreen');
const referee = document.getElementById('referee');

const healthRedEl = document.getElementById('healthRed');
const healthGreenEl = document.getElementById('healthGreen');
const roundEl = document.getElementById('round');

let state = {
  red: {hp: 100, stamina: 100},
  green: {hp: 100, stamina: 100},
  running: false,
  paused: false,
  round: 1,
  interval: null
};

function log(msg){
  logEl.textContent = msg;
}

// utility to animate a punch from attacker to defender
function doPunch(attackerEl, defenderEl, attackerKey, defenderKey, fast=false){
  // add arm punch
  const leftArm = attackerEl.querySelector('.left-arm');
  const rightArm = attackerEl.querySelector('.right-arm');
  // pick a random arm to "throw"
  const useArm = Math.random() > 0.5 ? leftArm : rightArm;
  useArm.classList.add('punch');
  // move the whole boxer a little to simulate step-in
  attackerEl.classList.add(fast ? 'punch-fast' : 'punch-fast'); // quick lateral movement
  setTimeout(()=>{
    useArm.classList.remove('punch');
    attackerEl.classList.remove('punch-fast');
  }, 280);

  // flash on defender to show hit
  defenderEl.style.filter = 'brightness(1.2)';
  setTimeout(()=> defenderEl.style.filter = '', 160);

  // small camera-like nudge
  document.querySelector('.ring').style.transform = 'scale(1.005)';
  setTimeout(()=>document.querySelector('.ring').style.transform = '', 160);

  // Apply damage
  const damage = Math.floor(Math.random() * 14) + 5; // 5..18
  state[defenderKey].hp = Math.max(0, state[defenderKey].hp - damage);

  // reduce attacker's stamina slightly
  state[attackerKey].stamina = Math.max(0, state[attackerKey].stamina - Math.floor(Math.random()*8));

  updateHealthUI();

  return damage;
}

function updateHealthUI(){
  healthRedEl.style.width = state.red.hp + '%';
  healthGreenEl.style.width = state.green.hp + '%';

  // change color when low
  healthRedEl.style.background = state.red.hp < 30 ? 'linear-gradient(90deg,#ffb3b3,#c00)' : 'linear-gradient(90deg,#f55,#c00)';
  healthGreenEl.style.background = state.green.hp < 30 ? 'linear-gradient(90deg,#bff8d6,#0a6)' : 'linear-gradient(90deg,#39d37b,#0d7b3f)';
}

function checkKO(){
  if(state.red.hp <= 0 || state.green.hp <= 0){
    endFight();
    return true;
  }
  return false;
}

function endFight(){
  state.running = false;
  clearInterval(state.interval);
  pauseBtn.disabled = true;
  startBtn.disabled = false;
  referee.classList.add('raise');

  if(state.red.hp <= 0 && state.green.hp <= 0){
    log("Double KO! Referee steps in.");
    boxerRed.classList.add('ko');
    boxerGreen.classList.add('ko');
  } else if(state.red.hp <= 0){
    log("Green wins by KO!");
    boxerRed.classList.add('ko');
    boxerGreen.classList.remove('ko');
  } else if(state.green.hp <= 0){
    log("Red wins by KO!");
    boxerGreen.classList.add('ko');
    boxerRed.classList.remove('ko');
  }
}

function roundTick(){
  // each tick either auto-fight or wait
  if(!state.running || state.paused) return;
  if(state.round > 12){ // safety
    log("Match went the distance! Draw.");
    endFight();
    return;
  }

  // attacker selection influenced by stamina and small random
  const redScore = Math.random()*state.red.stamina;
  const greenScore = Math.random()*state.green.stamina;
  const attackerKey = redScore >= greenScore ? 'red' : 'green';
  const defenderKey = attackerKey === 'red' ? 'green' : 'red';
  const attackerEl = attackerKey === 'red' ? boxerRed : boxerGreen;
  const defenderEl = defenderKey === 'red' ? boxerRed : boxerGreen;

  // small chance for quick combo
  const isCombo = Math.random() < 0.18;

  let totalDamage = 0;
  const hits = isCombo ? (2 + Math.floor(Math.random()*2)) : 1;
  for(let i=0;i<hits;i++){
    totalDamage += doPunch(attackerEl, defenderEl, attackerKey, defenderKey, !isCombo);
  }

  log(`${attackerKey.toUpperCase()} hits ${defenderKey.toUpperCase()} for ${totalDamage} damage! Round ${state.round}`);
  // update round every few ticks
  state.round += 1;
  roundEl.textContent = state.round;

  // small recovery
  state.red.stamina = Math.min(120, state.red.stamina + 6);
  state.green.stamina = Math.min(120, state.green.stamina + 6);

  if(checkKO()) return;
}

startBtn.addEventListener('click', ()=>{
  if(state.running){
    log("Fight already running.");
    return;
  }
  // start the automatic fight loop if checked
  state.running = true;
  state.paused = false;
  startBtn.disabled = true;
  pauseBtn.disabled = false;
  referee.classList.remove('raise');
  boxerRed.classList.remove('ko');
  boxerGreen.classList.remove('ko');

  log("Fight started! Auto: " + (autoCheckbox.checked ? "ON" : "OFF"));
  if(autoCheckbox.checked){
    state.interval = setInterval(roundTick, 700);
  } else {
    // manual mode: allow clicking on boxers to attack
    log("Manual mode: click a boxer to make them attack.");
  }
});

pauseBtn.addEventListener('click', ()=>{
  if(!state.running) return;
  state.paused = !state.paused;
  pauseBtn.textContent = state.paused ? 'Resume' : 'Pause';
  log(state.paused ? 'Fight paused.' : 'Fight resumed.');
});

resetBtn.addEventListener('click', ()=>{
  clearInterval(state.interval);
  state = {
    red: {hp: 100, stamina: 100},
    green: {hp: 100, stamina: 100},
    running: false,
    paused: false,
    round: 1,
    interval: null
  };
  updateHealthUI();
  roundEl.textContent = '1';
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  pauseBtn.textContent = 'Pause';
  referee.classList.remove('raise');
  boxerRed.classList.remove('ko');
  boxerGreen.classList.remove('ko');
  log("Match reset. Ready for another fight.");
});

// allow clicks for manual attack if auto disabled
boxerRed.addEventListener('click', ()=> {
  if(state.running && !autoCheckbox.checked && !state.paused){
    const dmg = doPunch(boxerRed, boxerGreen, 'red','green', true);
    log(`RED (manual) hits GREEN for ${dmg} damage`);
    if(checkKO()) return;
  }
});
boxerGreen.addEventListener('click', ()=> {
  if(state.running && !autoCheckbox.checked && !state.paused){
    const dmg = doPunch(boxerGreen, boxerRed,'green','red', true);
    log(`GREEN (manual) hits RED for ${dmg} damage`);
    if(checkKO()) return;
  }
});

// small UI state on load
updateHealthUI();
pauseBtn.disabled = true;