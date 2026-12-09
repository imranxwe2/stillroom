const $ = (id) => document.getElementById(id);
const duration = 32;
const seed = [
  { id: 'framing', time: 7.2, cut: 1, author: 'Maya Chen', text: 'Give the opening wide shot another beat before the camera moves.', fixed: false },
  { id: 'title', time: 18.4, cut: 1, author: 'Sofia Reyes', text: 'Hold the title a little longer. It disappears before I can finish reading it.', fixed: false },
  { id: 'grade', time: 25.3, cut: 1, author: 'Eli Foster', text: 'The warmer grade feels right for the closing shot.', fixed: true },
];
const key = 'stillroom-notes';
const clamp = (value) => Math.min(duration, Math.max(0, value));
const percent = (value) => (value / duration * 100) + '%';
function stamp(value) {
  return '00:' + value.toFixed(1).padStart(4, '0');
}

function loadNotes() {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) return saved.filter((note) => note &&
      typeof note.id === 'string' && typeof note.text === 'string' &&
      Number.isFinite(note.time) && note.time >= 0 && note.time <= duration);
  } catch {
    // Keep the sample usable with storage disabled.
  }
  return structuredClone(seed);
}

const notes = loadNotes();
const params = new URLSearchParams(location.hash.slice(1));
const sharedTime = params.get('t');
let time = sharedTime !== null && Number.isFinite(Number(sharedTime)) ? clamp(Number(sharedTime)) : 18.4;
let cut = params.get('cut') === '2' ? 2 : 1;
let comparing = params.get('compare') === '1';
let selected = params.get('note') ?? (sharedTime === null ? 'title' : null);
let filter = 'all';
let playing = false;
let previousFrame = 0;
let animation = 0;
let replayUntil = null;
let toastTimer = 0;

const frame = $('frame');
const list = $('note-list');
const input = $('note-input');
const cutButtons = [$('cut-1'), $('cut-2')];
const filters = [...document.querySelectorAll('[data-filter]')];
const revision = document.createElement('div');
const revisedArt = $('film-art').cloneNode();
const revisedTitle = $('film-title').cloneNode(true);
revision.className = 'revision';
revision.setAttribute('aria-hidden', 'true');
revisedArt.removeAttribute('id');
revisedTitle.removeAttribute('id');
revision.append(revisedArt, document.querySelector('.film-grade').cloneNode(), revisedTitle);
frame.insertBefore(revision, frame.querySelector('.comparison-labels'));

for (let index = 0; index < 10; index++) {
  const cell = document.createElement('span');
  cell.style.backgroundPosition = (23 + index * 7) + '% ' + (42 + index * 2) + '%';
  cell.style.backgroundSize = (104 + index * 5) + '% auto';
  document.querySelector('.filmstrip').append(cell);
}

function announce(message) {
  const toast = $('toast');
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('is-visible');
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2400);
}
function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(notes));
    return true;
  } catch {
    return false;
  }
}

function titleOpacity(version) {
  const ending = version === 1 ? 18.75 : 22;
  return Math.max(0, Math.min(1, (time - 16.25) / .7, (ending - time) / .75));
}
function renderTime() {
  const display = stamp(time);
  $('seek').value = time;
  $('seek').setAttribute('aria-valuetext', display);
  $('playhead').style.setProperty('--position', percent(time));
  $('time').textContent = display;
  $('note-time').textContent = display;
  frame.style.setProperty('--zoom', String(1.025 + time * .0033));
  frame.style.setProperty('--drift', (-time * .17) + 'px');
  $('film-title').style.opacity = titleOpacity(comparing ? 1 : cut);
  revisedTitle.style.opacity = titleOpacity(2);
}
function renderCut() {
  frame.dataset.cut = comparing ? '1' : String(cut);
  frame.classList.toggle('is-comparing', comparing);
  $('compare-slider').hidden = !comparing;
  $('frame-label').replaceChildren('V' + cut, document.createElement('i'), cut === 1 ? 'ORIGINAL' : 'REVISED');
  cutButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(!comparing && cut === index + 1)));
  $('compare').setAttribute('aria-pressed', String(comparing));
  renderTime();
}
function goTo(nextTime) {
  time = clamp(nextTime);
  replayUntil = null;
  renderTime();
}
function setPlaying(next) {
  cancelAnimationFrame(animation);
  playing = next;
  $('play').classList.toggle('is-playing', next);
  $('play').setAttribute('aria-label', next ? 'Pause' : 'Play');
  if (next) {
    previousFrame = performance.now();
    animation = requestAnimationFrame(tick);
  }
}
function tick(now) {
  const end = replayUntil ?? duration;
  time = Math.min(end, time + (now - previousFrame) / 1000);
  previousFrame = now;
  renderTime();
  if (time >= end) {
    replayUntil = null;
    setPlaying(false);
  } else {
    animation = requestAnimationFrame(tick);
  }
}
function togglePlayback() {
  if (playing) {
    replayUntil = null;
    setPlaying(false);
    return;
  }
  if (time >= duration) goTo(0);
  setPlaying(true);
}

