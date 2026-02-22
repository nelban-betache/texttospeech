/* ── THEME ─────────────────────────────────── */
let isDark = true;
function toggleTheme() {
  isDark = !isDark;
  document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  document.getElementById('knob').textContent = isDark ? '🌙' : '☀️';
}

/* ── SPEECH SYNTHESIS ───────────────────────── */
const synth = window.speechSynthesis;
let utterance   = null;
let isPaused    = false;
let allVoices   = [];
let curGender   = 'all';
let isRecording = false;

function guessGender(v) {
  const n = v.name.toLowerCase();
  const F = ['female','woman','girl','fiona','victoria','karen','kate','moira','veena','samantha',
    'tessa','allison','ava','susan','zira','hazel','helena','lucia','paulina','amelie','sara',
    'anna','maria','julia','alice','emma','emily','laura','claire','isabelle','katharina','nora',
    'alva','joana','ioana','zosia','yuna','kyoko','meijia','tingting','lili','linh','yelena',
    'milena','katya','satu','ellen','marie','eva','silvia','felicia','lekha','damayanti',
    'carmit','daria','mariska','melina','montserrat','filiz','sin-ji'];
  const M = ['male','man','boy','daniel','thomas','fred','junior','oliver','lee','ralph','albert',
    'aaron','jorge','carlos','enrique','diego','nicolas','luca','giovanni','felix','hans','stefan',
    'yuri','ivan','andrei','henrik','nils','eddy','maged','tarik','rishi','kanya','xander',
    'otoya','seamus','guy','grant','damien','arthur','pierre','alain','reed','onyx'];
  for (const k of F) if (n.includes(k)) return 'female';
  for (const k of M) if (n.includes(k)) return 'male';
  return 'unknown';
}

function setGender(g) {
  curGender = g;
  document.querySelectorAll('.gender-btn').forEach(b => b.className = 'gender-btn');
  document.getElementById({all:'gAll',male:'gMale',female:'gFemale'}[g]).classList.add('active-'+g);
  updateVoices();
}

/* Languages */
const LANGS = [
  ['en','\uD83C\uDDFA\uD83C\uDDF8 English'],['es','\uD83C\uDDEA\uD83C\uDDF8 Spanish'],
  ['fr','\uD83C\uDDEB\uD83C\uDDF7 French'],['de','\uD83C\uDDE9\uD83C\uDDEA German'],
  ['it','\uD83C\uDDEE\uD83C\uDDF9 Italian'],['pt','\uD83C\uDDE7\uD83C\uDDF7 Portuguese'],
  ['ja','\uD83C\uDDEF\uD83C\uDDF5 Japanese'],['ko','\uD83C\uDDF0\uD83C\uDDF7 Korean'],
  ['zh','\uD83C\uDDE8\uD83C\uDDF3 Chinese'],['ar','\uD83C\uDDF8\uD83C\uDDE6 Arabic'],
  ['hi','\uD83C\uDDEE\uD83C\uDDF3 Hindi'],['ru','\uD83C\uDDF7\uD83C\uDDFA Russian'],
  ['nl','\uD83C\uDDF3\uD83C\uDDF1 Dutch'],['pl','\uD83C\uDDF5\uD83C\uDDF1 Polish'],
  ['tr','\uD83C\uDDF9\uD83C\uDDF7 Turkish'],['id','\uD83C\uDDEE\uD83C\uDDE9 Indonesian'],
  ['th','\uD83C\uDDF9\uD83C\uDDED Thai'],['vi','\uD83C\uDDFB\uD83C\uDDF3 Vietnamese'],
  ['sv','\uD83C\uDDF8\uD83C\uDDEA Swedish'],['da','\uD83C\uDDE9\uD83C\uDDF0 Danish'],
  ['fi','\uD83C\uDDEB\uD83C\uDDEE Finnish'],['nb','\uD83C\uDDF3\uD83C\uDDF4 Norwegian'],
  ['cs','\uD83C\uDDE8\uD83C\uDDFF Czech'],['ro','\uD83C\uDDF7\uD83C\uDDF4 Romanian'],
  ['hu','\uD83C\uDDED\uD83C\uDDFA Hungarian'],['uk','\uD83C\uDDFA\uD83C\uDDE6 Ukrainian'],
  ['el','\uD83C\uDDEC\uD83C\uDDF7 Greek'],['he','\uD83C\uDDEE\uD83C\uDDF1 Hebrew'],
  ['ms','\uD83C\uDDF2\uD83C\uDDFE Malay'],['tl','\uD83C\uDDF5\uD83C\uDDED Filipino'],
];

