/* ── Character pools ───────────────────────────────────────────── */
const UPPER   = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER   = UPPER.toLowerCase();
const NUMBERS = '0123456789';
const SYMBOLS = `.+*/=°à@ç^_{}()[]-'&~"#`;

/* ── State ─────────────────────────────────────────────────────── */
let currentPassword = '';

/* ── Settings panel toggle ─────────────────────────────────────── */
function openSettings() {
    document.getElementById('settingsPanel').classList.add('open');
    document.getElementById('overlay').classList.add('show');
}

function closeSettings() {
    document.getElementById('settingsPanel').classList.remove('open');
    document.getElementById('overlay').classList.remove('show');
}

/* ── Show/hide the min-field when a checkbox changes ───────────── */
function toggleMinField(rowId, checkbox) {
    document.getElementById(rowId).style.display = checkbox.checked ? 'flex' : 'none';
}

/* ── Read & validate form, then generate ───────────────────────── */
function applyAndGenerate() {
    const length    = parseInt(document.getElementById('lengthInput').value, 10);
    const useUpper  = document.getElementById('chkUpper').checked;
    const useLower  = document.getElementById('chkLower').checked;
    const useNum    = document.getElementById('chkNumbers').checked;
    const useSym    = document.getElementById('chkSymbols').checked;
    const minNum    = useNum ? parseInt(document.getElementById('minNumbers').value, 10) || 0 : 0;
    const minSym    = useSym ? parseInt(document.getElementById('minSymbols').value, 10) || 0 : 0;

    /* ── Validation ── */
    if (isNaN(length) || length < 6 || length > 50) {
        showError('Length must be between 6 and 50.'); return;
    }
    if (!useUpper && !useLower && !useNum && !useSym) {
        showError('Select at least one character type.'); return;
    }
    if (minNum < 0 || minSym < 0) {
        showError('Minimum values cannot be negative.'); return;
    }
    if (minNum + minSym > length) {
        showError(`Minimums (${minNum} + ${minSym}) exceed total length (${length}).`); return;
    }

    clearError();
    closeSettings();
    generatePassword({ useUpper, useLower, useNum, useSym, minNum, minSym, length });
}

/* ── Core password generator ───────────────────────────────────── */
function generatePassword(config) {
    /* Re-use stored config when called from "New Password" button */
    if (config === undefined) {
        if (!window._pwdConfig) { openSettings(); return; }
        config = window._pwdConfig;
    }
    window._pwdConfig = config;

    const { useUpper, useLower, useNum, useSym, minNum, minSym, length } = config;

    /* Build the full pool for filler characters */
    let pool = '';
    if (useUpper) pool += UPPER;
    if (useLower) pool += LOWER;
    if (useNum)   pool += NUMBERS;
    if (useSym)   pool += SYMBOLS;

    /* 1. Fill guaranteed minimums first */
    const chars = [];
    pushRandom(chars, NUMBERS, minNum);
    pushRandom(chars, SYMBOLS, minSym);

    /* 2. Fill remaining slots from the full pool */
    const remaining = length - chars.length;
    pushRandom(chars, pool, remaining);

    /* 3. Fisher-Yates shuffle so minimums aren't always at position 0 */
    shuffle(chars);

    currentPassword = chars.join('');

    const pswdEl = document.getElementById('pswd');
    pswdEl.value = currentPassword;
    pswdEl.type  = 'text';

    document.getElementById('label').textContent        = 'Your password 🔓';
    document.getElementById('generateBtn').hidden       = false;
    document.getElementById('copyBtn').hidden           = false;
    document.getElementById('oeil').hidden              = false;
    document.getElementById('cacher').hidden            = true;
    document.getElementById('copyFeedback').textContent = '';
}

/* ── Pick `count` random characters from `pool` into `arr` ─────── */
function pushRandom(arr, pool, count) {
    if (!pool || count <= 0) return;
    const rand = new Uint32Array(count);
    crypto.getRandomValues(rand);
    for (let i = 0; i < count; i++) {
        arr.push(pool[rand[i] % pool.length]);
    }
}

/* ── Fisher-Yates in-place shuffle ─────────────────────────────── */
function shuffle(arr) {
    const rand = new Uint32Array(arr.length);
    crypto.getRandomValues(rand);
    for (let i = arr.length - 1; i > 0; i--) {
        const j = rand[i] % (i + 1);
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
}

/* ── Copy to clipboard ─────────────────────────────────────────── */
function copyPassword() {
    if (!currentPassword) return;
    navigator.clipboard.writeText(currentPassword).then(() => {
        const fb = document.getElementById('copyFeedback');
        fb.textContent = '✓ Copied!';
        setTimeout(() => { fb.textContent = ''; }, 2000);
    });
}

/* ── Show / Hide password ──────────────────────────────────────── */
function hidePswd() {
    const pswdEl = document.getElementById('pswd');
    if (!pswdEl.value) return;
    pswdEl.type = 'password';
    document.getElementById('oeil').hidden   = true;
    document.getElementById('cacher').hidden = false;
    document.getElementById('label').textContent = 'Your password 🔒';
}

function showPswd() {
    document.getElementById('pswd').type     = 'text';
    document.getElementById('oeil').hidden   = false;
    document.getElementById('cacher').hidden = true;
    document.getElementById('label').textContent = 'Your password 🔓';
}

/* ── Length slider live preview ────────────────────────────────── */
function updateLengthDisplay() {
    document.getElementById('lengthDisplay').textContent =
        document.getElementById('lengthInput').value;
}

/* ── Title color easter egg ────────────────────────────────────── */
function changeColor() {
    const colors = [
        'crimson','#f59e0b','#3b82f6','#10b981',
        '#8b5cf6','#ec4899','#f97316','hsl(242,81%,60%)'
    ];
    document.querySelector('h1').style.color =
        colors[Math.floor(Math.random() * colors.length)];
}

/* ── Error helpers ─────────────────────────────────────────────── */
function showError(msg) {
    const el = document.getElementById('settingsError');
    el.textContent = msg;
    el.style.display = 'block';
}
function clearError() {
    const el = document.getElementById('settingsError');
    el.textContent = '';
    el.style.display = 'none';
}

/* ── Refresh ───────────────────────────────────────────────────── */
function refreshPage() { location.reload(); }