function showNote(note) {
  selected = note.id;
  setPlaying(false);
  if (!comparing) cut = note.fixed ? 2 : note.cut;
  goTo(note.time);
  renderCut();
  renderNotes();
  list.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' });
}
function makeButton(label, className) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = label;
  return button;
}
function makeCard(note) {
  const active = selected === note.id;
  const card = document.createElement('article');
  card.className = 'note-card' + (active ? ' is-active' : '');
  const heading = document.createElement('header');
  const jump = makeButton(stamp(note.time), 'note-jump');
  jump.setAttribute('aria-label', 'Jump to note at ' + stamp(note.time));
  if (active) jump.setAttribute('aria-current', 'true');
  jump.addEventListener('click', () => {
    showNote(note);
    list.querySelector('.is-active .note-jump')?.focus({ preventScroll: true });
  });
  const status = document.createElement('span');
  status.className = 'note-status' + (note.fixed ? ' is-resolved' : '');
  status.textContent = note.fixed ? '✓ Fixed in V2' : 'Open';
  heading.append(jump, status);
  const body = document.createElement('p');
  body.textContent = note.text;
  const meta = document.createElement('div');
  meta.className = 'note-meta';
  meta.textContent = note.author + ' · V' + note.cut;
  card.append(heading, body, meta);
  if (active) {
    const action = makeButton(note.fixed ? 'Reopen note' : 'Mark fixed in V2', 'note-action');
    action.addEventListener('click', () => {
      note.fixed = !note.fixed;
      if (note.fixed) comparing = false;
      showNote(note);
      const saved = persist();
      announce(saved ? (note.fixed ? 'Marked fixed in V2' : 'Note reopened') : 'Change saved for this session');
      (list.querySelector('.is-active .note-action') ?? document.querySelector('.filters [aria-pressed="true"]'))?.focus({ preventScroll: true });
    });
    card.append(action);
  }
  return card;
}
function makeMarker(note) {
  const marker = makeButton('', 'marker' + (note.id === selected ? ' is-active' : '') + (note.fixed ? ' is-resolved' : ''));
  marker.style.left = percent(note.time);
  marker.title = stamp(note.time) + ' · ' + note.text;
  marker.setAttribute('aria-label', 'Review note at ' + stamp(note.time));
  marker.addEventListener('click', () => {
    filter = 'all';
    showNote(note);
    list.querySelector('.is-active .note-jump')?.focus({ preventScroll: true });
  });
  return marker;
}
function renderNotes() {
  const ordered = [...notes].sort((first, second) => first.time - second.time);
  const resolved = notes.filter((note) => note.fixed).length;
  const visible = ordered.filter((note) => filter === 'all' || (filter === 'resolved') === note.fixed);
  $('note-count').textContent = notes.length;
  $('open-count').textContent = (notes.length - resolved) + ' open · ' + resolved + ' resolved';
  $('marker-count').textContent = notes.length + (notes.length === 1 ? ' marker' : ' markers');
  filters.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
  list.replaceChildren(...visible.map(makeCard));
  if (!visible.length) {
    const empty = document.createElement('p');
    empty.className = 'empty-notes';
    empty.textContent = filter === 'all' ? 'No notes yet.' : 'No ' + filter + ' notes.';
    list.append(empty);
  }
  $('markers').replaceChildren(...ordered.map(makeMarker));
}

cutButtons.forEach((button, index) => button.addEventListener('click', () => {
  cut = index + 1;
  comparing = false;
  renderCut();
}));
$('compare').addEventListener('click', () => {
  comparing = !comparing;
  renderCut();
});
$('compare-slider').addEventListener('input', (event) => {
  frame.style.setProperty('--split', event.target.value + '%');
});
$('play').addEventListener('click', togglePlayback);
$('replay').addEventListener('click', () => {
  setPlaying(false);
  const end = time > .1 ? time : 3;
  goTo(end - 3);
  replayUntil = end;
  setPlaying(true);
});
$('seek').addEventListener('input', (event) => goTo(Number(event.target.value)));
$('fullscreen').addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await $('viewer').requestFullscreen();
  } catch {
    announce('Fullscreen is unavailable in this browser.');
  }
});
document.addEventListener('fullscreenchange', () => {
  $('fullscreen').setAttribute('aria-label', document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen');
});
filters.forEach((button) => button.addEventListener('click', () => {
  filter = button.dataset.filter;
  renderNotes();
}));
input.addEventListener('focus', () => setPlaying(false));
input.addEventListener('input', () => input.setCustomValidity(''));
$('note-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    input.setCustomValidity('Enter a review note.');
    input.reportValidity();
    return;
  }
  const id = globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2);
  const note = { id, time: Math.round(time * 10) / 10, cut, author: 'You', text, fixed: false };
  notes.push(note);
  input.value = '';
  filter = 'all';
  const saved = persist();
  showNote(note);
  announce(saved ? 'Note added at ' + stamp(note.time) : 'Note saved for this session');
});
$('share').addEventListener('click', () => {
  setPlaying(false);
  const url = new URL(location.href);
  const moment = new URLSearchParams({ t: time.toFixed(1), cut: String(cut) });
  if (comparing) moment.set('compare', '1');
  if (seed.some((note) => note.id === selected && Math.abs(note.time - time) < .11)) moment.set('note', selected);
  url.hash = moment.toString();
  $('share-url').value = url.href;
  $('share-dialog').showModal();
  $('share-url').select();
});
$('copy-link').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('share-url').value);
    $('share-dialog').close();
    announce('Moment link copied');
  } catch {
    $('share-url').focus();
    $('share-url').select();
  }
});
document.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input, textarea, button, dialog, a, [contenteditable]')) return;
  if (event.code === 'Space') {
    event.preventDefault();
    togglePlayback();
  }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    goTo(time + (event.key === 'ArrowRight' ? 1 : -1));
  }
});

renderCut();
renderNotes();
