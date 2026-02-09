// small utility helpers
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const saveLS = (k,v) => localStorage.setItem(k, JSON.stringify(v));
const loadLS = (k, fallback=[]) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback } catch(e){ return fallback } };

// Track if nav has been initialized to prevent duplicate listeners
let navInitialized = false;

// NAV: single shared behavior for all pages
function initNav(){
  if(navInitialized) return;
  navInitialized = true;
  
  const navToggle = $('#navToggle');
  const primaryNav = $('#primaryNav');
  
  if(navToggle && primaryNav) {
    navToggle.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isOpen = primaryNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      primaryNav.setAttribute('aria-hidden', String(!isOpen));
    });
    
    // Close nav when clicking outside
    document.addEventListener('click', (e) => {
      if(primaryNav.classList.contains('open') && 
         !primaryNav.contains(e.target) && 
         !navToggle.contains(e.target)) {
        primaryNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        primaryNav.setAttribute('aria-hidden', 'true');
      }
    });
    
    // Close nav when clicking a link
    primaryNav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        primaryNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        primaryNav.setAttribute('aria-hidden', 'true');
      });
    });
    
    // Close nav on escape key
    document.addEventListener('keydown', (e) => {
      if(e.key === 'Escape' && primaryNav.classList.contains('open')) {
        primaryNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        primaryNav.setAttribute('aria-hidden', 'true');
        navToggle.focus();
      }
    });
  }
}

// Page inits
function initHome(){
  // rotating quotes - target the .lead element
  const quotes = [
    '"There is no friend as loyal as a book." — Ernest Hemingway',
    '"So many books, so little time." — Frank Zappa',
    '"A reader lives a thousand lives before he dies." — George R.R. Martin',
    '"A room without books is like a body without a soul." — Cicero'
  ];
  let idx = 0;
  const qEl = $('.lead');
  if(qEl) {
    setInterval(()=> { 
      idx = (idx+1) % quotes.length; 
      qEl.style.opacity = '0';
      setTimeout(() => {
        qEl.textContent = quotes[idx]; 
        qEl.style.opacity = '1';
      }, 300);
    }, 5000);
    qEl.style.transition = 'opacity 0.3s ease';
  }

  // author of the day
  if(typeof BOOKS !== 'undefined' && BOOKS.length > 0) {
    const pick = BOOKS[new Date().getDate() % BOOKS.length];
    const authorName = $('#authorName');
    const authorBook = $('#authorBook');
    if(authorName) authorName.textContent = pick.author;
    if(authorBook) authorBook.textContent = pick.title;
  }

  // newsletter
  const form = document.getElementById('newsletterForm');
  if(form) {
    form.addEventListener('submit', e=>{
      e.preventDefault();
      const input = $('#newsletterEmail');
      const msg = $('#subMsg');
      const email = input.value.trim();
      if(!email || !email.includes('@')){ 
        msg.textContent = 'Enter a valid email'; 
        msg.style.color = 'crimson'; 
        input.style.borderColor = 'crimson';
        return; 
      }
      input.style.borderColor = '';
      const arr = loadLS('newsletter', []);
      if(!arr.includes(email)){ 
        arr.push(email); 
        saveLS('newsletter', arr); 
        msg.textContent = '✓ Subscribed successfully!'; 
        msg.style.color = 'var(--secondary)'; 
      } else { 
        msg.textContent = 'Already subscribed.'; 
        msg.style.color = 'var(--muted)'; 
      }
      form.reset();
    });
  }
}

