// small utility helpers
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const saveLS = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const loadLS = (k, fallback = []) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? fallback;
  } catch (e) {
    return fallback;
  }
};
const isValidEmail = email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// Track if nav has been initialized to prevent duplicate listeners
let navInitialized = false;

// NAV: single shared behavior for all pages
function initNav() {
  if (navInitialized) return;
  navInitialized = true;

  const navToggle = $('#navToggle');
  const primaryNav = $('#primaryNav');

  if (navToggle && primaryNav) {
    const mobileQuery = window.matchMedia('(max-width: 879px)');

    function setNavState(isOpen) {
      primaryNav.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
      if (mobileQuery.matches) {
        primaryNav.setAttribute('aria-hidden', String(!isOpen));
      } else {
        primaryNav.removeAttribute('aria-hidden');
      }
    }

    function syncNavForViewport() {
      if (!mobileQuery.matches) {
        setNavState(false);
      } else {
        primaryNav.setAttribute('aria-hidden', String(!primaryNav.classList.contains('open')));
      }
    }

    syncNavForViewport();
    if (typeof mobileQuery.addEventListener === 'function') {
      mobileQuery.addEventListener('change', syncNavForViewport);
    }

    navToggle.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      setNavState(!primaryNav.classList.contains('open'));
    });

    // Close nav when clicking outside
    document.addEventListener('click', (e) => {
      if (
        primaryNav.classList.contains('open') &&
        !primaryNav.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        setNavState(false);
      }
    });

    // Close nav when clicking a link
    primaryNav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        setNavState(false);
      });
    });

    // Close nav on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && primaryNav.classList.contains('open')) {
        setNavState(false);
        navToggle.focus();
      }
    });
  }
}

