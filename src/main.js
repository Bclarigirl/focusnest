// src/main.js
import { api } from './api.js'

// ===== debug =====
console.log('FocusNest main loaded')

// --- simple date formatter used by list rendering ---
function formatDate(timestamp) {
  var d = new Date(timestamp);
  return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// --- recap nav stubs (until we build history) ---
function showPreviousDay() {
  showToast('Showing previous day (not implemented yet)');
}
function showNextDay() {
  showToast('Showing next day (not implemented yet)');
}

function handleKeyboardShortcuts(e) {
  const active = document.activeElement;
  if (!active) return;
  const tag = active.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;

  if (e.key === 'Delete' && active.dataset && active.dataset.id) {
    categorizeItem(active.dataset.id, 'trash');
  }
}

// --- recap export stub (wired to the "Export Today's Data" button) ---
function exportRecapData() {
  try {
    // Grab today's items the same way renderRecap does
    var today = new Date(); today.setHours(0,0,0,0);
    var start = today.getTime();
    var completedToday = state.items.filter(function (i) { return i.done && i.createdAt >= start; });
    var sortedToday = state.items.filter(function (i) { return i.category && i.category !== 'trash' && !i.done && i.createdAt >= start; });

    var payload = {
      date: new Date().toISOString().slice(0,10),
      completed: completedToday,
      sorted: sortedToday,
      focusMinutes: state.settings.focusMinutesToday || 0
    };

    var uri = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
    var name = 'focusnest-recap-' + payload.date + '.json';
    var a = document.createElement('a');
    a.setAttribute('href', uri);
    a.setAttribute('download', name);
    a.click();
    showToast('Exported today\'s recap');
  } catch (e) {
    console.error(e);
    showToast('Could not export recap');
  }
}

// ----- category styles -----
const categoryPillClasses = {
  task: 'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-task bg-opacity-10 text-task',
  later: 'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-later bg-opacity-10 text-later',
  journal: 'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-journal bg-opacity-10 text-journal',
  idea: 'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-idea bg-opacity-10 text-idea',
  trash: 'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-trash bg-opacity-10 text-trash',
}
const categoryBtnClasses = {
  task: 'px-3 py-1 rounded-full text-xs font-medium bg-task bg-opacity-10 hover:bg-opacity-20 text-task focus:outline-none focus:ring-2 focus:ring-task focus:ring-opacity-50',
  later: 'px-3 py-1 rounded-full text-xs font-medium bg-later bg-opacity-10 hover:bg-opacity-20 text-later focus:outline-none focus:ring-2 focus:ring-later focus:ring-opacity-50',
  journal: 'px-3 py-1 rounded-full text-xs font-medium bg-journal bg-opacity-10 hover:bg-opacity-20 text-journal focus:outline-none focus:ring-2 focus:ring-journal focus:ring-opacity-50',
  idea: 'px-3 py-1 rounded-full text-xs font-medium bg-idea bg-opacity-10 hover:bg-opacity-20 text-idea focus:outline-none focus:ring-2 focus:ring-idea focus:ring-opacity-50',
  trash: 'px-3 py-1 rounded-full text-xs font-medium bg-trash bg-opacity-10 hover:bg-opacity-20 text-trash focus:outline-none focus:ring-2 focus:ring-trash focus:ring-opacity-50',
}

const categories = {
  task: { name: 'Task', icon: '📝' },
  later: { name: 'Later', icon: '⏳' },
  journal: { name: 'Journal', icon: '📔' },
  idea: { name: 'Idea', icon: '💡' },
  trash: { name: 'Trash', icon: '🗑️' },
}

// starter data if nothing saved yet (local only)
const mockItems = [
  { id: '1', text: 'Finish project proposal', createdAt: Date.now() - 86400000, category: 'task', done: true },
  { id: '2', text: 'Research new design trends', createdAt: Date.now() - 43200000, category: 'later' },
  { id: '3', text: 'Write about today\'s learnings', createdAt: Date.now() - 21600000, category: 'journal' },
  { id: '4', text: 'App that helps with focus', createdAt: Date.now() - 10800000, category: 'idea' },
  { id: '5', text: 'Old notes from last month', createdAt: Date.now() - 172800000, category: 'trash' },
  { id: '6', text: 'Schedule meeting with team', createdAt: Date.now(), category: 'task' },
  { id: '7', text: 'Need to organize desk', createdAt: Date.now() - 3600000 },
  { id: '8', text: 'Thoughts about mindfulness', createdAt: Date.now() - 7200000 },
]

let state = {
  items: [],
  selectedTaskId: null,
  settings: {
    theme: 'light',
    fontSize: 16,
    lowStim: false,
    reduceMotion: false,
    sounds: false,
    filter: 'all',
    timerMinutes: 25,
    timerSeconds: 0,
    timerRunning: false,
    timerInterval: null,
    breakTimeoutId: null,
    focusMinutesToday: 0,
  },
}

let isOffline = false
function goOffline(note) {
  if (!isOffline) {
    isOffline = true
    showToast(note || 'Offline: using local data')
  }
}
function goOnline() {
  if (isOffline) {
    isOffline = false
    showToast('Back online: synced with server')
  }
}

const elements = {
  app: document.getElementById('app'),
  pages: {
    nest: document.getElementById('nest-page'),
    focus: document.getElementById('focus-page'),
    recap: document.getElementById('recap-page'),
    settings: document.getElementById('settings-page'),
  },
  nestInput: document.getElementById('nest-input'),
  addItemBtn: document.getElementById('add-item-btn'),
  nestItemsContainer: document.getElementById('nest-items-container'),
  searchInput: document.getElementById('search-input'),
  sortFilterBtns: document.querySelectorAll('.sort-filter-btn'),
  focusTaskText: document.getElementById('focus-task-text'),
  timerDisplay: document.getElementById('timer-display'),
  startTimerBtn: document.getElementById('start-timer-btn'),
  pauseTimerBtn: document.getElementById('pause-timer-btn'),
  resetTimerBtn: document.getElementById('reset-timer-btn'),
  timerPresetBtns: document.querySelectorAll('.timer-preset-btn'),
  markBreakBtn: document.getElementById('mark-break-btn'),
  markDoneBtn: document.getElementById('mark-done-btn'),
  breakPrompt: document.getElementById('break-prompt'),
  dismissPromptBtn: document.getElementById('dismiss-prompt-btn'),
  exitFocusBtn: document.getElementById('exit-focus-btn'),
  completedItems: document.getElementById('completed-items'),
  sortedItems: document.getElementById('sorted-items'),
  exportRecapBtn: document.getElementById('export-recap-btn'),
  prevDayBtn: document.getElementById('prev-day-btn'),
  nextDayBtn: document.getElementById('next-day-btn'),
  recapDate: document.getElementById('recap-date'),
  moodSlider: document.getElementById('mood-slider'),
  recapTasksCount: document.getElementById('recap-tasks-count'),
  recapJournalCount: document.getElementById('recap-journal-count'),
  recapIdeasCount: document.getElementById('recap-ideas-count'),
  recapFocusMins: document.getElementById('recap-focus-mins'),
  themeSelect: document.getElementById('theme-select'),
  lowStimToggle: document.getElementById('low-stim-toggle'),
  reduceMotionToggle: document.getElementById('reduce-motion-toggle'),
  fontSizeSlider: document.getElementById('font-size-slider'),
  soundsToggle: document.getElementById('sounds-toggle'),
  exportAllBtn: document.getElementById('export-all-btn'),
  resetDataBtn: document.getElementById('reset-data-btn'),
  mobileMenuButton: document.getElementById('mobile-menu-button'),
  mobileMenu: document.getElementById('mobile-menu'),
  navLinks: document.querySelectorAll('.nav-link'),
  toastContainer: document.getElementById('toast-container'),
}

const darkMedia = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null

function showToast(message) {
  console.log('Toast:', message);
  if (elements.toastContainer) {
    var toast = document.createElement('div');
    toast.className = 'bg-gray-800 text-white px-4 py-2 rounded mb-2 transition-opacity duration-300';
    toast.textContent = message;
    elements.toastContainer.appendChild(toast);
    setTimeout(function() {
      if (toast.parentNode) {
        toast.style.opacity = '0';
        setTimeout(function() {
          if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 300);
      }
    }, 3000);
  }
}

function renderUI() {
  // Initialize the main UI components
  renderNestItems()
  updateTimerDisplay()
  applySettings()
  console.log('UI rendered successfully')
}

function exportAllData() {
  try {
    var uri = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(state, null, 2));
    var name = 'focusnest-all-data-' + new Date().toISOString().slice(0,10) + '.json';
    var a = document.createElement('a');
    a.setAttribute('href', uri);
    a.setAttribute('download', name);
    a.click();
    showToast('All data exported');
  } catch (e) {
    console.error(e);
    showToast('Could not export data');
  }
}

function resetData() {
  if (confirm('Are you sure you want to reset all data? This cannot be undone.')) {
    localStorage.removeItem('focusNestState');
    location.reload();
  }
}

// ---------- init ----------
async function init() {
  loadState()
  setupEventListeners()
  console.log('listeners wired:', {
    navLinks: document.querySelectorAll('.nav-link').length,
    addBtn: !!elements.addItemBtn,
    nestInput: !!elements.nestInput
  });

  // try to hydrate from API; fall back to local
  console.log('calling api.getItems() …')
  try {
    const items = await api.getItems()
    console.log('api.getItems() ok')
    state.items = items.map(function (i) {
      return {
        id: i.id,
        text: i.text,
        createdAt: new Date(i.createdAt).getTime(),
        category: i.category ? i.category : undefined,
        done: !!i.done,
        break: !!i.break,
      }
    })
    saveState()
    goOnline()
  } catch (e) {
    console.log('api.getItems() failed; going offline', e && e.message)
    if (!state.items || state.items.length === 0) {
      state.items = mockItems
      saveState()
    }
    goOffline()
  }

  renderUI()
  showPage('nest')

  if (darkMedia && typeof darkMedia.addEventListener === 'function') {
    darkMedia.addEventListener('change', function () {
      if (state.settings.theme === 'system') applySettings()
    })
  }
}

// ---------- state ----------
function loadState() {
  var saved = localStorage.getItem('focusNestState')
  if (saved) {
    try {
      state = JSON.parse(saved)
    } catch (_) {}
    state.settings = state.settings || {}
    state.settings.timerInterval = null
    state.settings.breakTimeoutId = null
    if (!Array.isArray(state.items)) state.items = []
  } else {
    state.items = mockItems
    saveState()
  }
  applySettings()
}
function saveState() {
  var copy = JSON.parse(JSON.stringify(state))
  if (copy.settings) {
    copy.settings.timerInterval = null
    copy.settings.breakTimeoutId = null
  }
  localStorage.setItem('focusNestState', JSON.stringify(copy))
}

// ---------- settings/UI ----------
function applySettings() {
  var settings = state.settings
  var isDark =
    settings.theme === 'dark' ||
    (settings.theme === 'system' && darkMedia && darkMedia.matches)
  document.documentElement.classList.toggle('dark', !!isDark)
  if (elements.app) elements.app.classList.toggle('low-stim', !!settings.lowStim)
  document.documentElement.classList.toggle('reduce-motion', !!settings.reduceMotion)
  document.documentElement.style.fontSize = (settings.fontSize || 16) + 'px'

  if (elements.themeSelect) elements.themeSelect.value = settings.theme
  if (elements.lowStimToggle) elements.lowStimToggle.checked = !!settings.lowStim
  if (elements.reduceMotionToggle) elements.reduceMotionToggle.checked = !!settings.reduceMotion
  if (elements.fontSizeSlider) elements.fontSizeSlider.value = settings.fontSize || 16
  if (elements.soundsToggle) elements.soundsToggle.checked = !!settings.sounds

  var filterBtns = document.querySelectorAll('.sort-filter-btn')
  for (var i = 0; i < filterBtns.length; i++) {
    var btn = filterBtns[i]
    btn.classList.toggle('active', btn.getAttribute('data-category') === state.settings.filter)
  }
}

function setupEventListeners() {
  elements.navLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault()
      showPage(link.getAttribute('data-page'))
      if (elements.mobileMenu) elements.mobileMenu.classList.add('hidden')
    })
  })
  if (elements.mobileMenuButton) {
    elements.mobileMenuButton.addEventListener('click', function () {
      if (elements.mobileMenu) elements.mobileMenu.classList.toggle('hidden')
    })
  }

  if (elements.addItemBtn) elements.addItemBtn.addEventListener('click', addItem)
  if (elements.nestInput) {
    elements.nestInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); addItem() }
    })
  }

  if (elements.searchInput) elements.searchInput.addEventListener('input', renderNestItems)
  elements.sortFilterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.settings.filter = btn.getAttribute('data-category')
      saveState()
      renderNestItems()
      elements.sortFilterBtns.forEach(function (b) { b.classList.remove('active') })
      btn.classList.add('active')
    })
  })

  if (elements.startTimerBtn) elements.startTimerBtn.addEventListener('click', startTimer)
  if (elements.pauseTimerBtn) elements.pauseTimerBtn.addEventListener('click', pauseTimer)
  if (elements.resetTimerBtn) elements.resetTimerBtn.addEventListener('click', resetTimer)
  if (elements.markBreakBtn) elements.markBreakBtn.addEventListener('click', markAsBreak)
  if (elements.markDoneBtn) elements.markDoneBtn.addEventListener('click', markAsDone)
  if (elements.dismissPromptBtn) {
    elements.dismissPromptBtn.addEventListener('click', function () {
      if (elements.breakPrompt) elements.breakPrompt.classList.add('hidden')
    })
  }
  if (elements.exitFocusBtn) elements.exitFocusBtn.addEventListener('click', function () { showPage('nest') })

  elements.timerPresetBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var minutes = parseInt(btn.getAttribute('data-minutes'), 10)
      state.settings.timerMinutes = minutes
      state.settings.timerSeconds = 0
      saveState()
      updateTimerDisplay()
      showToast('Timer set to ' + minutes + ' minutes')
    })
  })

  if (elements.prevDayBtn) elements.prevDayBtn.addEventListener('click', showPreviousDay)
  if (elements.nextDayBtn) elements.nextDayBtn.addEventListener('click', showNextDay)
  if (elements.exportRecapBtn) elements.exportRecapBtn.addEventListener('click', exportRecapData)

  if (elements.themeSelect) elements.themeSelect.addEventListener('change', function (e) {
    state.settings.theme = e.target.value; saveState(); applySettings()
  })
  if (elements.lowStimToggle) elements.lowStimToggle.addEventListener('change', function (e) {
    state.settings.lowStim = e.target.checked; saveState(); applySettings()
  })
  if (elements.reduceMotionToggle) elements.reduceMotionToggle.addEventListener('change', function (e) {
    state.settings.reduceMotion = e.target.checked; saveState(); applySettings()
  })
  if (elements.fontSizeSlider) elements.fontSizeSlider.addEventListener('input', function (e) {
    state.settings.fontSize = parseInt(e.target.value, 10); saveState(); applySettings()
  })
  if (elements.soundsToggle) elements.soundsToggle.addEventListener('change', function (e) {
    state.settings.sounds = e.target.checked; saveState()
  })
  if (elements.exportAllBtn) elements.exportAllBtn.addEventListener('click', exportAllData)
  if (elements.resetDataBtn) elements.resetDataBtn.addEventListener('click', resetData)

  document.addEventListener('keydown', handleKeyboardShortcuts)
}

