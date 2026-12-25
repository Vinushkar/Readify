// ============================================================================
// Readify — Shared Utilities, Theme, Toast, Cross-Page Shelf & Page Modules
// ============================================================================

const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));

const saveLS = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch (e) {}
};

const loadLS = (k, fallback = []) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? fallback;
  } catch (e) {
    return fallback;
  }
};

const isValidEmail = email => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const THEME_META_COLORS = {
  light: '#6b442e',
  sepia: '#5e3721',
  dark: '#151311'
};

// Create crisp inline SVG icons safely without innerHTML
function createIcon(name, className = 'icon-sm') {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', className);
  svg.setAttribute('aria-hidden', 'true');

  if (name === 'star') {
    svg.setAttribute('fill', 'currentColor');
    const poly = document.createElementNS(ns, 'polygon');
    poly.setAttribute(
      'points',
      '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2'
    );
    svg.appendChild(poly);
    return svg;
  }

  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');

  const paths = {
    bookmark: ['M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z'],
    bookmarkFilled: ['M19 21l-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z'],
    trash: ['M3 6h18', 'M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6', 'M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2'],
    check: ['M20 6 9 17l-5-5'],
    book: ['M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20']
  };

  if (name === 'bookmarkFilled') {
    svg.setAttribute('fill', 'currentColor');
  }

  (paths[name] || paths.book).forEach(d => {
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
  });

  return svg;
}

// Toast notifications with optional Undo callback
function showToast(message, options = {}) {
  let container = $('#toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    container.setAttribute('aria-live', 'polite');
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');

  const text = document.createElement('span');
  text.textContent = message;
  toast.appendChild(text);

  let dismissed = false;
  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    toast.remove();
  };

  if (typeof options.undoFn === 'function') {
    const undoBtn = document.createElement('button');
    undoBtn.type = 'button';
    undoBtn.className = 'toast-undo';
    undoBtn.textContent = 'Undo';
    undoBtn.addEventListener('click', () => {
      options.undoFn();
      dismiss();
    });
    toast.appendChild(undoBtn);
  }

  container.appendChild(toast);
  setTimeout(dismiss, options.duration || 4200);
}

// Shared Catalog & Shelf Helpers
function formatLengthLabel(length) {
  if (length === 'short') return 'Short';
  if (length === 'medium') return 'Medium';
  if (length === 'long') return 'Long';
  return '';
}

function getBookReviews(book) {
  const base = Array.isArray(book.reviews) ? book.reviews : [];
  const customMap = loadLS('bookReviews', {});
  const custom = Array.isArray(customMap[book.id]) ? customMap[book.id] : [];
  return [...custom, ...base];
}

function getAverageRating(book) {
  const reviews = getBookReviews(book);
  if (reviews.length === 0) return 0;
  const sum = reviews.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);
  return sum / reviews.length;
}

function isInReadingList(bookId) {
  const list = loadLS('readingList', []);
  return list.some(item => item.id === bookId);
}

function toggleReadingList(book) {
  const list = loadLS('readingList', []);
  const existingIdx = list.findIndex(item => item.id === book.id);
  if (existingIdx >= 0) {
    const removed = list[existingIdx];
    list.splice(existingIdx, 1);
    saveLS('readingList', list);
    showToast(`Removed "${book.title}" from your reading list`, {
      undoFn: () => {
        const current = loadLS('readingList', []);
        if (!current.some(x => x.id === removed.id)) {
          current.splice(Math.min(existingIdx, current.length), 0, removed);
          saveLS('readingList', current);
          window.dispatchEvent(new CustomEvent('readify:shelf-updated'));
        }
      }
    });
    window.dispatchEvent(new CustomEvent('readify:shelf-updated'));
    return false;
  } else {
    list.push({
      id: book.id,
      title: book.title,
      author: book.author,
      genre: book.genre,
      image: book.image,
      pages: book.pages
    });
    saveLS('readingList', list);
    showToast(`Saved "${book.title}" to your reading list`);
    window.dispatchEvent(new CustomEvent('readify:shelf-updated'));
    return true;
  }
}

function normalizeCompletedEntry(entry) {
  if (typeof entry === 'string') {
    return { title: entry, completedAt: null };
  }
  return {
    title: entry && entry.title ? String(entry.title) : 'Untitled Book',
    completedAt: entry && entry.completedAt ? entry.completedAt : null
  };
}

function addCompletedBookRecord(title) {
  const arr = loadLS('completed', []);
  arr.unshift({ title, completedAt: new Date().toISOString() });
  saveLS('completed', arr);
  window.dispatchEvent(new CustomEvent('readify:shelf-updated'));
}

// ============================================================================
// THEME SWITCHER (Light / Sepia / Dark)
// ============================================================================
function initTheme() {
  const buttons = $$('[data-theme-choice]');
  if (buttons.length === 0) return;

  function applyTheme(theme, persist = false) {
    const valid = theme === 'sepia' || theme === 'dark' ? theme : 'light';
    document.documentElement.setAttribute('data-theme', valid);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_META_COLORS[valid]);

    buttons.forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.themeChoice === valid));
    });

    if (persist) {
      try {
        localStorage.setItem('readify_theme', valid);
      } catch (e) {}
    }
  }

  let initial = 'light';
  try {
    const stored = localStorage.getItem('readify_theme');
    if (stored === 'light' || stored === 'sepia' || stored === 'dark') {
      initial = stored;
    }
  } catch (e) {}

  applyTheme(initial, false);

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      applyTheme(btn.dataset.themeChoice, true);
    });
  });
}

// ============================================================================
// NAVIGATION (shared across all pages)
// ============================================================================
let navInitialized = false;

function initNav() {
  if (navInitialized) return;
  navInitialized = true;

  const navToggle = $('#navToggle');
  const primaryNav = $('#primaryNav');

  if (!navToggle || !primaryNav) return;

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

  navToggle.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();
    setNavState(!primaryNav.classList.contains('open'));
  });

  document.addEventListener('click', e => {
    if (
      primaryNav.classList.contains('open') &&
      !primaryNav.contains(e.target) &&
      !navToggle.contains(e.target)
    ) {
      setNavState(false);
    }
  });

  primaryNav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => setNavState(false));
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && primaryNav.classList.contains('open')) {
      setNavState(false);
      navToggle.focus();
    }
  });
}