function initExplorer(){
  const grid = $('#booksGrid');
  const search = $('#search');
  const genreFilter = $('#genreFilter');
  const sortBy = $('#sortBy');

  if(!grid || typeof BOOKS === 'undefined') return;

  // populate genre
  if(typeof GENRES !== 'undefined') {
    GENRES.forEach(g => {
      const opt = document.createElement('option'); 
      opt.value = g; 
      opt.textContent = g; 
      genreFilter.appendChild(opt);
    });
  }

  function render(list){
    grid.innerHTML = '';
    if(list.length === 0) {
      grid.innerHTML = '<p class="muted" style="grid-column:1/-1;text-align:center;padding:40px;">No books found matching your criteria.</p>';
      return;
    }
    list.forEach(b=>{
      const el = document.createElement('article');
      el.className = 'book-card card';
      const imgSrc = b.image || '';
      el.innerHTML = `
        <div class="book-card-image">
          ${imgSrc ? `<img src="${imgSrc}" alt="Cover of ${b.title}" onerror="this.style.display='none'">` : ''}
        </div>
        <div class="book-card-content">
          <h4>${b.title}</h4>
          <p class="meta">${b.author} • ${b.genre}</p>
          <button class="btn btn-primary openBtn" data-id="${b.id}">View Details</button>
        </div>`;
      grid.appendChild(el);
    });
    $$('.openBtn').forEach(btn => btn.addEventListener('click', e => openModal(e.target.dataset.id)));
  }

  // modal logic
  const modal = $('#modal');
  const closeModalBtn = $('#closeModal');
  
  function openModal(id){
    const book = BOOKS.find(x=>x.id===id);
    if(!book) return;
    modal.setAttribute('aria-hidden','false');
    $('#modalTitle').textContent = `${book.title} — ${book.author}`;
    $('#modalSynopsis').textContent = book.synopsis || 'No synopsis available.';
    
    // Handle cover image
    const modalCover = $('#modalCover');
    const placeholder = $('.modal-cover-placeholder');
    if(book.image) {
      modalCover.src = book.image;
      modalCover.alt = `Cover of ${book.title}`;
      modalCover.style.display = 'block';
      if(placeholder) placeholder.style.display = 'none';
      modalCover.onerror = () => {
        modalCover.style.display = 'none';
        if(placeholder) placeholder.style.display = 'block';
      };
    } else {
      modalCover.style.display = 'none';
      if(placeholder) placeholder.style.display = 'block';
    }
    
    const seq = $('#modalSeq'); 
    seq.innerHTML = ''; 
    if(book.sequels && book.sequels.length > 0) {
      book.sequels.forEach(s=>{ 
        const li=document.createElement('li'); 
        li.textContent = s; 
        seq.appendChild(li); 
      });
    } else {
      seq.innerHTML = '<li class="muted">None</li>';
    }
    
    const tbody = $('#modalRatings tbody'); 
    tbody.innerHTML = '';
    if(book.reviews && book.reviews.length > 0) {
      book.reviews.forEach(r => { 
        const tr = document.createElement('tr'); 
        tr.innerHTML = `<td>${r.user}</td><td><span class="rating-pill">${r.rating}</span></td><td>${r.comment}</td>`; 
        tbody.appendChild(tr); 
      });
    } else {
      tbody.innerHTML = '<tr><td colspan="3" class="muted">No reviews yet</td></tr>';
    }
    
    closeModalBtn.focus();
    document.body.style.overflow = 'hidden';
  }
  
  function closeModal() {
    modal.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
  }
  
  closeModalBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if(e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => { 
    if(e.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false') closeModal(); 
  });

  function applyFilters(){
    let list = BOOKS.slice();
    const q = search.value.trim().toLowerCase();
    const g = genreFilter.value;
    if(g) list = list.filter(b=>b.genre === g);
    if(q) list = list.filter(b=> b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q));
    if(sortBy && sortBy.value === 'author') list.sort((a,b)=> a.author.localeCompare(b.author));
    else list.sort((a,b)=> a.title.localeCompare(b.title));
    render(list);
  }

  [search, genreFilter, sortBy].forEach(el => el && el.addEventListener('input', applyFilters));
  applyFilters();
}