function showPage(page) {
  Object.values(elements.pages).forEach(function (p) { if (p) p.classList.add('hidden') })
  if (elements.pages[page]) elements.pages[page].classList.remove('hidden')
  elements.navLinks.forEach(function (link) {
    link.classList.toggle('active', link.getAttribute('data-page') === page)
  })
  if (page === 'nest') renderNestItems()
  else if (page === 'focus') {
    if (state.selectedTaskId) {
      var task = state.items.find(function (i) { return i.id === state.selectedTaskId })
      elements.focusTaskText.textContent = task ? task.text : 'Select a task…'
    } else {
      elements.focusTaskText.textContent = 'Select a task from the Nest to focus on'
    }
    resetTimer()
  } else if (page === 'recap') renderRecap()
}

// ---------- items (with offline fallback) ----------
async function addItem() {
  var text = elements.nestInput ? elements.nestInput.value.trim() : ''
  if (!text) return

  // optimistic local add
  var tempId = 'tmp-' + Date.now()
  var newItemLocal = { id: tempId, text: text, createdAt: Date.now() }
  state.items.unshift(newItemLocal)
  saveState()
  renderNestItems()
  if (elements.nestInput) elements.nestInput.value = ''
  showToast('Item added to nest')

  // try API
  try {
    var created = await api.createItem({ text: text, category: undefined })
    var idx = state.items.findIndex(function (i) { return i.id === tempId })
    if (idx !== -1) {
      state.items[idx] = {
        id: created.id,
        text: created.text,
        createdAt: new Date(created.createdAt).getTime(),
        category: created.category ? created.category : undefined,
        done: !!created.done,
        break: !!created.break,
      }
      saveState()
      renderNestItems()
    }
    goOnline()
  } catch (e) {
    goOffline('Offline: saved locally; will sync later')
  }
}