// Page inits
function initHome() {
  // rotating quotes - target the .lead element
  const quotes = [
    '"A room without books is like a body without a soul." — Cicero',
    '"There is no friend as loyal as a book." — Ernest Hemingway',
    '"So many books, so little time." — Frank Zappa',
    '"A reader lives a thousand lives before he dies." — George R.R. Martin'
  ];
  let idx = 0;
  const qEl = $('.lead');
  if (qEl) {
    qEl.style.transition = 'opacity 0.3s ease';
    setInterval(() => {
      idx = (idx + 1) % quotes.length;
      qEl.style.opacity = '0';
      setTimeout(() => {
        qEl.textContent = quotes[idx];
        qEl.style.opacity = '1';
      }, 300);
    }, 5000);
  }

  // author of the day
  if (typeof BOOKS !== 'undefined' && BOOKS.length > 0) {
    const pick = BOOKS[new Date().getDate() % BOOKS.length];
    const authorName = $('#authorName');
    const authorBook = $('#authorBook');
    if (authorName) authorName.textContent = pick.author;
    if (authorBook) authorBook.textContent = pick.title;
  }

  // newsletter
  const form = document.getElementById('newsletterForm');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const input = $('#newsletterEmail');
      const msg = $('#subMsg');
      const email = input.value.trim();
      if (!isValidEmail(email)) {
        msg.textContent = 'Enter a valid email address.';
        msg.style.color = 'crimson';
        input.style.borderColor = 'crimson';
        return;
      }
      const normalizedEmail = email.toLowerCase();
      input.style.borderColor = '';
      const arr = loadLS('newsletter', []);
      if (!arr.some(e => typeof e === 'string' && e.toLowerCase() === normalizedEmail)) {
        arr.push(normalizedEmail);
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

function initExplorer() {
  const grid = $('#booksGrid');
  const search = $('#search');
  const genreFilter = $('#genreFilter');
  const sortBy = $('#sortBy');

  if (!grid || typeof BOOKS === 'undefined') return;

  // populate genre
  if (typeof GENRES !== 'undefined') {
    GENRES.forEach(g => {
      const opt = document.createElement('option');
      opt.value = g;
      opt.textContent = g;
      genreFilter.appendChild(opt);
    });
  }

  function render(list) {
    grid.innerHTML = '';
    if (list.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'muted';
      empty.style.gridColumn = '1 / -1';
      empty.style.textAlign = 'center';
      empty.style.padding = '40px';
      empty.textContent = 'No books found matching your criteria.';
      grid.appendChild(empty);
      return;
    }

    list.forEach(b => {
      const el = document.createElement('article');
      el.className = 'book-card card';

      const imgWrap = document.createElement('div');
      imgWrap.className = 'book-card-image';
      if (b.image) {
        const img = document.createElement('img');
        img.src = b.image;
        img.alt = `Cover of ${b.title}`;
        img.loading = 'lazy';
        img.addEventListener('error', () => img.remove());
        imgWrap.appendChild(img);
      }

      const content = document.createElement('div');
      content.className = 'book-card-content';

      const title = document.createElement('h4');
      title.textContent = b.title;

      const meta = document.createElement('p');
      meta.className = 'meta';
      meta.textContent = `${b.author} • ${b.genre}`;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-primary openBtn';
      btn.dataset.id = b.id;
      btn.textContent = 'View Details';

      content.append(title, meta, btn);
      el.append(imgWrap, content);

      el.addEventListener('click', () => openModal(b.id));
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openModal(b.id);
      });

      grid.appendChild(el);
    });
  }

  // modal logic
  const modal = $('#modal');
  const closeModalBtn = $('#closeModal');
  let lastFocusedEl = null;

  function openModal(id) {
    const book = BOOKS.find(x => x.id === id);
    if (!book) return;

    lastFocusedEl = document.activeElement;
    modal.setAttribute('aria-hidden', 'false');
    $('#modalTitle').textContent = `${book.title} — ${book.author}`;
    $('#modalSynopsis').textContent = book.synopsis || 'No synopsis available.';

    // Handle cover image
    const modalCover = $('#modalCover');
    const placeholder = $('.modal-cover-placeholder');
    if (book.image) {
      modalCover.src = book.image;
      modalCover.alt = `Cover of ${book.title}`;
      modalCover.style.display = 'block';
      if (placeholder) placeholder.style.display = 'none';
      modalCover.onerror = () => {
        modalCover.style.display = 'none';
        if (placeholder) placeholder.style.display = 'block';
      };
    } else {
      modalCover.removeAttribute('src');
      modalCover.style.display = 'none';
      if (placeholder) placeholder.style.display = 'block';
    }

    const seq = $('#modalSeq');
    seq.innerHTML = '';
    if (book.sequels && book.sequels.length > 0) {
      book.sequels.forEach(s => {
        const li = document.createElement('li');
        li.textContent = s;
        seq.appendChild(li);
      });
    } else {
      const li = document.createElement('li');
      li.className = 'muted';
      li.textContent = 'None';
      seq.appendChild(li);
    }

    const tbody = $('#modalRatings tbody');
    tbody.innerHTML = '';
    if (book.reviews && book.reviews.length > 0) {
      book.reviews.forEach(r => {
        const tr = document.createElement('tr');

        const userTd = document.createElement('td');
        userTd.textContent = r.user;

        const ratingTd = document.createElement('td');
        const pill = document.createElement('span');
        pill.className = 'rating-pill';
        pill.textContent = String(r.rating);
        ratingTd.appendChild(pill);

        const commentTd = document.createElement('td');
        commentTd.textContent = r.comment;

        tr.append(userTd, ratingTd, commentTd);
        tbody.appendChild(tr);
      });
    } else {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 3;
      td.className = 'muted';
      td.textContent = 'No reviews yet';
      tr.appendChild(td);
      tbody.appendChild(tr);
    }

    closeModalBtn.focus();
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  closeModalBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', e => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false') closeModal();
  });

  function applyFilters() {
    let list = BOOKS.slice();
    const q = search.value.trim().toLowerCase();
    const g = genreFilter.value;
    if (g) list = list.filter(b => b.genre === g);
    if (q) {
      list = list.filter(
        b => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
      );
    }
    if (sortBy && sortBy.value === 'author') {
      list.sort((a, b) => a.author.localeCompare(b.author));
    } else {
      list.sort((a, b) => a.title.localeCompare(b.title));
    }
    render(list);
  }

  [search, genreFilter, sortBy].forEach(el => el && el.addEventListener('input', applyFilters));
  applyFilters();
}