function initTracker(){
  const form = $('#trackerForm');
  const percentEl = $('#percent');
  const daysEl = $('#daysLeft');
  const bar = $('#progressBar');
  const res = $('#results');
  const saveBtn = $('#saveProgress');
  const savedList = $('#savedList');

  if(!form) return;

  function loadSaved(){
    const arr = loadLS('progress', []);
    savedList.innerHTML = '';
    if(arr.length === 0) {
      savedList.innerHTML = '<li class="muted">No saved progress yet. Start tracking!</li>';
      return;
    }
    arr.forEach((p, idx) => {
      const li = document.createElement('li');
      const title = p.title || `Saved ${new Date(p.created).toLocaleDateString()}`;
      const pct = Math.round((p.pagesRead / p.total) * 100);
      li.innerHTML = `
        <div>
          <strong>${title}</strong>
          <div class="muted small">${p.pagesRead}/${p.total} pages (${pct}%)</div>
        </div>
        <button class="btn btn-ghost" data-idx="${idx}">🗑️ Remove</button>`;
      savedList.appendChild(li);
    });
    $$('#savedList button').forEach(b => b.addEventListener('click', e => {
      const idx = Number(e.target.dataset.idx);
      const arr = loadLS('progress', []);
      arr.splice(idx,1); 
      saveLS('progress',arr); 
      loadSaved();
    }));
  }

  form.addEventListener('submit', e=>{
    e.preventDefault();
    const total = Number($('#totalPages').value);
    const read = Number($('#pagesRead').value);
    const speed = Number($('#speed').value);
    
    if(!total || total <= 0 || !speed || speed <= 0){ 
      alert('Please enter valid numbers'); 
      return; 
    }
    if(read > total) {
      alert('Pages read cannot exceed total pages');
      return;
    }
    
    const pct = Math.min(100, Math.round((read/total)*100));
    const pagesLeft = Math.max(0, total - read);
    const days = Math.ceil(pagesLeft / speed);
    
    percentEl.textContent = pct;
    daysEl.textContent = days === 0 ? '🎉 Done!' : days;
    bar.style.width = pct + '%';
    res.classList.remove('hidden');
  });

  saveBtn.addEventListener('click', ()=>{
    const total = Number($('#totalPages').value);
    const read = Number($('#pagesRead').value);
    const title = $('#bookTitle').value.trim() || 'Untitled Book';
    
    if(!total || total <= 0){ 
      alert('Please enter total pages first'); 
      return; 
    }
    
    const arr = loadLS('progress', []);
    arr.push({title, total, pagesRead: read || 0, created: new Date().toISOString()});
    saveLS('progress', arr);
    loadSaved();
    
    saveBtn.textContent = '✓ Saved!';
    setTimeout(() => { saveBtn.textContent = '💾 Save Progress'; }, 2000);
  });

  loadSaved();
}

