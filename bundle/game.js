'use strict';

const boardElement = document.querySelector('.board');
const canvas = document.querySelector('canvas');
const context = canvas.getContext('2d');
const progress = document.querySelector('.voyage');
const next = document.querySelector('#next');
const result = document.querySelector('#result');
const sound = document.querySelector('#sound');
const colors = { cyan: '#81f0e0', gold: '#ffc176' };
const colorNames = { cyan: 'Mint', gold: 'Amber' };
let harborIndex = 0;
let board;
let beams;
let moves = 0;
let complete = false;
let soundOn = false;
let audio;

function playTone(notes) {
  if (!soundOn || !window.AudioContext) return;
  audio ??= new AudioContext();
  void audio.resume();
  const start = audio.currentTime;
  notes.forEach((frequency, index) => {
    const at = start + index * 0.075;
    const voice = audio.createOscillator();
    const gain = audio.createGain();
    voice.type = 'sine';
    voice.frequency.value = frequency;
    gain.gain.setValueAtTime(0.001, at);
    gain.gain.exponentialRampToValueAtTime(0.09, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.17);
    voice.connect(gain).connect(audio.destination);
    voice.start(at);
    voice.stop(at + 0.18);
  });
}

function renderBeams() {
  const rect = canvas.getBoundingClientRect();
  const size = rect.width;
  if (!size || !beams) return;
  const scale = Math.min(devicePixelRatio || 1, 2);
  const pixels = Math.round(size * scale);
  if (canvas.width !== pixels) canvas.width = canvas.height = pixels;
  context.setTransform(scale, 0, 0, scale, 0, 0);
  context.clearRect(0, 0, size, size);
  const step = size / harbors[harborIndex].size;
  for (const beam of beams) {
    context.beginPath();
    beam.points.forEach(([row, column], index) => {
      context[index ? 'lineTo' : 'moveTo']((column + .5) * step, (row + .5) * step);
    });
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.strokeStyle = colors[beam.color];
    context.globalAlpha = 0.22;
    context.lineWidth = 9;
    context.stroke();
    context.globalAlpha = beam.arrived ? .98 : .76;
    context.lineWidth = 3;
    context.stroke();
  }
  context.globalAlpha = 1;
}

function updateSignals() {
  beams = harbors[harborIndex].lanterns.map(lantern => trace(harbors[harborIndex], board, lantern));
  const delivery = document.querySelector('#signals');
  delivery.replaceChildren();
  for (const { color, arrived } of beams) {
    const row = document.createElement('div');
    row.className = 'signal ' + color;
    row.textContent = colorNames[color] + (arrived ? ' arrived' : ' in transit');
    delivery.append(row);
  }
  const wasComplete = complete;
  complete = beams.every(beam => beam.arrived);
  next.hidden = !complete;
  next.textContent = harborIndex < harbors.length - 1 ? 'Next harbor' : 'Sail again';
  result.textContent = complete ? (harborIndex < harbors.length - 1 ?
    'Dispatch delivered' : 'All dispatches delivered') : (moves === 1 ? '1 turn' : moves + ' turns');
  if (complete && !wasComplete) playTone([523.25, 659.25, 783.99]);
  renderBeams();
}

function mirrorLabel(button, row, column, angle) {
  button.dataset.angle = angle;
  const orientation = angle === 0 ? 'leans up to the right' : 'leans down to the right';
  button.setAttribute('aria-label', 'Mirror at row ' + (row + 1) + ', column ' +
    (column + 1) + ', ' + orientation + '. Turn mirror');
}

function loadHarbor() {
  const level = harbors[harborIndex];
  board = makeBoard(level);
  complete = false;
  moves = 0;
  document.querySelector('#harbor-stage').textContent = 'Harbor ' +
    String(harborIndex + 1).padStart(2, '0') + ' / ' + String(harbors.length).padStart(2, '0');
  document.querySelector('#harbor-name').textContent = level.name;
  document.querySelector('#harbor-note').textContent = level.note;
  progress.replaceChildren(...harbors.map((entry, index) => {
    const segment = document.createElement('li');
    segment.dataset.state = index < harborIndex ? 'passed' : index === harborIndex ? 'current' : 'waiting';
    segment.setAttribute('aria-label', entry.name);
    if (index === harborIndex) segment.setAttribute('aria-current', 'step');
    return segment;
  }));
  boardElement.dataset.size = level.size;
  boardElement.replaceChildren();
  for (let row = 0; row < level.size; row += 1) {
    for (let column = 0; column < level.size; column += 1) {
      const tile = board.get(keyOf(row, column));
      const isMirror = tile?.type === 'mirror';
      const cell = document.createElement(isMirror ? 'button' : 'div');
      cell.className = 'cell ' + (tile?.type ?? 'water') + (tile?.color ? ' ' + tile.color : '');
      if (isMirror) {
        cell.type = 'button';
        mirrorLabel(cell, row, column, tile.angle);
        cell.addEventListener('click', () => {
          tile.angle = 1 - tile.angle;
          moves += 1;
          mirrorLabel(cell, row, column, tile.angle);
          playTone([330]);
          updateSignals();
        });
      }
      if (tile?.type === 'lantern') {
        cell.dataset.direction = tile.direction;
        cell.setAttribute('aria-label', colorNames[tile.color] + ' lantern');
      }
      if (tile?.type === 'boat') cell.setAttribute('aria-label', colorNames[tile.color] + ' boat');
      if (tile?.type === 'rock') cell.setAttribute('aria-hidden', 'true');
      boardElement.append(cell);
    }
  }
  updateSignals();
}

next.addEventListener('click', () => {
  harborIndex = (harborIndex + 1) % harbors.length;
  loadHarbor();
  boardElement.querySelector('button').focus();
});
document.querySelector('#reset').addEventListener('click', loadHarbor);
sound.addEventListener('click', () => {
  soundOn = !soundOn;
  sound.textContent = soundOn ? 'Sound on' : 'Sound off';
  sound.setAttribute('aria-pressed', String(soundOn));
  playTone([440]);
});
new ResizeObserver(renderBeams).observe(canvas);
loadHarbor();