// ============================================================================
// HOME PAGE
// ============================================================================
function initHome() {
  // Rotating literary quotes
  const quotes = [
    '"A room without books is like a body without a soul." — Cicero',
    '"There is no friend as loyal as a book." — Ernest Hemingway',
    '"So many books, so little time." — Frank Zappa',
    '"A reader lives a thousand lives before he dies." — George R.R. Martin'
  ];
  let idx = 0;
  const qEl = $('.lead');
  if (qEl) {
    setInterval(() => {
      idx = (idx + 1) % quotes.length;
      qEl.style.opacity = '0';
      setTimeout(() => {
        qEl.textContent = quotes[idx];
        qEl.style.opacity = '1';
      }, 300);
    }, 5500);
  }

  // Featured Book & Author of the Day
  if (typeof BOOKS !== 'undefined' && BOOKS.length > 0) {
    const pick = BOOKS[new Date().getDate() % BOOKS.length];
    const authorName = $('#authorName');
    const authorBook = $('#authorBook');
    const featuredCover = $('#featuredCover');
    const featuredLink = $('#featuredBookLink');

    if (authorBook) authorBook.textContent = pick.title;
    if (authorName) authorName.textContent = `by ${pick.author} • ${pick.genre}`;
    if (featuredCover && pick.image) {
      featuredCover.src = pick.image;
      featuredCover.alt = `Cover of ${pick.title}`;
    }
    if (featuredLink) {
      featuredLink.href = `explorer.html?book=${encodeURIComponent(pick.id)}`;
    }
  }

  // Live Reading Snapshot stats
  function updateSnapshot() {
    const saved = loadLS('readingList', []);
    const progress = loadLS('progress', []);
    const completed = loadLS('completed', []);

    const statSaved = $('#statSaved');
    const statProgress = $('#statProgress');
    const statCompleted = $('#statCompleted');

    if (statSaved) statSaved.textContent = String(saved.length);
    if (statProgress) statProgress.textContent = String(progress.length);
    if (statCompleted) statCompleted.textContent = String(completed.length);
  }
  updateSnapshot();
  window.addEventListener('readify:shelf-updated', updateSnapshot);

  // Newsletter signup
  const form = $('#newsletterForm');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const input = $('#newsletterEmail');
      const msg = $('#subMsg');
      const email = input.value.trim();

      if (!isValidEmail(email)) {
        msg.textContent = 'Enter a valid email address.';
        msg.style.color = 'var(--danger)';
        input.classList.add('input-error');
        return;
      }

      const normalizedEmail = email.toLowerCase();
      input.classList.remove('input-error');
      const arr = loadLS('newsletter', []);
      if (!arr.some(entry => typeof entry === 'string' && entry.toLowerCase() === normalizedEmail)) {
        arr.push(normalizedEmail);
        saveLS('newsletter', arr);
        msg.textContent = 'Subscribed to weekly picks.';
        msg.style.color = 'var(--secondary)';
        showToast('Subscribed to weekly book picks');
      } else {
        msg.textContent = 'Already subscribed.';
        msg.style.color = 'var(--muted)';
      }
      form.reset();
    });
  }
}