function initRecommender(){
  const genre = $('#recGenre');
  const pickBtn = $('#pickBtn');
  const pickAgain = $('#pickAgain');
  const result = $('#recResult');
  const recTitle = $('#recTitle');
  const recAuthor = $('#recAuthor');
  const saveRec = $('#saveRec');
  const readingListEl = $('#readingList');

  if(!pickBtn || typeof BOOKS === 'undefined') return;

  if(typeof GENRES !== 'undefined') {
    GENRES.forEach(g => {
      const opt = document.createElement('option'); 
      opt.value = g; 
      opt.textContent = g; 
      genre.appendChild(opt);
    });
  }

  let currentPick = null;

  function pickBook(){
    const g = genre.value;
    const len = $('#recLength').value;
    const candidates = BOOKS.filter(b => (!g || b.genre === g) && (!len || b.length === len));
    
    if(candidates.length === 0){ 
      recTitle.textContent = 'No books found';
      recAuthor.textContent = 'Try different filters';
      result.classList.remove('hidden');
      saveRec.style.display = 'none';
      return; 
    }
    
    currentPick = candidates[Math.floor(Math.random() * candidates.length)];
    recTitle.textContent = currentPick.title;
    recAuthor.textContent = `by ${currentPick.author}`;
    result.classList.remove('hidden');
    saveRec.style.display = '';
  }

  pickBtn.addEventListener('click', pickBook);
  pickAgain.addEventListener('click', pickBook);
  
  saveRec.addEventListener('click', () => {
    if(!currentPick) return;
    const list = loadLS('readingList', []);
    if(!list.find(x=>x.id === currentPick.id)){ 
      list.push(currentPick); 
      saveLS('readingList', list); 
      loadList(); 
      saveRec.textContent = '✓ Saved!';
      setTimeout(() => { saveRec.textContent = 'Save to reading list'; }, 2000);
    } else {
      saveRec.textContent = 'Already in list';
      setTimeout(() => { saveRec.textContent = 'Save to reading list'; }, 2000);
    }
  });

  function loadList(){
    const list = loadLS('readingList', []);
    readingListEl.innerHTML = '';
    if(list.length === 0) {
      readingListEl.innerHTML = '<li class="muted">Your reading list is empty. Pick a book!</li>';
      return;
    }
    list.forEach((item, idx) => {
      const li = document.createElement('li'); 
      li.innerHTML = `
        <span><strong>${item.title}</strong> — ${item.author}</span>
        <button class="btn btn-ghost" data-idx="${idx}">🗑️</button>`;
      readingListEl.appendChild(li);
    });
    $$('#readingList button').forEach(b => b.addEventListener('click', e => {
      const idx = Number(e.target.dataset.idx);
      const arr = loadLS('readingList', []);
      arr.splice(idx, 1);
      saveLS('readingList', arr);
      loadList();
    }));
  }
  
  loadList();
}

