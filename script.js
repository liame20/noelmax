const $ = (id) => document.getElementById(id);
const scene = $('scene'), handle = $('handle'), flap = $('flap-top');
let progress = 0, startX = 0, dragging = false, opened = false, timers = [];

function setProgress(value) {
    progress = Math.min(1, Math.max(0, value));
    scene.style.setProperty('--p', progress);
    handle.setAttribute('aria-valuenow', Math.round(progress * 100));
}

function open() {
    if (opened) return;
    opened = true;
    dragging = false;
    setProgress(1);
    const later = (ms, fn) => timers.push(setTimeout(fn, ms));
    later(180, () => scene.classList.add('opening'));
    later(460, () => scene.classList.add('flipped'));
    later(720, () => flap.classList.add('behind'));
    later(840, () => scene.classList.add('rising'));
    later(1400, () => {
        scene.classList.add('opened');
        $('envelope-stage').setAttribute('aria-hidden', 'true');
        $('card-stage').setAttribute('aria-hidden', 'false');
    });
}

function release() {
    if (!dragging) return;
    dragging = false;
    if (progress >= 0.58) open();
    else setProgress(0);
}

handle.addEventListener('pointerdown', (e) => {
    if (opened) return;
    dragging = true;
    startX = e.clientX;
    handle.setPointerCapture(e.pointerId);
});
handle.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    setProgress((e.clientX - startX) / $('tear').offsetWidth);
    if (progress >= 0.96) open();
});
handle.addEventListener('pointerup', release);
handle.addEventListener('pointercancel', release);
handle.addEventListener('keydown', (e) => {
    if (['ArrowRight', 'Enter', ' '].includes(e.key)) { e.preventDefault(); open(); }
});

$('replay').addEventListener('click', () => {
    timers.forEach(clearTimeout);
    timers = [];
    opened = dragging = false;
    scene.classList.remove('opening', 'flipped', 'rising', 'opened');
    flap.classList.remove('behind');
    $('envelope-stage').setAttribute('aria-hidden', 'false');
    $('card-stage').setAttribute('aria-hidden', 'true');
    setProgress(0);
});