function initTracker() {
  const form = $('#trackerForm');
  const percentEl = $('#percent');
  const daysEl = $('#daysLeft');
  const bar = $('#progressBar');
  const res = $('#results');
  const saveBtn = $('#saveProgress');
  const savedList = $('#savedList');
  const msgEl = $('#trackerMsg');

  if (!form) return;

  function showMessage(text, isError = false) {
    if (!msgEl) return;
    msgEl.textContent = text;
    msgEl.style.color = isError ? 'crimson' : 'var(--secondary)';
  }

  function loadSaved() {
    const arr = loadLS('progress', []);
    savedList.innerHTML = '';
    if (arr.length === 0) {
      const li = document.createElement('li');
      li.className = 'muted';
      li.textContent = 'No saved progress yet. Start tracking!';
      savedList.appendChild(li);
      return;
    }

    arr.forEach((p, idx) => {
      const li = document.createElement('li');
      const total = Number(p.total) > 0 ? Number(p.total) : 1;
      const pagesRead = Math.min(total, Math.max(0, Number(p.pagesRead) || 0));
      const title = p.title || `Saved ${new Date(p.created).toLocaleDateString()}`;
      const pct = Math.min(100, Math.round((pagesRead / total) * 100));

      const info = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = title;
      const sub = document.createElement('div');
      sub.className = 'muted small';
      sub.textContent = `${pagesRead}/${total} pages (${pct}%)`;
      info.append(strong, sub);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn btn-ghost';
      removeBtn.textContent = '🗑️ Remove';
      removeBtn.addEventListener('click', () => {
        const current = loadLS('progress', []);
        current.splice(idx, 1);
        saveLS('progress', current);
        loadSaved();
      });

      li.append(info, removeBtn);
      savedList.appendChild(li);
    });
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const total = Number($('#totalPages').value);
    const readRaw = $('#pagesRead').value.trim();
    const read = readRaw === '' ? 0 : Number(readRaw);
    const speed = Number($('#speed').value);

    if (!Number.isFinite(total) || total <= 0 || !Number.isFinite(speed) || speed <= 0) {
      showMessage('Please enter valid positive numbers for total pages and reading speed.', true);
      return;
    }
    if (!Number.isFinite(read) || read < 0) {
      showMessage('Pages read cannot be negative.', true);
      return;
    }
    if (read > total) {
      showMessage('Pages read cannot exceed total pages.', true);
      return;
    }

    showMessage('');
    const pct = Math.min(100, Math.round((read / total) * 100));
    const pagesLeft = Math.max(0, total - read);
    const days = Math.ceil(pagesLeft / speed);

    percentEl.textContent = pct;
    daysEl.textContent = days === 0 ? '🎉 Done!' : days;
    bar.style.width = pct + '%';
    res.classList.remove('hidden');
  });

  let saveBtnTimer = null;

  saveBtn.addEventListener('click', () => {
    const total = Number($('#totalPages').value);
    const readRaw = $('#pagesRead').value.trim();
    const read = readRaw === '' ? 0 : Number(readRaw);
    const title = $('#bookTitle').value.trim() || 'Untitled Book';

    if (!Number.isFinite(total) || total <= 0) {
      showMessage('Please enter a valid total page count before saving.', true);
      return;
    }
    if (!Number.isFinite(read) || read < 0) {
      showMessage('Pages read cannot be negative.', true);
      return;
    }
    if (read > total) {
      showMessage('Pages read cannot exceed total pages.', true);
      return;
    }

    const arr = loadLS('progress', []);
    arr.push({ title, total, pagesRead: read, created: new Date().toISOString() });
    saveLS('progress', arr);
    loadSaved();
    showMessage('✓ Progress saved!');

    saveBtn.textContent = '✓ Saved!';
    clearTimeout(saveBtnTimer);
    saveBtnTimer = setTimeout(() => {
      saveBtn.textContent = '💾 Save Progress';
    }, 2000);
  });

  loadSaved();
}