function initFlow(){
  let playing = false;
  let audioContext = null;
  let activeNodes = [];
  let activeTimeouts = []; // Track timeouts to clear them
  let currentSound = 'rain';
  
  const btn = $('#toggleSound');
  const soundSelect = $('#soundSelect');
  
  // Sound generators using Web Audio API
  const soundGenerators = {
    rain: (ctx) => {
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = output[i];
        output[i] *= 3.5;
      }
      
      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;
      
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 400;
      
      const gain = ctx.createGain();
      gain.gain.value = 0.3;
      
      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      whiteNoise.start();
      
      return { nodes: [whiteNoise, filter, gain], sources: [whiteNoise] };
    },
    
    forest: (ctx) => {
      const nodes = [];
      const sources = [];
      
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;
      
      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.value = 300;
      windFilter.Q.value = 0.5;
      
      const windGain = ctx.createGain();
      windGain.gain.value = 0.08;
      
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.2;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 100;
      lfo.connect(lfoGain);
      lfoGain.connect(windFilter.frequency);
      lfo.start();
      
      noise.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(ctx.destination);
      noise.start();
      
      nodes.push(noise, windFilter, windGain, lfo, lfoGain);
      sources.push(noise, lfo);
      
      // Bird chirps with timeout tracking
      function createBirdChirp() {
        if (!playing) return;
        
        const osc = ctx.createOscillator();
        const chirpGain = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.value = 2000 + Math.random() * 2000;
        
        chirpGain.gain.setValueAtTime(0, ctx.currentTime);
        chirpGain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 0.05);
        chirpGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.15);
        
        osc.connect(chirpGain);
        chirpGain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
        
        const timeoutId = setTimeout(createBirdChirp, 2000 + Math.random() * 5000);
        activeTimeouts.push(timeoutId);
      }
      const initialTimeout = setTimeout(createBirdChirp, 1000);
      activeTimeouts.push(initialTimeout);
      
      return { nodes, sources };
    },
    
    fireplace: (ctx) => {
      const nodes = [];
      const sources = [];
      
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + (0.01 * white)) / 1.01;
        lastOut = output[i];
      }
      
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;
      
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 200;
      
      const gain = ctx.createGain();
      gain.gain.value = 0.4;
      
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
      
      nodes.push(noise, filter, gain);
      sources.push(noise);
      
      // Crackle sounds with timeout tracking
      function createCrackle() {
        if (!playing) return;
        
        try {
          const crackleBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.1, ctx.sampleRate);
          const crackleData = crackleBuffer.getChannelData(0);
          for (let i = 0; i < crackleData.length; i++) {
            crackleData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.02));
          }
          
          const crackle = ctx.createBufferSource();
          crackle.buffer = crackleBuffer;
          
          const crackleGain = ctx.createGain();
          crackleGain.gain.value = 0.1 + Math.random() * 0.1;
          
          const crackleFilter = ctx.createBiquadFilter();
          crackleFilter.type = 'highpass';
          crackleFilter.frequency.value = 1000 + Math.random() * 2000;
          
          crackle.connect(crackleFilter);
          crackleFilter.connect(crackleGain);
          crackleGain.connect(ctx.destination);
          crackle.start();
        } catch(e) {}
        
        const timeoutId = setTimeout(createCrackle, 100 + Math.random() * 400);
        activeTimeouts.push(timeoutId);
      }
      const initialTimeout = setTimeout(createCrackle, 500);
      activeTimeouts.push(initialTimeout);
      
      return { nodes, sources };
    },
    
    ocean: (ctx) => {
      const nodes = [];
      const sources = [];
      
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;
      
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 500;
      
      const gain = ctx.createGain();
      gain.gain.value = 0.2;
      
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.1;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.15;
      
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      lfo.start();
      
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
      
      nodes.push(noise, filter, gain, lfo, lfoGain);
      sources.push(noise, lfo);
      
      return { nodes, sources };
    },
    
    cafe: (ctx) => {
      const nodes = [];
      const sources = [];
      
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;
      
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 400;
      filter.Q.value = 0.8;
      
      const gain = ctx.createGain();
      gain.gain.value = 0.12;
      
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start();
      
      nodes.push(noise, filter, gain);
      sources.push(noise);
      
      return { nodes, sources };
    }
  };
  
  function stopAllSounds() {
    // Clear all timeouts first
    activeTimeouts.forEach(id => clearTimeout(id));
    activeTimeouts = [];
    
    // Stop and disconnect all nodes
    activeNodes.forEach(item => {
      try {
        if (item.sources) {
          item.sources.forEach(source => {
            try { source.stop(); } catch(e) {}
          });
        }
        if (item.nodes) {
          item.nodes.forEach(node => {
            try { node.disconnect(); } catch(e) {}
          });
        }
      } catch(e) {}
    });
    activeNodes = [];
  }
  
  function startSound(soundType) {
    // Create new context if needed, or resume existing one
    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    // Resume context if suspended
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }
    
    // Stop any existing sounds
    stopAllSounds();
    
    // Start new sound
    if (soundGenerators[soundType]) {
      const result = soundGenerators[soundType](audioContext);
      activeNodes.push(result);
    }
  }
  
  if(btn) {
    btn.addEventListener('click', () => {
      if (!playing) {
        // Start playing
        playing = true;
        currentSound = soundSelect ? soundSelect.value : 'rain';
        startSound(currentSound);
        btn.textContent = '🔇 Stop Sounds';
        btn.classList.add('playing');
      } else {
        // Stop playing
        playing = false;
        stopAllSounds();
        btn.textContent = '🔊 Play Cozy Sounds';
        btn.classList.remove('playing');
      }
    });
  }
  
  // Change sound while playing
  if (soundSelect) {
    soundSelect.addEventListener('change', () => {
      if (playing) {
        currentSound = soundSelect.value;
        startSound(currentSound);
      }
    });
  }
  
  // Handle custom audio file upload
  const audioUpload = $('#audioUpload');
  const customAudio = $('#customAudio');
  
  if (audioUpload && customAudio) {
    audioUpload.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        // Stop generated sounds if playing
        if (playing) {
          playing = false;
          stopAllSounds();
          btn.textContent = '🔊 Play Cozy Sounds';
          btn.classList.remove('playing');
        }
        
        const url = URL.createObjectURL(file);
        customAudio.src = url;
        customAudio.classList.remove('hidden');
        customAudio.play();
      }
    });
  }

  const completedList = $('#completedList');
  const markCompleteBtn = $('#markComplete');
  const completeInput = $('#completeTitle');
  
  function loadCompleted(){
    const arr = loadLS('completed', []);
    completedList.innerHTML = '';
    if(arr.length === 0) {
      completedList.innerHTML = '<li class="muted">No completed books yet. Keep reading!</li>';
      return;
    }
    arr.forEach((t, idx) => { 
      const li = document.createElement('li'); 
      li.innerHTML = `
        <span>📗 ${t}</span>
        <button class="btn btn-ghost" data-idx="${idx}">🗑️</button>`;
      completedList.appendChild(li); 
    });
    $$('#completedList button').forEach(b => b.addEventListener('click', e => {
      const idx = Number(e.target.dataset.idx);
      const arr = loadLS('completed', []);
      arr.splice(idx, 1);
      saveLS('completed', arr);
      loadCompleted();
    }));
  }

  if(markCompleteBtn) {
    markCompleteBtn.addEventListener('click', ()=>{
      const title = completeInput.value.trim();
      if(!title) {
        completeInput.style.borderColor = 'crimson';
        completeInput.placeholder = 'Please enter a title...';
        return;
      }
      completeInput.style.borderColor = '';
      const arr = loadLS('completed', []);
      arr.push(title); 
      saveLS('completed', arr); 
      loadCompleted();
      completeInput.value = '';
      
      markCompleteBtn.textContent = '✓ Added!';
      setTimeout(() => { markCompleteBtn.textContent = '✓ Mark Complete'; }, 2000);
    });
  }

  loadCompleted();
}