function renderNestItems() {
  var filter = state.settings.filter
  var searchTerm = elements.searchInput ? elements.searchInput.value.toLowerCase() : ''
  var list = state.items.filter(function (item) {
    if (item.category === 'trash' && filter !== 'trash') return false
    if (filter === 'all') return true
    if (filter === 'unsorted') return !item.category
    if (filter) return item.category === filter
    return true
  })
  if (searchTerm) list = list.filter(function (i) { return (i.text || '').toLowerCase().includes(searchTerm) })
  list.sort(function (a, b) { return b.createdAt - a.createdAt })
  elements.nestItemsContainer.innerHTML = ''
  if (list.length === 0) {
    var empty = document.createElement('div')
    empty.className = 'bg-white dark:bg-neutralDark rounded-lg shadow-sm p-4 text-center text-gray-500 dark:text-gray-400'
    empty.textContent = searchTerm ? 'No items match your search' : (filter === 'trash' ? 'Trash is empty' : 'No items yet')
    elements.nestItemsContainer.appendChild(empty)
    return
  }
  list.forEach(function (item) { elements.nestItemsContainer.appendChild(createNestItemElement(item)) })
}

function createNestItemElement(item) {
  var el = document.createElement('div');
  el.className = 'bg-white dark:bg-neutralDark rounded-lg shadow-sm p-4';
  el.dataset.id = item.id;
  el.setAttribute('tabindex', '0');

  // text row
  var text = document.createElement('div');
  text.className = 'mb-3';
  text.textContent = item.text;
  el.appendChild(text);

  // meta row
  var meta = document.createElement('div');
  meta.className = 'flex justify-between items-center text-sm text-gray-500 dark:text-gray-400 mb-3';
  var date = document.createElement('div');
  date.textContent = formatDate(item.createdAt);
  meta.appendChild(date);

  if (item.category) {
    var cat = categories[item.category];
    var pill = document.createElement('div');
    pill.className = categoryPillClasses[item.category];
    pill.textContent = cat.icon + ' ' + cat.name;
    meta.appendChild(pill);
  }
  el.appendChild(meta);

  // actions
  var actions = document.createElement('div');
  actions.className = 'flex flex-wrap gap-2';

  if (!item.category || item.category === 'trash') {
    // category buttons
    Object.keys(categories).forEach(function (key) {
      if (key === 'trash' && !item.category) return;
      var cat = categories[key];
      var btn = document.createElement('button');
      btn.className = 'category-btn ' + categoryBtnClasses[key];
      btn.setAttribute('data-category', key);
      btn.innerHTML = cat.icon + ' ' + cat.name;
      btn.addEventListener('click', function () { categorizeItem(item.id, key); });
      actions.appendChild(btn);
    });
    // focus button for unsorted
    if (!item.category) {
      var focusBtn = document.createElement('button');
      focusBtn.className = 'focus-btn px-3 py-1 rounded-full text-xs font-medium bg-primary bg-opacity-10 hover:bg-opacity-20 text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-opacity-50';
      focusBtn.innerHTML = '🔍 Focus';
      focusBtn.addEventListener('click', function () {
        state.selectedTaskId = item.id;
        saveState();
        showPage('focus');
      });
      actions.appendChild(focusBtn);
    }
  } else if (item.category !== 'trash') {
    if (item.category === 'task') {
      var doneBtn = document.createElement('button');
      doneBtn.className = 'done-btn px-3 py-1 rounded-full text-xs font-medium bg-green-500 bg-opacity-10 hover:bg-opacity-20 text-green-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50';
      doneBtn.innerHTML = '✓ Done';
      doneBtn.addEventListener('click', function () { markItemAsDone(item.id); });
      actions.appendChild(doneBtn);
    }

    var focusBtn2 = document.createElement('button');
    focusBtn2.className = 'focus-btn px-3 py-1 rounded-full text-xs font-medium bg-primary bg-opacity-10 hover:bg-opacity-20 text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-opacity-50';
    focusBtn2.innerHTML = '🔍 Focus';
    focusBtn2.addEventListener('click', function () {
      state.selectedTaskId = item.id;
      saveState();
      showPage('focus');
    });
    actions.appendChild(focusBtn2);

    var unsortBtn = document.createElement('button');
    unsortBtn.className = 'unsort-btn px-3 py-1 rounded-full text-xs font-medium bg-gray-300 bg-opacity-10 hover:bg-opacity-20 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-opacity-50';
    unsortBtn.innerHTML = '↩️ Unsorted';
    unsortBtn.addEventListener('click', function () { categorizeItem(item.id, null); });
    actions.appendChild(unsortBtn);

    var trashBtn = document.createElement('button');
    trashBtn.className = categoryBtnClasses.trash;
    trashBtn.innerHTML = '🗑️ Trash';
    trashBtn.addEventListener('click', function () { categorizeItem(item.id, 'trash'); });
    actions.appendChild(trashBtn);
  } else {
    // in trash
    var restoreBtn = document.createElement('button');
    restoreBtn.className = 'restore-btn px-3 py-1 rounded-full text-xs font-medium bg-green-500 bg-opacity-10 hover:bg-opacity-20 text-green-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50';
    restoreBtn.innerHTML = '↩️ Restore';
    restoreBtn.addEventListener('click', function () { categorizeItem(item.id, null); });
    actions.appendChild(restoreBtn);

    var deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn px-3 py-1 rounded-full text-xs font-medium bg-red-500 bg-opacity-10 hover:bg-opacity-20 text-red-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50';
    deleteBtn.innerHTML = '🗑️ Delete';
    deleteBtn.addEventListener('click', function () { deleteItem(item.id); });
    actions.appendChild(deleteBtn);
  }

  el.appendChild(actions);
  return el;
}