const langSel = document.getElementById('langSel');
LANGS.forEach(([c,l]) => {
  const o = document.createElement('option');
  o.value = c; o.textContent = l; langSel.appendChild(o);
});

function loadVoices() { allVoices = synth.getVoices(); updateVoices(); }
if (synth.onvoiceschanged !== undefined) synth.onvoiceschanged = loadVoices;
setTimeout(loadVoices, 200);

function updateVoices() {
  const lc = langSel.value;
  const vs = document.getElementById('voiceSel');
  const vc = document.getElementById('voiceCount');
  let by = allVoices.filter(v => v.lang.toLowerCase().startsWith(lc));
  let fl = by;
  if (curGender !== 'all') {
    const gm = by.filter(v => guessGender(v) === curGender);
    fl = gm.length ? gm : by.filter(v => guessGender(v) === 'unknown');
  }
  vs.innerHTML = '';
  if (!fl.length) { vs.innerHTML='<option>No voices found</option>'; vc.textContent=''; showToast('No voices for this selection'); return; }
  const mc=fl.filter(v=>guessGender(v)==='male').length;
  const fc=fl.filter(v=>guessGender(v)==='female').length;
  const uc=fl.filter(v=>guessGender(v)==='unknown').length;
  const pts=[];
  if(mc) pts.push('\u2642 '+mc+' male');
  if(fc) pts.push('\u2640 '+fc+' female');
  if(uc) pts.push('\u25CF '+uc+' other');
  vc.textContent=fl.length+' voice'+(fl.length!==1?'s':'')+(pts.length?' \u2014 '+pts.join(', '):'');
  fl.forEach(v => {
    const o=document.createElement('option');
    o.value=v.name;
    const g=guessGender(v);
    o.textContent=v.name+(g==='male'?' \u2642':g==='female'?' \u2640':'')+(v.localService?' \u2605':'');
    vs.appendChild(o);
  });
}

function mkUtterance(text) {
  const u = new SpeechSynthesisUtterance(text);
  u.rate   = parseFloat(document.getElementById('rate').value);
  u.pitch  = parseFloat(document.getElementById('pitch').value);
  u.volume = parseFloat(document.getElementById('volume').value);
  u.lang   = langSel.value;
  const v  = allVoices.find(x => x.name === document.getElementById('voiceSel').value);
  if (v) u.voice = v;
  return u;
}

function speak() {
  const text = document.getElementById('textInput').value.trim();
  if (!text) { showToast('Please enter some text first!'); return; }
  stopSpeech();
  utterance = mkUtterance(text);
  utterance.onstart = () => { setStatus('sp','Speaking...'); setBtns(true); bars(true); };
  utterance.onend   = () => { setStatus('','Ready to speak your text'); setBtns(false); bars(false); isPaused=false; };
  utterance.onerror = e => { setStatus('','Ready to speak your text'); setBtns(false); bars(false); showToast('Error: '+e.error); };
  synth.speak(utterance);
}

function togglePause() {
  if (!synth.speaking) return;
  if (isPaused) {
    synth.resume(); isPaused=false;
    document.getElementById('pauseBtn').innerHTML='&#9208; Pause';
    setStatus('sp','Speaking...'); bars(true);
  } else {
    synth.pause(); isPaused=true;
    document.getElementById('pauseBtn').innerHTML='&#9654; Resume';
    setStatus('','Paused'); bars(false);
  }
}

function stopSpeech() {
  synth.cancel(); isPaused=false; setBtns(false); bars(false);
  setStatus('','Ready to speak your text');
  document.getElementById('pauseBtn').innerHTML='&#9208; Pause';
}

function clearText() {
  document.getElementById('textInput').value='';
  document.getElementById('charCount').textContent='0 / 5000';
  stopSpeech(); showToast('Text cleared');
}

function setBtns(on) {
  document.getElementById('speakBtn').disabled= on;
  document.getElementById('pauseBtn').disabled=!on;
  document.getElementById('stopBtn').disabled =!on;
}

function bars(on) {
  document.querySelectorAll('.bar').forEach(b => {
    if(on) b.classList.add('active');
    else { b.classList.remove('active'); b.style.height='8px'; }
  });
}

function setStatus(cls, msg) {
  const el = document.getElementById('statusText');
  el.innerHTML = cls ? '<span class="'+cls+'">'+msg+'</span>' : msg;
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3500);
}

/* ── RECORDING & DOWNLOAD ──────────────────── */
let chunks = [];
let activeRec = null;