function initFeedback(){
  const form = $('#feedbackForm');
  const msg = $('#fbMsg');

  if(form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name = $('#fbName').value.trim();
      const email = $('#fbEmail').value.trim();
      const message = $('#fbMessage').value.trim();
      
      ['#fbName', '#fbEmail', '#fbMessage'].forEach(s => {
        const el = $(s);
        if(el) el.style.borderColor = '';
      });
      
      let valid = true;
      if(!name) { $('#fbName').style.borderColor = 'crimson'; valid = false; }
      if(!email.includes('@')) { $('#fbEmail').style.borderColor = 'crimson'; valid = false; }
      if(message.length < 10) { $('#fbMessage').style.borderColor = 'crimson'; valid = false; }
      
      if(!valid) {
        msg.textContent = 'Please fill all fields correctly (message min 10 chars)';
        msg.style.color = 'crimson';
        return;
      }
      
      const arr = loadLS('feedback', []);
      arr.push({name, email, message, at: new Date().toISOString()}); 
      saveLS('feedback', arr);
      msg.textContent = '✓ Thanks for your feedback!'; 
      msg.style.color = 'var(--secondary)';
      form.reset();
    });
  }

  // accordion
  $$('.acc').forEach(btn => {
    btn.addEventListener('click', () => {
      const panel = btn.nextElementSibling;
      const isOpen = panel.classList.contains('show');
      
      $$('.panel').forEach(p => p.classList.remove('show'));
      $$('.acc').forEach(b => b.classList.remove('active'));
      
      if(!isOpen) {
        panel.classList.add('show');
        btn.classList.add('active');
      }
    });
  });
}

// Auto detect which page and call init function
document.addEventListener('DOMContentLoaded', ()=>{
  // Initialize nav once for all pages
  initNav();
  
  const pageInitMap = {
    'page-home': initHome,
    'page-explorer': initExplorer,
    'page-tracker': initTracker,
    'page-recommender': initRecommender,
    'page-flow': initFlow,
    'page-feedback': initFeedback
  };
  Object.keys(pageInitMap).forEach(cls => {
    if(document.body.classList.contains(cls) && typeof pageInitMap[cls] === 'function'){
      pageInitMap[cls]();
    }
  });
});