async function categorizeItem(id, category) {
  var idx = state.items.findIndex(function (item) { return item.id === id })
  if (idx === -1) return

  // local first
  state.items[idx].category = category || undefined
  if (category === 'task') state.items[idx].done = false
  saveState()
  renderNestItems()
  showToast(category ? ('Item marked as ' + (categories[category] ? categories[category].name : 'Unsorted')) : 'Item moved to unsorted')

  // API (skip temp ids)
  if (typeof id === 'string' && id.indexOf('tmp-') !== 0) {
    try {
      await api.updateItem(id, { category: category != null ? category : null, done: category === 'task' ? false : state.items[idx].done })
      goOnline()
    } catch (e) {
      goOffline()
    }
  }
}

async function markItemAsDone(id) {
  var idx = state.items.findIndex(function (item) { return item.id === id })
  if (idx === -1) return
  state.items[idx].done = true
  saveState()
  renderNestItems()
  showToast('Task marked as done')

  if (typeof id === 'string' && id.indexOf('tmp-') !== 0) {
    try { await api.updateItem(id, { done: true }); goOnline() } catch (e) { goOffline() }
  }
}

async function deleteItem(id) {
  var before = state.items.length
  state.items = state.items.filter(function (item) { return item.id !== id })
  saveState()
  renderNestItems()
  showToast('Item deleted' + (before === state.items.length ? '' : ' permanently'))

  if (typeof id === 'string' && id.indexOf('tmp-') !== 0) {
    try { await api.deleteItem(id); goOnline() } catch (e) { goOffline() }
  }
}