// ============================================================================
// BOOK EXPLORER
// ============================================================================
function initExplorer() {
  const grid = $('#booksGrid');
  const search = $('#search');
  const genreChipsWrap = $('#genreChips');
  const sortBy = $('#sortBy');
  const resultsCount = $('#resultsCount');
  const clearFiltersBtn = $('#clearFilters');

  if (!grid || typeof BOOKS === 'undefined') return;

  let activeGenre = '';
  let activeBookId = null;
  let selectedRating = 5;

  // Build genre filter chips
  function renderGenreChips() {
    if (!genreChipsWrap || typeof GENRES === 'undefined') return;
    genreChipsWrap.innerHTML = '';

    const allGenres = ['', ...GENRES];
    allGenres.forEach(g => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip' + (activeGenre === g ? ' active' : '');
      btn.setAttribute('aria-pressed', String(activeGenre === g));
      btn.textContent = g || 'All Genres';
      btn.addEventListener('click', () => {
        activeGenre = g;
        renderGenreChips();
        applyFilters();
      });
      genreChipsWrap.appendChild(btn);
    });
  }

  function render(list) {
    grid.innerHTML = '';

    if (resultsCount) {
      resultsCount.textContent = `Showing ${list.length} of ${BOOKS.length} books`;
    }

    const hasFilters = Boolean(search.value.trim() || activeGenre || (sortBy && sortBy.value !== 'title'));
    if (clearFiltersBtn) {
      clearFiltersBtn.classList.toggle('hidden', !hasFilters);
    }

    if (list.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'muted';
      empty.style.gridColumn = '1 / -1';
      empty.style.textAlign = 'center';
      empty.style.padding = '48px 16px';
      empty.textContent = 'No books match your search or selected genre.';
      grid.appendChild(empty);
      return;
    }

    list.forEach(b => {
      const saved = isInReadingList(b.id);
      const avg = getAverageRating(b);

      const el = document.createElement('article');
      el.className = 'book-card';

      const imgWrap = document.createElement('div');
      imgWrap.className = 'book-card-image';

      if (b.image) {
        const img = document.createElement('img');
        img.src = b.image;
        img.alt = `Cover of ${b.title}`;
        img.loading = 'lazy';
        img.addEventListener('error', () => {
          img.remove();
          const fb = document.createElement('div');
          fb.className = 'book-card-fallback';
          fb.append(createIcon('book', 'icon-lg'));
          imgWrap.appendChild(fb);
        });
        imgWrap.appendChild(img);
      }

      if (avg > 0) {
        const ratingBadge = document.createElement('span');
        ratingBadge.className = 'book-rating-badge';
        ratingBadge.setAttribute('aria-label', `Rated ${avg.toFixed(1)} out of 5`);
        ratingBadge.append(createIcon('star', 'icon-sm'), document.createTextNode(avg.toFixed(1)));
        imgWrap.appendChild(ratingBadge);
      }

      if (saved) {
        const savedBadge = document.createElement('span');
        savedBadge.className = 'book-saved-badge';
        savedBadge.title = 'In your reading list';
        savedBadge.appendChild(createIcon('bookmarkFilled', 'icon-sm'));
        imgWrap.appendChild(savedBadge);
      }

      const content = document.createElement('div');
      content.className = 'book-card-content';

      const tags = document.createElement('div');
      tags.className = 'book-card-tags';

      const genrePill = document.createElement('span');
      genrePill.className = 'pill';
      genrePill.textContent = b.genre;
      tags.appendChild(genrePill);

      if (b.length) {
        const lenPill = document.createElement('span');
        lenPill.className = 'pill';
        lenPill.textContent = formatLengthLabel(b.length);
        tags.appendChild(lenPill);
      }

      const title = document.createElement('h3');
      title.textContent = b.title;

      const meta = document.createElement('p');
      meta.className = 'meta';
      meta.textContent = b.author;

      const actions = document.createElement('div');
      actions.className = 'book-card-actions';

      const openBtn = document.createElement('button');
      openBtn.type = 'button';
      openBtn.className = 'btn btn-primary btn-sm openBtn';
      openBtn.dataset.id = b.id;
      openBtn.textContent = 'View Details';

      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'btn btn-ghost btn-icon';
      saveBtn.setAttribute('aria-label', saved ? `Remove ${b.title} from reading list` : `Save ${b.title} to reading list`);
      saveBtn.title = saved ? 'Remove from reading list' : 'Save to reading list';
      saveBtn.appendChild(createIcon(saved ? 'bookmarkFilled' : 'bookmark', 'icon-sm'));

      saveBtn.addEventListener('click', e => {
        e.stopPropagation();
        toggleReadingList(b);
        applyFilters();
      });

      openBtn.addEventListener('click', e => {
        e.stopPropagation();
        openModal(b.id);
      });

      actions.append(openBtn, saveBtn);
      content.append(tags, title, meta, actions);
      el.append(imgWrap, content);

      el.addEventListener('click', () => openModal(b.id));
      grid.appendChild(el);
    });
  }

  // Modal logic
  const modal = $('#modal');
  const closeModalBtn = $('#closeModal');
  const modalSaveBtn = $('#modalSaveBtn');
  const modalTrackLink = $('#modalTrackLink');
  const reviewForm = $('#reviewForm');
  const reviewMsg = $('#reviewMsg');
  const starButtons = $$('#starPicker .star-btn');
  let lastFocusedEl = null;

  function updateStarPicker(value) {
    selectedRating = value;
    starButtons.forEach(btn => {
      const r = Number(btn.dataset.rating);
      btn.classList.toggle('active', r <= value);
      btn.setAttribute('aria-checked', String(r === value));
    });
  }

  starButtons.forEach(btn => {
    btn.addEventListener('click', () => updateStarPicker(Number(btn.dataset.rating)));
  });

  function renderModalReviews(book) {
    const tbody = $('#modalRatings tbody');
    tbody.innerHTML = '';
    const reviews = getBookReviews(book);

    if (reviews.length > 0) {
      reviews.forEach(r => {
        const tr = document.createElement('tr');

        const userTd = document.createElement('td');
        userTd.textContent = r.user;

        const ratingTd = document.createElement('td');
        const pill = document.createElement('span');
        pill.className = 'rating-pill';
        pill.append(createIcon('star', 'icon-sm'), document.createTextNode(String(r.rating)));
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
      td.textContent = 'No reviews yet. Be the first to review!';
      tr.appendChild(td);
      tbody.appendChild(tr);
    }
  }

  function renderModalPills(book) {
    const pillsWrap = $('#modalPills');
    if (!pillsWrap) return;
    pillsWrap.innerHTML = '';

    const avg = getAverageRating(book);
    const items = [
      { text: book.genre, cls: 'pill pill-accent' },
      book.pages ? { text: `${book.pages} pages`, cls: 'pill' } : null,
      book.year ? { text: String(book.year), cls: 'pill' } : null,
      avg > 0 ? { text: `${avg.toFixed(1)} / 5`, cls: 'pill pill-success', star: true } : null
    ].filter(Boolean);

    items.forEach(item => {
      const span = document.createElement('span');
      span.className = item.cls;
      if (item.star) span.appendChild(createIcon('star', 'icon-sm'));
      span.appendChild(document.createTextNode(item.text));
      pillsWrap.appendChild(span);
    });
  }

  function updateModalSaveButton(book) {
    if (!modalSaveBtn) return;
    const saved = isInReadingList(book.id);
    modalSaveBtn.textContent = saved ? 'Saved in Reading List' : 'Save to Reading List';
    modalSaveBtn.className = saved ? 'btn btn-secondary btn-sm' : 'btn btn-primary btn-sm';
  }

  function openModal(id) {
    const book = BOOKS.find(x => x.id === id);
    if (!book) return;

    activeBookId = book.id;
    lastFocusedEl = document.activeElement;
    modal.setAttribute('aria-hidden', 'false');

    $('#modalTitle').textContent = book.title;
    const authorEl = $('#modalAuthor');
    if (authorEl) authorEl.textContent = `by ${book.author}`;
    $('#modalSynopsis').textContent = book.synopsis || 'No synopsis available.';

    renderModalPills(book);
    updateModalSaveButton(book);

    if (modalTrackLink) {
      modalTrackLink.href = `tracker.html?book=${encodeURIComponent(book.id)}`;
    }

    const modalCover = $('#modalCover');
    const placeholder = $('.modal-cover-placeholder');
    if (book.image) {
      modalCover.src = book.image;
      modalCover.alt = `Cover of ${book.title}`;
      modalCover.style.display = 'block';
      if (placeholder) placeholder.style.display = 'none';
      modalCover.onerror = () => {
        modalCover.removeAttribute('src');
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
      li.textContent = 'Standalone title';
      seq.appendChild(li);
    }

    renderModalReviews(book);
    if (reviewForm) reviewForm.reset();
    if (reviewMsg) reviewMsg.textContent = '';
    updateStarPicker(5);

    closeModalBtn.focus();
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    activeBookId = null;
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  if (modalSaveBtn) {
    modalSaveBtn.addEventListener('click', () => {
      const book = BOOKS.find(x => x.id === activeBookId);
      if (!book) return;
      toggleReadingList(book);
      updateModalSaveButton(book);
      applyFilters();
    });
  }

  if (reviewForm) {
    reviewForm.addEventListener('submit', e => {
      e.preventDefault();
      const book = BOOKS.find(x => x.id === activeBookId);
      if (!book) return;

      const userInput = $('#reviewUser');
      const commentInput = $('#reviewComment');
      const user = userInput.value.trim();
      const comment = commentInput.value.trim();

      userInput.classList.remove('input-error');
      commentInput.classList.remove('input-error');

      if (!user || !comment) {
        if (!user) userInput.classList.add('input-error');
        if (!comment) commentInput.classList.add('input-error');
        if (reviewMsg) {
          reviewMsg.textContent = 'Please enter your name and a short review.';
          reviewMsg.style.color = 'var(--danger)';
        }
        return;
      }

      const customMap = loadLS('bookReviews', {});
      const list = Array.isArray(customMap[book.id]) ? customMap[book.id] : [];
      list.unshift({
        user,
        rating: selectedRating,
        comment,
        at: new Date().toISOString()
      });
      customMap[book.id] = list;
      saveLS('bookReviews', customMap);

      renderModalReviews(book);
      renderModalPills(book);
      applyFilters();

      reviewForm.reset();
      updateStarPicker(5);
      if (reviewMsg) {
        reviewMsg.textContent = 'Review posted.';
        reviewMsg.style.color = 'var(--secondary)';
      }
      showToast(`Posted review for "${book.title}"`);
    });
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

    if (activeGenre) {
      list = list.filter(b => b.genre === activeGenre);
    }
    if (q) {
      list = list.filter(
        b =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.genre.toLowerCase().includes(q)
      );
    }

    const mode = sortBy ? sortBy.value : 'title';
    if (mode === 'author') {
      list.sort((a, b) => a.author.localeCompare(b.author));
    } else if (mode === 'rating') {
      list.sort((a, b) => getAverageRating(b) - getAverageRating(a) || a.title.localeCompare(b.title));
    } else if (mode === 'pages') {
      list.sort((a, b) => (a.pages || 9999) - (b.pages || 9999));
    } else {
      list.sort((a, b) => a.title.localeCompare(b.title));
    }

    render(list);
  }

  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener('click', () => {
      search.value = '';
      activeGenre = '';
      if (sortBy) sortBy.value = 'title';
      renderGenreChips();
      applyFilters();
    });
  }

  [search, sortBy].forEach(el => el && el.addEventListener('input', applyFilters));
  window.addEventListener('readify:shelf-updated', () => {
    applyFilters();
    if (activeBookId) {
      const book = BOOKS.find(x => x.id === activeBookId);
      if (book) updateModalSaveButton(book);
    }
  });

  renderGenreChips();
  applyFilters();

  // Deep link support (?book=b2)
  const params = new URLSearchParams(window.location.search);
  const requestedBook = params.get('book');
  if (requestedBook && BOOKS.some(b => b.id === requestedBook)) {
    openModal(requestedBook);
  }
}

// ============================================================================
// PROGRESS TRACKER
// ============================================================================
function initTracker() {
  const form = $('#trackerForm');
  const titleInput = $('#bookTitle');
  const totalInput = $('#totalPages');
  const readInput = $('#pagesRead');
  const speedInput = $('#speed');
  const catalogList = $('#bookCatalogList');
  const percentEl = $('#percent');
  const daysEl = $('#daysLeft');
  const finishDateEl = $('#finishDate');
  const bar = $('#progressBar');
  const res = $('#results');
  const saveBtn = $('#saveProgress');
  const savedList = $('#savedList');
  const msgEl = $('#trackerMsg');

  if (!form) return;

  // Populate catalog datalist from BOOKS + readingList
  function populateCatalog() {
    if (!catalogList) return;
    catalogList.innerHTML = '';
    const seen = new Set();

    const addOption = title => {
      if (!title || seen.has(title)) return;
      seen.add(title);
      const opt = document.createElement('option');
      opt.value = title;
      catalogList.appendChild(opt);
    };

    if (typeof BOOKS !== 'undefined') {
      BOOKS.forEach(b => addOption(b.title));
    }
    loadLS('readingList', []).forEach(b => addOption(b.title));
  }

  // Auto-fill total pages when matching catalog book is selected
  if (titleInput && typeof BOOKS !== 'undefined') {
    const syncPagesForTitle = () => {
      const val = titleInput.value.trim().toLowerCase();
      const match = BOOKS.find(b => b.title.toLowerCase() === val);
      if (match && match.pages && !totalInput.value) {
        totalInput.value = String(match.pages);
      }
    };
    titleInput.addEventListener('change', syncPagesForTitle);
    titleInput.addEventListener('input', () => {
      const val = titleInput.value.trim().toLowerCase();
      const match = BOOKS.find(b => b.title.toLowerCase() === val);
      if (match && match.pages) {
        totalInput.value = String(match.pages);
      }
    });
  }

  // Deep link support (?book=b2)
  if (typeof BOOKS !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const bookId = params.get('book');
    if (bookId) {
      const match = BOOKS.find(b => b.id === bookId);
      if (match) {
        titleInput.value = match.title;
        if (match.pages) totalInput.value = String(match.pages);
        if (!readInput.value) readInput.value = '0';
      }
    }
  }

  function showMessage(text, isError = false) {
    if (!msgEl) return;
    msgEl.textContent = text;
    msgEl.style.color = isError ? 'var(--danger)' : 'var(--secondary)';
  }

  function formatTargetDate(days) {
    if (days === 0) return 'Finished';
    const target = new Date();
    target.setDate(target.getDate() + days);
    return target.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  function loadSaved() {
    const arr = loadLS('progress', []);
    savedList.innerHTML = '';

    if (arr.length === 0) {
      const li = document.createElement('li');
      li.className = 'empty-state';
      li.textContent = 'No books in progress yet. Enter a book above or pick one from the Book Explorer.';
      savedList.appendChild(li);
      return;
    }

    arr.forEach((p, idx) => {
      const total = Number(p.total) > 0 ? Number(p.total) : 1;
      const pagesRead = Math.min(total, Math.max(0, Number(p.pagesRead) || 0));
      const title = p.title || `Saved ${new Date(p.created).toLocaleDateString()}`;
      const pct = Math.min(100, Math.round((pagesRead / total) * 100));

      const li = document.createElement('li');
      li.className = 'progress-item';

      const top = document.createElement('div');
      top.className = 'progress-item-top';

      const info = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = title;
      const sub = document.createElement('div');
      sub.className = 'muted small';
      sub.textContent = `${pagesRead} / ${total} pages (${pct}%)`;
      info.append(strong, sub);

      const pctPill = document.createElement('span');
      pctPill.className = pct === 100 ? 'pill pill-success' : 'pill pill-accent';
      pctPill.textContent = pct === 100 ? 'Ready to finish' : `${total - pagesRead} left`;
      top.append(info, pctPill);

      const progWrap = document.createElement('div');
      progWrap.className = 'progress progress-sm';
      const progBar = document.createElement('div');
      progBar.className = 'progress-bar';
      progBar.style.width = `${pct}%`;
      progWrap.appendChild(progBar);

      const controls = document.createElement('div');
      controls.className = 'progress-item-controls';

      const quickWrap = document.createElement('div');
      quickWrap.className = 'quick-update';

      const updatePages = newPages => {
        const clamped = Math.min(total, Math.max(0, Math.round(newPages)));
        const current = loadLS('progress', []);
        if (!current[idx]) return;
        current[idx].pagesRead = clamped;
        current[idx].updatedAt = new Date().toISOString();
        saveLS('progress', current);
        loadSaved();
        showToast(`Updated "${title}" to ${clamped}/${total} pages`);
      };

      const plus10 = document.createElement('button');
      plus10.type = 'button';
      plus10.className = 'btn btn-ghost btn-sm';
      plus10.textContent = '+10p';
      plus10.addEventListener('click', () => updatePages(pagesRead + 10));

      const plus25 = document.createElement('button');
      plus25.type = 'button';
      plus25.className = 'btn btn-ghost btn-sm';
      plus25.textContent = '+25p';
      plus25.addEventListener('click', () => updatePages(pagesRead + 25));

      const directInput = document.createElement('input');
      directInput.type = 'number';
      directInput.min = '0';
      directInput.max = String(total);
      directInput.value = String(pagesRead);
      directInput.className = 'quick-pages-input';
      directInput.setAttribute('aria-label', `Pages read for ${title}`);

      const applyBtn = document.createElement('button');
      applyBtn.type = 'button';
      applyBtn.className = 'btn btn-ghost btn-sm';
      applyBtn.textContent = 'Set';
      applyBtn.addEventListener('click', () => {
        const parsed = Number(directInput.value);
        if (!Number.isFinite(parsed) || parsed < 0 || parsed > total) {
          showMessage(`Enter a page number between 0 and ${total}.`, true);
          return;
        }
        showMessage('');
        updatePages(parsed);
      });

      quickWrap.append(plus10, plus25, directInput, applyBtn);

      const itemActions = document.createElement('div');
      itemActions.className = 'btn-group';

      const completeBtn = document.createElement('button');
      completeBtn.type = 'button';
      completeBtn.className = 'btn btn-secondary btn-sm';
      completeBtn.append(createIcon('check', 'icon-sm'), document.createTextNode('Mark Complete'));
      completeBtn.addEventListener('click', () => {
        const current = loadLS('progress', []);
        const [finished] = current.splice(idx, 1);
        saveLS('progress', current);
        addCompletedBookRecord(title);
        loadSaved();
        showToast(`Marked "${title}" as completed`, {
          undoFn: () => {
            const prog = loadLS('progress', []);
            prog.splice(Math.min(idx, prog.length), 0, finished);
            saveLS('progress', prog);
            const comp = loadLS('completed', []);
            const cIdx = comp.findIndex(item => normalizeCompletedEntry(item).title === title);
            if (cIdx >= 0) {
              comp.splice(cIdx, 1);
              saveLS('completed', comp);
            }
            loadSaved();
          }
        });
      });

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn btn-danger-ghost btn-sm';
      removeBtn.setAttribute('aria-label', `Remove ${title} from progress`);
      removeBtn.append(createIcon('trash', 'icon-sm'), document.createTextNode('Remove'));
      removeBtn.addEventListener('click', () => {
        const current = loadLS('progress', []);
        const [removed] = current.splice(idx, 1);
        saveLS('progress', current);
        loadSaved();
        showToast(`Removed "${title}" from progress`, {
          undoFn: () => {
            const prog = loadLS('progress', []);
            prog.splice(Math.min(idx, prog.length), 0, removed);
            saveLS('progress', prog);
            loadSaved();
          }
        });
      });

      itemActions.append(completeBtn, removeBtn);
      controls.append(quickWrap, itemActions);

      li.append(top, progWrap, controls);
      savedList.appendChild(li);
    });
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const total = Number(totalInput.value);
    const readRaw = readInput.value.trim();
    const read = readRaw === '' ? 0 : Number(readRaw);
    const speed = Number(speedInput.value);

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

    percentEl.textContent = String(pct);
    daysEl.textContent = days === 0 ? 'Done!' : `${days} ${days === 1 ? 'day' : 'days'}`;
    if (finishDateEl) finishDateEl.textContent = formatTargetDate(days);
    bar.style.width = `${pct}%`;
    res.classList.remove('hidden');
  });

  saveBtn.addEventListener('click', () => {
    const total = Number(totalInput.value);
    const readRaw = readInput.value.trim();
    const read = readRaw === '' ? 0 : Number(readRaw);
    const title = titleInput.value.trim() || 'Untitled Book';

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
    arr.unshift({ title, total, pagesRead: read, created: new Date().toISOString() });
    saveLS('progress', arr);
    loadSaved();
    showMessage('');
    showToast(`Saved "${title}" to your tracking list`);
  });

  populateCatalog();
  loadSaved();
}

// ============================================================================
// RECOMMENDER
// ============================================================================
function initRecommender() {
  const genre = $('#recGenre');
  const pickBtn = $('#pickBtn');
  const pickAgain = $('#pickAgain');
  const result = $('#recResult');
  const recCoverWrap = $('#recCoverWrap');
  const recCover = $('#recCover');
  const recPills = $('#recPills');
  const recTitle = $('#recTitle');
  const recAuthor = $('#recAuthor');
  const recSynopsis = $('#recSynopsis');
  const recActions = $('#recActions');
  const saveRec = $('#saveRec');
  const recTrackLink = $('#recTrackLink');
  const recDetailsLink = $('#recDetailsLink');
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

  function updateSaveRecBtn() {
    if (!saveRec || !currentPick) return;
    const saved = isInReadingList(currentPick.id);
    saveRec.textContent = saved ? 'Saved in Reading List' : 'Save to Reading List';
    saveRec.className = saved ? 'btn btn-secondary btn-sm' : 'btn btn-primary btn-sm';
  }

  function pickBook() {
    const g = genre.value;
    const len = $('#recLength').value;
    const candidates = BOOKS.filter(b => (!g || b.genre === g) && (!len || b.length === len));

    if (candidates.length === 0) {
      currentPick = null;
      result.classList.remove('hidden');
      result.classList.add('is-empty');
      if (recCoverWrap) recCoverWrap.classList.add('hidden');
      if (recPills) recPills.innerHTML = '';
      recTitle.textContent = 'No matching books found';
      recAuthor.textContent = 'Try broadening your genre or length filter.';
      if (recSynopsis) recSynopsis.textContent = '';
      if (recActions) recActions.classList.add('hidden');
      return;
    }

    const pool =
      currentPick && candidates.length > 1
        ? candidates.filter(b => b.id !== currentPick.id)
        : candidates;

    currentPick = pool[Math.floor(Math.random() * pool.length)];

    result.classList.remove('hidden', 'is-empty');
    if (recCoverWrap) recCoverWrap.classList.remove('hidden');
    if (recActions) recActions.classList.remove('hidden');

    if (recCover && currentPick.image) {
      recCover.src = currentPick.image;
      recCover.alt = `Cover of ${currentPick.title}`;
      recCover.style.display = 'block';
    } else if (recCover) {
      recCover.removeAttribute('src');
      recCover.style.display = 'none';
    }

    if (recPills) {
      recPills.innerHTML = '';
      const avg = getAverageRating(currentPick);
      const pillData = [
        { text: currentPick.genre, cls: 'pill pill-accent' },
        currentPick.length ? { text: formatLengthLabel(currentPick.length), cls: 'pill' } : null,
        currentPick.pages ? { text: `${currentPick.pages} pages`, cls: 'pill' } : null,
        avg > 0 ? { text: avg.toFixed(1), cls: 'pill pill-success', star: true } : null
      ].filter(Boolean);

      pillData.forEach(item => {
        const span = document.createElement('span');
        span.className = item.cls;
        if (item.star) span.appendChild(createIcon('star', 'icon-sm'));
        span.appendChild(document.createTextNode(item.text));
        recPills.appendChild(span);
      });
    }

    recTitle.textContent = currentPick.title;
    recAuthor.textContent = `by ${currentPick.author}`;
    if (recSynopsis) recSynopsis.textContent = currentPick.synopsis || '';

    if (recTrackLink) {
      recTrackLink.href = `tracker.html?book=${encodeURIComponent(currentPick.id)}`;
    }
    if (recDetailsLink) {
      recDetailsLink.href = `explorer.html?book=${encodeURIComponent(currentPick.id)}`;
    }

    updateSaveRecBtn();
  }

  pickBtn.addEventListener('click', pickBook);
  pickAgain.addEventListener('click', pickBook);

  saveRec.addEventListener('click', () => {
    if (!currentPick) return;
    toggleReadingList(currentPick);
    updateSaveRecBtn();
    loadList();
  });

  function loadList() {
    const list = loadLS('readingList', []);
    readingListEl.innerHTML = '';

    if (list.length === 0) {
      const li = document.createElement('li');
      li.className = 'empty-state';
      li.textContent = 'Your reading list is empty. Pick a book above or save one from Book Explorer.';
      readingListEl.appendChild(li);
      return;
    }

    list.forEach((item, idx) => {
      const li = document.createElement('li');

      const main = document.createElement('div');
      main.className = 'reading-list-item-main';

      const bookData = BOOKS.find(b => b.id === item.id);
      const coverSrc = item.image || (bookData && bookData.image) || '';
      if (coverSrc) {
        const img = document.createElement('img');
        img.src = coverSrc;
        img.alt = `Cover of ${item.title}`;
        img.className = 'reading-list-thumb';
        main.appendChild(img);
      }

      const textWrap = document.createElement('div');
      textWrap.className = 'reading-list-text';
      const strong = document.createElement('strong');
      strong.textContent = item.title;
      const author = document.createElement('span');
      author.className = 'muted small';
      author.textContent = item.author || '';
      textWrap.append(strong, author);
      main.appendChild(textWrap);

      const actions = document.createElement('div');
      actions.className = 'btn-group';

      if (item.id) {
        const trackLink = document.createElement('a');
        trackLink.className = 'btn btn-ghost btn-sm';
        trackLink.href = `tracker.html?book=${encodeURIComponent(item.id)}`;
        trackLink.textContent = 'Track';
        actions.appendChild(trackLink);
      }

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn btn-danger-ghost btn-sm';
      removeBtn.setAttribute('aria-label', `Remove ${item.title} from reading list`);
      removeBtn.append(createIcon('trash', 'icon-sm'), document.createTextNode('Remove'));
      removeBtn.addEventListener('click', () => {
        const arr = loadLS('readingList', []);
        const [removed] = arr.splice(idx, 1);
        saveLS('readingList', arr);
        loadList();
        updateSaveRecBtn();
        showToast(`Removed "${item.title}" from reading list`, {
          undoFn: () => {
            const current = loadLS('readingList', []);
            current.splice(Math.min(idx, current.length), 0, removed);
            saveLS('readingList', current);
            loadList();
            updateSaveRecBtn();
          }
        });
      });

      actions.appendChild(removeBtn);
      li.append(main, actions);
      readingListEl.appendChild(li);
    });
  }

  window.addEventListener('readify:shelf-updated', () => {
    loadList();
    updateSaveRecBtn();
  });

  loadList();
}

// ============================================================================
// READING FLOW STUDIO (Mixable Web Audio + Focus Timer + Completed Books)
// ============================================================================
function initFlow() {
  let audioContext = null;
  let masterGain = null;
  let currentAudioUrl = null;

  // Map<soundKey, { channelGain, nodes, sources, timeouts: Set<number>, baseGain: number }>
  const activeChannels = new Map();

  const masterSlider = $('#masterVolume');
  const stopAllBtn = $('#stopAllSounds');
  const soundTiles = $$('#soundTiles .sound-tile');
  const audioUpload = $('#audioUpload');
  const customAudio = $('#customAudio');

  function ensureAudioContext() {
    if (!audioContext) {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = audioContext.createGain();
      masterGain.gain.value = masterSlider ? Number(masterSlider.value) / 100 : 0.8;
      masterGain.connect(audioContext.destination);
    }
    if (audioContext.state === 'suspended') {
      audioContext.resume().catch(() => {});
    }
    return audioContext;
  }

  const channelFactories = {
    rain: (ctx, dest) => {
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

      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;

      const gain = ctx.createGain();
      gain.gain.value = 0.35;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      src.start();

      return { nodes: [src, filter, gain], sources: [src], timeouts: new Set() };
    },

    forest: (ctx, dest) => {
      const nodes = [];
      const sources = [];
      const timeouts = new Set();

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
      windFilter.frequency.value = 320;
      windFilter.Q.value = 0.5;

      const windGain = ctx.createGain();
      windGain.gain.value = 0.1;

      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.18;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 110;
      lfo.connect(lfoGain);
      lfoGain.connect(windFilter.frequency);
      lfo.start();

      noise.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(dest);
      noise.start();

      nodes.push(noise, windFilter, windGain, lfo, lfoGain);
      sources.push(noise, lfo);

      function schedule(fn, delay) {
        const id = setTimeout(() => {
          timeouts.delete(id);
          fn();
        }, delay);
        timeouts.add(id);
      }

      function chirp() {
        if (!activeChannels.has('forest')) return;
        try {
          const osc = ctx.createOscillator();
          const chirpGain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = 2100 + Math.random() * 1900;
          chirpGain.gain.setValueAtTime(0, ctx.currentTime);
          chirpGain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 0.05);
          chirpGain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.16);
          osc.connect(chirpGain);
          chirpGain.connect(dest);
          osc.start();
          osc.stop(ctx.currentTime + 0.2);
        } catch (e) {}
        schedule(chirp, 2200 + Math.random() * 4800);
      }
      schedule(chirp, 1000);

      return { nodes, sources, timeouts };
    },

    fireplace: (ctx, dest) => {
      const nodes = [];
      const sources = [];
      const timeouts = new Set();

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
      filter.frequency.value = 210;

      const gain = ctx.createGain();
      gain.gain.value = 0.45;

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      noise.start();

      nodes.push(noise, filter, gain);
      sources.push(noise);

      function schedule(fn, delay) {
        const id = setTimeout(() => {
          timeouts.delete(id);
          fn();
        }, delay);
        timeouts.add(id);
      }

      function crackle() {
        if (!activeChannels.has('fireplace')) return;
        try {
          const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.09), ctx.sampleRate);
          const data = buf.getChannelData(0);
          for (let i = 0; i < data.length; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.018));
          }
          const src = ctx.createBufferSource();
          src.buffer = buf;

          const cFilter = ctx.createBiquadFilter();
          cFilter.type = 'highpass';
          cFilter.frequency.value = 1100 + Math.random() * 2000;

          const cGain = ctx.createGain();
          cGain.gain.value = 0.1 + Math.random() * 0.1;

          src.connect(cFilter);
          cFilter.connect(cGain);
          cGain.connect(dest);
          src.start();
        } catch (e) {}
        schedule(crackle, 120 + Math.random() * 420);
      }
      schedule(crackle, 400);

      return { nodes, sources, timeouts };
    },

    ocean: (ctx, dest) => {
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
      gain.gain.value = 0.22;

      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.1;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.15;

      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      lfo.start();

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      noise.start();

      return { nodes: [noise, filter, gain, lfo, lfoGain], sources: [noise, lfo], timeouts: new Set() };
    },

    cafe: (ctx, dest) => {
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
      gain.gain.value = 0.15;

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(dest);
      noise.start();

      return { nodes: [noise, filter, gain], sources: [noise], timeouts: new Set() };
    }
  };

  function stopChannel(soundKey) {
    const ch = activeChannels.get(soundKey);
    if (!ch) return;
    activeChannels.delete(soundKey);

    ch.timeouts.forEach(id => clearTimeout(id));
    ch.timeouts.clear();
    ch.sources.forEach(s => {
      try {
        s.stop();
      } catch (e) {}
    });
    ch.nodes.forEach(n => {
      try {
        n.disconnect();
      } catch (e) {}
    });
    try {
      ch.channelGain.disconnect();
    } catch (e) {}

    const tile = document.querySelector(`.sound-tile[data-sound="${soundKey}"]`);
    if (tile) {
      tile.classList.remove('active');
      const toggle = tile.querySelector('.sound-tile-toggle');
      if (toggle) toggle.setAttribute('aria-pressed', 'false');
    }
  }

  function startChannel(soundKey, volumeRatio) {
    if (!channelFactories[soundKey]) return;
    if (activeChannels.has(soundKey)) return;

    const ctx = ensureAudioContext();
    const channelGain = ctx.createGain();
    channelGain.gain.value = volumeRatio;
    channelGain.connect(masterGain);

    // Register before factory starts so recursive timers see activeChannels.has(soundKey)
    const placeholder = { channelGain, nodes: [], sources: [], timeouts: new Set() };
    activeChannels.set(soundKey, placeholder);

    const created = channelFactories[soundKey](ctx, channelGain);
    placeholder.nodes = created.nodes;
    placeholder.sources = created.sources;
    placeholder.timeouts = created.timeouts;

    const tile = document.querySelector(`.sound-tile[data-sound="${soundKey}"]`);
    if (tile) {
      tile.classList.add('active');
      const toggle = tile.querySelector('.sound-tile-toggle');
      if (toggle) toggle.setAttribute('aria-pressed', 'true');
    }
  }

  function stopAllAmbient() {
    Array.from(activeChannels.keys()).forEach(stopChannel);
  }

  soundTiles.forEach(tile => {
    const soundKey = tile.dataset.sound;
    const toggle = tile.querySelector('.sound-tile-toggle');
    const slider = tile.querySelector('.tile-volume');

    if (toggle) {
      toggle.addEventListener('click', () => {
        if (activeChannels.has(soundKey)) {
          stopChannel(soundKey);
        } else {
          if (customAudio && !customAudio.paused) {
            customAudio.pause();
          }
          const vol = slider ? Number(slider.value) / 100 : 0.65;
          startChannel(soundKey, vol);
        }
      });
    }

    if (slider) {
      slider.addEventListener('input', () => {
        const ch = activeChannels.get(soundKey);
        if (ch) {
          ch.channelGain.gain.value = Number(slider.value) / 100;
        }
      });
    }
  });

  if (masterSlider) {
    masterSlider.addEventListener('input', () => {
      if (masterGain) {
        masterGain.gain.value = Number(masterSlider.value) / 100;
      }
    });
  }

  if (stopAllBtn) {
    stopAllBtn.addEventListener('click', () => {
      stopAllAmbient();
      if (customAudio && !customAudio.paused) {
        customAudio.pause();
      }
    });
  }

  if (audioUpload && customAudio) {
    audioUpload.addEventListener('change', e => {
      const file = e.target.files[0];
      if (file) {
        stopAllAmbient();
        if (currentAudioUrl) URL.revokeObjectURL(currentAudioUrl);
        currentAudioUrl = URL.createObjectURL(file);
        customAudio.src = currentAudioUrl;
        customAudio.classList.remove('hidden');
        customAudio.play().catch(() => {});
      }
    });

    customAudio.addEventListener('play', () => {
      stopAllAmbient();
    });

    window.addEventListener('beforeunload', () => {
      if (currentAudioUrl) URL.revokeObjectURL(currentAudioUrl);
    });
  }

  // Reading Focus Timer
  const timerDisplay = $('#timerDisplay');
  const timerBar = $('#timerBar');
  const timerToggle = $('#timerToggle');
  const timerReset = $('#timerReset');
  const presetBtns = $$('.timer-preset');

  let totalSeconds = 25 * 60;
  let remainingSeconds = totalSeconds;
  let timerInterval = null;

  function playGentleChime() {
    try {
      const ctx = ensureAudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.35);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.15);
    } catch (e) {}
  }

  function renderTimer() {
    if (!timerDisplay) return;
    const mins = Math.floor(remainingSeconds / 60);
    const secs = remainingSeconds % 60;
    timerDisplay.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    if (timerBar) {
      const elapsedPct = totalSeconds > 0 ? ((totalSeconds - remainingSeconds) / totalSeconds) * 100 : 0;
      timerBar.style.width = `${elapsedPct}%`;
    }
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    if (timerToggle) {
      timerToggle.textContent = remainingSeconds < totalSeconds && remainingSeconds > 0 ? 'Resume' : 'Start Session';
    }
  }

  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      stopTimer();
      presetBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const mins = Number(btn.dataset.minutes) || 25;
      totalSeconds = mins * 60;
      remainingSeconds = totalSeconds;
      if (timerToggle) timerToggle.textContent = 'Start Session';
      renderTimer();
    });
  });

  if (timerToggle) {
    timerToggle.addEventListener('click', () => {
      if (timerInterval) {
        stopTimer();
        return;
      }
      if (remainingSeconds <= 0) {
        remainingSeconds = totalSeconds;
      }
      timerToggle.textContent = 'Pause';
      timerInterval = setInterval(() => {
        remainingSeconds = Math.max(0, remainingSeconds - 1);
        renderTimer();
        if (remainingSeconds === 0) {
          stopTimer();
          playGentleChime();
          showToast('Reading session complete! Great focus.');
        }
      }, 1000);
    });
  }

  if (timerReset) {
    timerReset.addEventListener('click', () => {
      stopTimer();
      remainingSeconds = totalSeconds;
      if (timerToggle) timerToggle.textContent = 'Start Session';
      renderTimer();
    });
  }

  renderTimer();

  // Completed Books list
  const completedList = $('#completedList');
  const completeInput = $('#completeTitle');
  const completeForm = $('#completeForm');
  const completedCatalog = $('#completedCatalogList');

  if (completedCatalog && typeof BOOKS !== 'undefined') {
    BOOKS.forEach(b => {
      const opt = document.createElement('option');
      opt.value = b.title;
      completedCatalog.appendChild(opt);
    });
  }

  function loadCompleted() {
    if (!completedList) return;
    const arr = loadLS('completed', []);
    completedList.innerHTML = '';

    if (arr.length === 0) {
      const li = document.createElement('li');
      li.className = 'empty-state';
      li.textContent = 'No completed books logged yet. Finish a book and celebrate it here!';
      completedList.appendChild(li);
      return;
    }

    arr.forEach((raw, idx) => {
      const entry = normalizeCompletedEntry(raw);
      const li = document.createElement('li');

      const info = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = entry.title;
      info.appendChild(strong);

      if (entry.completedAt) {
        const dateEl = document.createElement('div');
        dateEl.className = 'muted small';
        dateEl.textContent = `Completed ${new Date(entry.completedAt).toLocaleDateString()}`;
        info.appendChild(dateEl);
      }

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn btn-danger-ghost btn-sm';
      removeBtn.setAttribute('aria-label', `Remove ${entry.title} from completed books`);
      removeBtn.append(createIcon('trash', 'icon-sm'), document.createTextNode('Remove'));
      removeBtn.addEventListener('click', () => {
        const current = loadLS('completed', []);
        const [removed] = current.splice(idx, 1);
        saveLS('completed', current);
        loadCompleted();
        showToast(`Removed "${entry.title}" from completed books`, {
          undoFn: () => {
            const list = loadLS('completed', []);
            list.splice(Math.min(idx, list.length), 0, removed);
            saveLS('completed', list);
            loadCompleted();
          }
        });
      });

      li.append(info, removeBtn);
      completedList.appendChild(li);
    });
  }

  if (completeForm) {
    completeForm.addEventListener('submit', e => {
      e.preventDefault();
      const title = completeInput.value.trim();
      if (!title) {
        completeInput.classList.add('input-error');
        completeInput.placeholder = 'Please enter a book title...';
        return;
      }
      completeInput.classList.remove('input-error');
      addCompletedBookRecord(title);
      loadCompleted();
      completeInput.value = '';
      showToast(`Logged "${title}" as completed`);
    });
  }

  loadCompleted();
}