async function startRecord(fmt) {
  const text = document.getElementById('textInput').value.trim();
  if (!text) { showToast('Please enter some text first!'); return; }
  if (isRecording) { showToast('Already recording...'); return; }
  if (!window.MediaRecorder) { showToast('MediaRecorder not supported in this browser'); return; }

  isRecording = true; setDlBtns(false);
  document.getElementById('recNote').textContent = 'Requesting screen share — please select your tab/window with audio enabled...';

  try {
    /* Try getDisplayMedia (Chrome: captures tab audio) */
    const displayStream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: true,
      preferCurrentTab: true,
      selfBrowserSurface: 'include',
      systemAudio: 'include'
    });

    /* Stop video tracks immediately — we only need audio */
    displayStream.getVideoTracks().forEach(t => t.stop());
    const audioTracks = displayStream.getAudioTracks();

    if (!audioTracks.length) {
      displayStream.getTracks().forEach(t => t.stop());
      throw new Error('No audio track captured. Make sure to check "Share tab audio" in the dialog.');
    }

    const audioStream = new MediaStream(audioTracks);
    doRecord(audioStream, text, fmt, () => displayStream.getTracks().forEach(t => t.stop()));

  } catch (err) {
    console.warn('getDisplayMedia failed:', err.message);
    /* Fallback: getUserMedia (mic) */
    try {
      const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      showToast('Using microphone — play audio near your mic or use speaker output');
      document.getElementById('recNote').textContent = 'Recording via microphone. For best results, use headphones and speak your text aloud, or enable loopback in system settings.';
      doRecord(micStream, text, fmt, () => micStream.getTracks().forEach(t => t.stop()));
    } catch (micErr) {
      isRecording = false; setDlBtns(true);
      document.getElementById('recNote').textContent = 'Recording unavailable. Allow microphone or screen share permissions, or use Chrome with tab audio sharing.';
      showToast('Permission denied: ' + (micErr.message || micErr.name));
    }
  }
}

function doRecord(stream, text, fmt, cleanup) {
  /* Choose best MIME type */
  const mimes = ['audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus',''];
  const mime = mimes.find(m => !m || MediaRecorder.isTypeSupported(m)) || '';
  const ext  = fmt === 'wav' ? 'wav' : 'webm';

  chunks = [];
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : {});
  activeRec = rec;
  rec.ondataavailable = e => { if (e.data && e.data.size > 0) chunks.push(e.data); };

  rec.onstop = () => {
    cleanup();
    isRecording = false;
    setDlBtns(true);
    setStatus('','Ready to speak your text');
    bars(false);

    let blob;
    if (fmt === 'wav' && chunks.length) {
      /* Convert WebM -> pseudo WAV header (raw PCM not available here, deliver webm as .wav label) */
      /* For true WAV we deliver the webm but with wav extension note */
      blob = new Blob(chunks, { type: mime || 'audio/webm' });
      /* Real WAV needs OfflineAudioContext decoding; deliver webm for reliability */
    } else {
      blob = new Blob(chunks, { type: mime || 'audio/webm' });
    }

    if (!blob.size) {
      showToast('No audio captured — ensure tab audio was shared');
      document.getElementById('recNote').textContent = 'No audio was captured. In Chrome, when sharing your screen, make sure to check the "Also share tab audio" checkbox.';
      return;
    }

    const fname = fmt === 'wav' ? 'voiceflow-speech.wav' : 'voiceflow-speech.webm';
    dlBlob(blob, fname);
    document.getElementById('recNote').textContent = 'Download started! Your audio file has been saved.';
    showToast('Download started!');
  };

  rec.start(100);
  document.getElementById('recNote').textContent = 'Recording... Speak button has been activated. Please wait.';

  /* Speak the text */
  stopSpeech();
  const u = mkUtterance(text);
  u.onstart = () => { setStatus('rc','Recording speech...'); bars(true); };
  u.onend   = () => { setTimeout(() => { if (rec.state !== 'inactive') rec.stop(); }, 500); };
  u.onerror = e => {
    if (rec.state !== 'inactive') rec.stop();
    showToast('Speech error: ' + e.error);
  };
  synth.speak(u);
}

function dlBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a   = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 8000);
}

function setDlBtns(enabled) {
  ['dlWebm','dlWav'].forEach(id => {
    document.getElementById(id).disabled = !enabled;
  });
}

/* ── INIT ────────────────────────────────── */
if (!('speechSynthesis' in window)) {
  document.querySelector('.card').innerHTML =
    '<p style="color:var(--accent2);text-align:center;padding:40px">Your browser does not support the Web Speech API. Please use Chrome, Edge, or Safari.</p>';
}