// ---------- timer ----------
function startTimer() {
  if (!state.settings.timerRunning) {
    state.settings.timerRunning = true
    state.settings.timerInterval = setInterval(updateTimer, 1000)
    if (state.settings.breakTimeoutId) clearTimeout(state.settings.breakTimeoutId)
    var ms = (state.settings.timerMinutes * 60 + state.settings.timerSeconds) * 1000
    state.settings.breakTimeoutId = setTimeout(function () {
      if (state.settings.timerRunning && elements.breakPrompt) elements.breakPrompt.classList.remove('hidden')
    }, Math.max(ms, 1))
    saveState()
    elements.startTimerBtn.classList.add('hidden')
    elements.pauseTimerBtn.classList.remove('hidden')
    elements.resetTimerBtn.classList.remove('hidden')
  }
}
function pauseTimer() {
  if (state.settings.timerRunning) {
    state.settings.timerRunning = false
    clearInterval(state.settings.timerInterval)
    state.settings.timerInterval = null
    if (state.settings.breakTimeoutId) { clearTimeout(state.settings.breakTimeoutId); state.settings.breakTimeoutId = null }
    saveState()
    elements.startTimerBtn.classList.remove('hidden')
    elements.pauseTimerBtn.classList.add('hidden')
  }
}
function resetTimer() {
  state.settings.timerRunning = false
  clearInterval(state.settings.timerInterval)
  state.settings.timerInterval = null
  if (state.settings.breakTimeoutId) { clearTimeout(state.settings.breakTimeoutId); state.settings.breakTimeoutId = null }
  state.settings.timerMinutes = 25
  state.settings.timerSeconds = 0
  saveState()
  elements.startTimerBtn.classList.remove('hidden')
  elements.pauseTimerBtn.classList.add('hidden')
  elements.resetTimerBtn.classList.add('hidden')
  if (elements.breakPrompt) elements.breakPrompt.classList.add('hidden')
  updateTimerDisplay()
}
function updateTimer() {
  if (state.settings.timerSeconds > 0) state.settings.timerSeconds--
  else if (state.settings.timerMinutes > 0) { state.settings.timerMinutes--; state.settings.timerSeconds = 59 }
  else {
    clearInterval(state.settings.timerInterval)
    state.settings.timerInterval = null
    state.settings.timerRunning = false
    elements.startTimerBtn.classList.remove('hidden')
    elements.pauseTimerBtn.classList.add('hidden')
    state.settings.focusMinutesToday += 1
    saveState()
    updateTimerDisplay()
    showToast('Timer completed!')
    return
  }
  updateTimerDisplay()
}
function updateTimerDisplay() {
  var m = String(state.settings.timerMinutes).padStart(2, '0')
  var s = String(state.settings.timerSeconds).padStart(2, '0')
  elements.timerDisplay.textContent = m + ':' + s
}
function markAsBreak() {
  if (!state.selectedTaskId) return
  var idx = state.items.findIndex(function (i) { return i.id === state.selectedTaskId })
  if (idx === -1) return
  state.items[idx].break = true
  saveState()
  showToast('Task marked as break')
  showPage('nest')
}
function markAsDone() {
  if (!state.selectedTaskId) return
  var idx = state.items.findIndex(function (i) { return i.id === state.selectedTaskId })
  if (idx === -1) return
  state.items[idx].done = true
  saveState()
  showToast('Task marked as done')
  showPage('nest')
}