// ============================================================================
// FEEDBACK & FAQ
// ============================================================================
function initFeedback() {
  const form = $('#feedbackForm');
  const msg = $('#fbMsg');

  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const nameEl = $('#fbName');
      const emailEl = $('#fbEmail');
      const messageEl = $('#fbMessage');

      const name = nameEl.value.trim();
      const email = emailEl.value.trim();
      const message = messageEl.value.trim();

      [nameEl, emailEl, messageEl].forEach(el => el && el.classList.remove('input-error'));

      let valid = true;
      if (!name) {
        nameEl.classList.add('input-error');
        valid = false;
      }
      if (!isValidEmail(email)) {
        emailEl.classList.add('input-error');
        valid = false;
      }
      if (message.length < 10) {
        messageEl.classList.add('input-error');
        valid = false;
      }

      if (!valid) {
        msg.textContent = 'Please fill all fields correctly (valid email, message min 10 chars).';
        msg.style.color = 'var(--danger)';
        return;
      }

      const arr = loadLS('feedback', []);
      arr.push({ name, email, message, at: new Date().toISOString() });
      saveLS('feedback', arr);
      msg.textContent = 'Thanks for your feedback — saved locally.';
      msg.style.color = 'var(--secondary)';
      showToast('Thanks for your feedback!');
      form.reset();
    });
  }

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

// ============================================================================
// SERVICE WORKER & BOOTSTRAP
// ============================================================================
function registerServiceWorker() {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
    navigator.serviceWorker.register('./service-worker.js').catch(() => {});
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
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