function initRecommender() {
  const genre = $('#recGenre');
  const pickBtn = $('#pickBtn');
  const pickAgain = $('#pickAgain');
  const result = $('#recResult');
  const recTitle = $('#recTitle');
  const recAuthor = $('#recAuthor');
  const saveRec = $('#saveRec');
  const readingListEl = $('#readingList');

  if (!pickBtn || typeof BOOKS === 'undefined') return;

  if (typeof GENRES !== 'undefined') {
    GENRES.forEach(g => {
      const opt = document.createElement('option');
      opt.value = g;
      opt.textContent = g;
      genre.appendChild(opt);
    });
  }

  let currentPick = null;

  function pickBook() {
    const g = genre.value;
    const len = $('#recLength').value;
    const candidates = BOOKS.filter(b => (!g || b.genre === g) && (!len || b.length === len));

    if (candidates.length === 0) {
      currentPick = null;
      recTitle.textContent = 'No books found';
      recAuthor.textContent = 'Try different filters';
      result.classList.remove('hidden');
      saveRec.style.display = 'none';
      return;
    }

    const pool =
      currentPick && candidates.length > 1
        ? candidates.filter(b => b.id !== currentPick.id)
        : candidates;

    currentPick = pool[Math.floor(Math.random() * pool.length)];
    recTitle.textContent = currentPick.title;
    recAuthor.textContent = `by ${currentPick.author}`;
    result.classList.remove('hidden');
    saveRec.style.display = '';
  }

  pickBtn.addEventListener('click', pickBook);
  pickAgain.addEventListener('click', pickBook);

  let saveRecTimer = null;

  saveRec.addEventListener('click', () => {
    if (!currentPick) return;
    const list = loadLS('readingList', []);
    if (!list.find(x => x.id === currentPick.id)) {
      list.push(currentPick);
      saveLS('readingList', list);
      loadList();
      saveRec.textContent = '✓ Saved!';
    } else {
      saveRec.textContent = 'Already in list';
    }
    clearTimeout(saveRecTimer);
    saveRecTimer = setTimeout(() => {
      saveRec.textContent = 'Save to reading list';
    }, 2000);
  });

  function loadList() {
    const list = loadLS('readingList', []);
    readingListEl.innerHTML = '';
    if (list.length === 0) {
      const li = document.createElement('li');
      li.className = 'muted';
      li.textContent = 'Your reading list is empty. Pick a book!';
      readingListEl.appendChild(li);
      return;
    }

    list.forEach((item, idx) => {
      const li = document.createElement('li');

      const span = document.createElement('span');
      const strong = document.createElement('strong');
      strong.textContent = item.title;
      span.append(strong, document.createTextNode(` — ${item.author}`));

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn btn-ghost';
      removeBtn.setAttribute('aria-label', `Remove ${item.title} from reading list`);
      removeBtn.textContent = '🗑️';
      removeBtn.addEventListener('click', () => {
        const arr = loadLS('readingList', []);
        arr.splice(idx, 1);
        saveLS('readingList', arr);
        loadList();
      });

      li.append(span, removeBtn);
      readingListEl.appendChild(li);
    });
  }

  loadList();
}

function initFlow() {
  let playing = false;
  let audioContext = null;
  let activeNodes = [];
  const activeTimeouts = new Set(); // Track pending timeouts without unbounded growth
  let currentSound = 'rain';
  let currentAudioUrl = null;

  const btn = $('#toggleSound');
  const soundSelect = $('#soundSelect');
  const audioUpload = $('#audioUpload');
  const customAudio = $('#customAudio');

  function scheduleTimeout(fn, delay) {
    const id = setTimeout(() => {
      activeTimeouts.delete(id);
      fn();
    }, delay);
    activeTimeouts.add(id);
    return id;
  }

  // Sound generators using Web Audio API
  const soundGenerators = {
    rain: (ctx) => {
      const bufferSize = 2 * ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.02 * white) / 1.02;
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

        scheduleTimeout(createBirdChirp, 2000 + Math.random() * 5000);
      }
      scheduleTimeout(createBirdChirp, 1000);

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
        output[i] = (lastOut + 0.01 * white) / 1.01;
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
          const crackleBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.1), ctx.sampleRate);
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
        } catch (e) {}

        scheduleTimeout(createCrackle, 100 + Math.random() * 400);
      }
      scheduleTimeout(createCrackle, 500);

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
    activeTimeouts.forEach(id => clearTimeout(id));
    activeTimeouts.clear();

    activeNodes.forEach(item => {
      try {
        if (item.sources) {
          item.sources.forEach(source => {
            try {
              source.stop();
            } catch (e) {}
          });
        }
        if (item.nodes) {
          item.nodes.forEach(node => {
            try {
              node.disconnect();
            } catch (e) {}
          });
        }
      } catch (e) {}
    });
    activeNodes = [];
  }

  function stopGeneratedUI() {
    if (!playing) return;
    playing = false;
    stopAllSounds();
    if (btn) {
      btn.textContent = '🔊 Play Cozy Sounds';
      btn.classList.remove('playing');
    }
  }

  function startSound(soundType) {
    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }

    if (audioContext.state === 'suspended') {
      audioContext.resume().catch(() => {});
    }

    stopAllSounds();

    if (soundGenerators[soundType]) {
      const result = soundGenerators[soundType](audioContext);
      activeNodes.push(result);
    }
  }

  if (btn) {
    btn.addEventListener('click', () => {
      if (!playing) {
        if (customAudio && !customAudio.paused) {
          customAudio.pause();
        }
        playing = true;
        currentSound = soundSelect ? soundSelect.value : 'rain';
        startSound(currentSound);
        btn.textContent = '🔇 Stop Sounds';
        btn.classList.add('playing');
      } else {
        stopGeneratedUI();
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
  if (audioUpload && customAudio) {
    audioUpload.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        stopGeneratedUI();

        if (currentAudioUrl) {
          URL.revokeObjectURL(currentAudioUrl);
        }
        currentAudioUrl = URL.createObjectURL(file);
        customAudio.src = currentAudioUrl;
        customAudio.classList.remove('hidden');
        customAudio.play().catch(() => {});
      }
    });

    customAudio.addEventListener('play', () => {
      stopGeneratedUI();
    });

    window.addEventListener('beforeunload', () => {
      if (currentAudioUrl) {
        URL.revokeObjectURL(currentAudioUrl);
      }
    });
  }

  const completedList = $('#completedList');
  const markCompleteBtn = $('#markComplete');
  const completeInput = $('#completeTitle');
  const completeForm = $('#completeForm');

  function loadCompleted() {
    if (!completedList) return;
    const arr = loadLS('completed', []);
    completedList.innerHTML = '';
    if (arr.length === 0) {
      const li = document.createElement('li');
      li.className = 'muted';
      li.textContent = 'No completed books yet. Keep reading!';
      completedList.appendChild(li);
      return;
    }

    arr.forEach((t, idx) => {
      const li = document.createElement('li');

      const span = document.createElement('span');
      span.textContent = `📗 ${t}`;

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn btn-ghost';
      removeBtn.setAttribute('aria-label', `Remove ${t} from completed books`);
      removeBtn.textContent = '🗑️';
      removeBtn.addEventListener('click', () => {
        const current = loadLS('completed', []);
        current.splice(idx, 1);
        saveLS('completed', current);
        loadCompleted();
      });

      li.append(span, removeBtn);
      completedList.appendChild(li);
    });
  }

  let markCompleteTimer = null;

  function addCompletedBook() {
    const title = completeInput.value.trim();
    if (!title) {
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

    if (markCompleteBtn) {
      markCompleteBtn.textContent = '✓ Added!';
      clearTimeout(markCompleteTimer);
      markCompleteTimer = setTimeout(() => {
        markCompleteBtn.textContent = '✓ Mark Complete';
      }, 2000);
    }
  }

  if (completeForm) {
    completeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      addCompletedBook();
    });
  } else if (markCompleteBtn) {
    markCompleteBtn.addEventListener('click', addCompletedBook);
  }

  loadCompleted();
}