// ---------- recap ----------
function renderRecap() {
  var today = new Date(); today.setHours(0,0,0,0)
  var start = today.getTime()
  var completedToday = state.items.filter(function (i) { return i.done && i.createdAt >= start })
  var sortedToday = state.items.filter(function (i) { return i.category && i.category !== 'trash' && !i.done && i.createdAt >= start })
  if (elements.recapTasksCount) elements.recapTasksCount.textContent = completedToday.filter(function (i) { return i.category === 'task' }).length
  if (elements.recapJournalCount) elements.recapJournalCount.textContent = sortedToday.filter(function (i) { return i.category === 'journal' }).length
  if (elements.recapIdeasCount) elements.recapIdeasCount.textContent = sortedToday.filter(function (i) { return i.category === 'idea' }).length
  if (elements.recapFocusMins) elements.recapFocusMins.textContent = state.settings.focusMinutesToday || 0

  elements.completedItems.innerHTML = ''
  if (completedToday.length) completedToday.forEach(function (i) { elements.completedItems.appendChild(createRecapItemElement(i)) })
  else {
    var empty = document.createElement('div'); 
    empty.className = 'bg-white dark:bg-neutralDark rounded-lg shadow-sm p-4 text-center text-gray-500 dark:text-gray-400'; 
    empty.textContent = 'No completed items today yet'; 
    elements.completedItems.appendChild(empty)
  }

  elements.sortedItems.innerHTML = ''
  if (sortedToday.length) sortedToday.forEach(function (i) { elements.sortedItems.appendChild(createRecapItemElement(i)) })
  else {
    var empty2 = document.createElement('div'); 
    empty2.className = 'bg-white dark:bg-neutralDark rounded-lg shadow-sm p-4 text-center text-gray-500 dark:text-gray-400'; 
    empty2.textContent = 'No items sorted today yet'; 
    elements.sortedItems.appendChild(empty2)
  }
}

function createRecapItemElement(item) {
  var el = document.createElement('div')
  el.className = 'bg-white dark:bg-neutralDark rounded-lg shadow-sm p-4 flex justify-between items-center'
  
  var text = document.createElement('div'); 
  text.textContent = item.text; 
  el.appendChild(text)
  
  var meta = document.createElement('div'); 
  meta.className = 'flex items-center gap-2'
  
  if (item.category) {
    var cat = categories[item.category];
    var pill = document.createElement('div');
    pill.className = categoryPillClasses[item.category];
    pill.textContent = cat.icon + ' ' + cat.name;
    meta.appendChild(pill);
  }
  
  var date = document.createElement('div');
  date.className = 'text-sm text-gray-500 dark:text-gray-400';
  date.textContent = formatDate(item.createdAt);
  meta.appendChild(date);
  
  el.appendChild(meta);
  return el;
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}