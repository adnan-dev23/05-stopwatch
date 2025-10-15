const display = document.getElementById('display');
const startStopBtn = document.getElementById('startStopBtn');
const lapBtn = document.getElementById('lapBtn');
const resetBtn = document.getElementById('resetBtn');
const lapsList = document.getElementById('laps');
const exportBtn = document.getElementById('exportBtn');
const clickSound = document.getElementById('clickSound');
const cyberpunkBtn = document.getElementById('cyberpunkBtn');
const matrixBtn = document.getElementById('matrixBtn');

let startTime, updatedTime, timerInterval;
let difference = 0;
let running = false;
let lapCounter = 0;

function playSound() { clickSound.currentTime = 0; clickSound.play(); }
function updateTime() { updatedTime = new Date().getTime(); difference = updatedTime - startTime; display.textContent = formatTime(difference); }
function formatTime(ms) {
    let h = Math.floor((ms % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    let m = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
    let s = Math.floor((ms % (1000 * 60)) / 1000);
    let ms_s = Math.floor((ms % 1000) / 10);
    return `${pad(h)}:${pad(m)}:${pad(s)}.${pad(ms_s)}`;
}
function pad(number) { return number < 10 ? "0" + number : number; }

function saveState() {
    localStorage.setItem('stopwatchState', JSON.stringify({
        difference: difference, running: running, lapsHTML: lapsList.innerHTML
    }));
}
function loadState() {
    const state = JSON.parse(localStorage.getItem('stopwatchState'));
    if (state) {
        difference = state.difference || 0;
        running = state.running || false;
        lapsList.innerHTML = state.lapsHTML || '';
        lapCounter = lapsList.getElementsByTagName('li').length;
        display.textContent = formatTime(difference);
        if (running) {
            startTime = new Date().getTime() - difference;
            timerInterval = setInterval(updateTime, 10);
            startStopBtn.textContent = 'Pause';
        }
    }
}

function setTheme(theme) {
    document.body.className = theme === 'matrix' ? 'theme-matrix' : '';
    cyberpunkBtn.classList.toggle('active', theme !== 'matrix');
    matrixBtn.classList.toggle('active', theme === 'matrix');
    localStorage.setItem('stopwatchTheme', theme);
}
function loadTheme() { setTheme(localStorage.getItem('stopwatchTheme') || 'cyberpunk'); }

function startStop() {
    if (!running) {
        playSound();
        startTime = new Date().getTime() - difference;
        timerInterval = setInterval(updateTime, 10);
        startStopBtn.textContent = 'Pause';
        running = true;
    } else {
        clearInterval(timerInterval);
        startStopBtn.textContent = 'Start';
        running = false;
    }
    saveState();
}
function reset() {
    playSound(); clearInterval(timerInterval); running = false;
    difference = 0; lapCounter = 0;
    display.textContent = '00:00:00.00'; startStopBtn.textContent = 'Start';
    lapsList.innerHTML = ''; localStorage.removeItem('stopwatchState');
}
function lap() {
    if (running) {
        playSound(); lapCounter++;
        const li = document.createElement('li');
        li.textContent = `Lap ${lapCounter}: ${display.textContent}`;
        lapsList.prepend(li); saveState();
    }
}
function exportLaps() {
    playSound(); let data = "Futuristic Stopwatch - Lap Times\n\n";
    const laps = lapsList.getElementsByTagName('li');
    for (let i = laps.length - 1; i >= 0; i--) { data += laps[i].textContent + "\n"; }
    if (laps.length === 0) data += "No laps were recorded.";
    const blob = new Blob([data], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'stopwatch-laps.txt'; a.click();
}

startStopBtn.addEventListener('click', startStop);
resetBtn.addEventListener('click', reset);
lapBtn.addEventListener('click', lap);
exportBtn.addEventListener('click', exportLaps);
cyberpunkBtn.addEventListener('click', () => setTheme('cyberpunk'));
matrixBtn.addEventListener('click', () => setTheme('matrix'));
window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') startStop(); if (e.code === 'KeyL') lap(); if (e.code === 'KeyR') reset();
});

document.addEventListener('DOMContentLoaded', () => { loadState(); loadTheme(); });
if ('serviceWorker' in navigator) { window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js'); }); }