function initFeedback() {
  const form = $('#feedbackForm');
  const msg = $('#fbMsg');

  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name = $('#fbName').value.trim();
      const email = $('#fbEmail').value.trim();
      const message = $('#fbMessage').value.trim();

      ['#fbName', '#fbEmail', '#fbMessage'].forEach(s => {
        const el = $(s);
        if (el) el.style.borderColor = '';
      });

      let valid = true;
      if (!name) {
        $('#fbName').style.borderColor = 'crimson';
        valid = false;
      }
      if (!isValidEmail(email)) {
        $('#fbEmail').style.borderColor = 'crimson';
        valid = false;
      }
      if (message.length < 10) {
        $('#fbMessage').style.borderColor = 'crimson';
        valid = false;
      }

      if (!valid) {
        msg.textContent = 'Please fill all fields correctly (valid email, message min 10 chars).';
        msg.style.color = 'crimson';
        return;
      }

      const arr = loadLS('feedback', []);
      arr.push({ name, email, message, at: new Date().toISOString() });
      saveLS('feedback', arr);
      msg.textContent = '✓ Thanks for your feedback!';
      msg.style.color = 'var(--secondary)';
      form.reset();
    });
  }

  // accordion
  $$('.acc').forEach(btn => {
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', () => {
      const panel = btn.nextElementSibling;
      const isOpen = panel.classList.contains('show');

      $$('.panel').forEach(p => p.classList.remove('show'));
      $$('.acc').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        panel.classList.add('show');
        btn.classList.add('active');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

function registerServiceWorker() {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
    navigator.serviceWorker.register('./service-worker.js').catch(() => {});
  }
}

// Auto detect which page and call init function
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  registerServiceWorker();

  const pageInitMap = {
    'page-home': initHome,
    'page-explorer': initExplorer,
    'page-tracker': initTracker,
    'page-recommender': initRecommender,
    'page-flow': initFlow,
    'page-feedback': initFeedback
  };
  Object.keys(pageInitMap).forEach(cls => {
    if (document.body.classList.contains(cls) && typeof pageInitMap[cls] === 'function') {
      pageInitMap[cls]();
    }
  });
});
