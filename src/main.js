// (Cleaned/Patched) FocusNest UI Logic
// moved from inline <script> to /src/main.js

// ----- Category class maps -----
const categoryPillClasses = {
  task: 'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-task bg-opacity-10 text-task',
  later: 'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-later bg-opacity-10 text-later',
  journal: 'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-journal bg-opacity-10 text-journal',
  idea: 'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-idea bg-opacity-10 text-idea',
  trash: 'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-trash bg-opacity-10 text-trash',
};
const categoryBtnClasses = {
  task: 'px-3 py-1 rounded-full text-xs font-medium bg-task bg-opacity-10 hover:bg-opacity-20 text-task focus:outline-none focus:ring-2 focus:ring-task focus:ring-opacity-50',
  later: 'px-3 py-1 rounded-full text-xs font-medium bg-later bg-opacity-10 hover:bg-opacity-20 text-later focus:outline-none focus:ring-2 focus:ring-later focus:ring-opacity-50',
  journal: 'px-3 py-1 rounded-full text-xs font-medium bg-journal bg-opacity-10 hover:bg-opacity-20 text-journal focus:outline-none focus:ring-2 focus:ring-journal focus:ring-opacity-50',
  idea: 'px-3 py-1 rounded-full text-xs font-medium bg-idea bg-opacity-10 hover:bg-opacity-20 text-idea focus:outline-none focus:ring-2 focus:ring-idea focus:ring-opacity-50',
  trash: 'px-3 py-1 rounded-full text-xs font-medium bg-trash bg-opacity-10 hover:bg-opacity-20 text-trash focus:outline-none focus:ring-2 focus:ring-trash focus:ring-opacity-50',
};

const categories = {
  task: { name: 'Task', icon: '📝' },
  later: { name: 'Later', icon: '⏳' },
  journal: { name: 'Journal', icon: '📔' },
  idea: { name: 'Idea', icon: '💡' },
  trash: { name: 'Trash', icon: '🗑️' }
};

const mockItems = [
  { id: '1', text: 'Finish project proposal', createdAt: Date.now() - 86400000, category: 'task', done: true },
  { id: '2', text: 'Research new design trends', createdAt: Date.now() - 43200000, category: 'later' },
  { id: '3', text: "Write about today's learnings", createdAt: Date.now() - 21600000, category: 'journal' },
  { id: '4', text: 'App that helps with focus', createdAt: Date.now() - 10800000, category: 'idea' },
  { id: '5', text: 'Old notes from last month', createdAt: Date.now() - 172800000, category: 'trash' },
  { id: '6', text: 'Schedule meeting with team', createdAt: Date.now(), category: 'task' },
  { id: '7', text: 'Need to organize desk', createdAt: Date.now() - 3600000 },
  { id: '8', text: 'Thoughts about mindfulness', createdAt: Date.now() - 7200000 }
];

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
  }
};

const elements = {
  app: document.getElementById('app'),
  pages: {
    nest: document.getElementById('nest-page'),
    focus: document.getElementById('focus-page'),
    recap: document.getElementById('recap-page'),
    settings: document.getElementById('settings-page')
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
  toastContainer: document.getElementById('toast-container')
};

const darkMedia = window.matchMedia('(prefers-color-scheme: dark)');

function init() {
  loadState();
  setupEventListeners();
  renderUI();
  showPage('nest');
  darkMedia.addEventListener?.('change', () => {
    if (state.settings.theme === 'system') applySettings();
  });
}

function loadState() {
  const savedState = localStorage.getItem('focusNestState');
  if (savedState) {
    state = JSON.parse(savedState);
    state.settings.timerInterval = null;
    state.settings.breakTimeoutId = null;
  } else {
    state.items = mockItems;
    saveState();
  }
  applySettings();
}

function saveState() {
  const copy = JSON.parse(JSON.stringify(state));
  copy.settings.timerInterval = null;
  copy.settings.breakTimeoutId = null;
  localStorage.setItem('focusNestState', JSON.stringify(copy));
}

function applySettings() {
  const { settings } = state;
  const isDark = settings.theme === 'dark' || (settings.theme === 'system' && darkMedia.matches);
  document.documentElement.classList.toggle('dark', isDark);
  elements.app.classList.toggle('low-stim', settings.lowStim);
  document.documentElement.classList.toggle('reduce-motion', settings.reduceMotion);
  document.documentElement.style.fontSize = `${settings.fontSize}px`;
  elements.themeSelect.value = settings.theme;
  elements.lowStimToggle.checked = settings.lowStim;
  elements.reduceMotionToggle.checked = settings.reduceMotion;
  elements.fontSizeSlider.value = settings.fontSize;
  elements.soundsToggle.checked = settings.sounds;
  document.querySelectorAll('.sort-filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.category === state.settings.filter);
  });
}

function setupEventListeners() {
  elements.navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const page = link.dataset.page;
      showPage(page);
      elements.mobileMenu.classList.add('hidden');
    });
  });

  elements.mobileMenuButton.addEventListener('click', () => {
    elements.mobileMenu.classList.toggle('hidden');
  });

  elements.addItemBtn.addEventListener('click', addItem);
  elements.nestInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      addItem();
    }
  });

  elements.searchInput.addEventListener('input', renderNestItems);
  elements.sortFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      state.settings.filter = btn.dataset.category;
      saveState();
      renderNestItems();
      elements.sortFilterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  elements.startTimerBtn.addEventListener('click', startTimer);
  elements.pauseTimerBtn.addEventListener('click', pauseTimer);
  elements.resetTimerBtn.addEventListener('click', resetTimer);
  elements.markBreakBtn.addEventListener('click', markAsBreak);
  elements.markDoneBtn.addEventListener('click', markAsDone);
  elements.dismissPromptBtn?.addEventListener('click', () => elements.breakPrompt.classList.add('hidden'));
  elements.exitFocusBtn.addEventListener('click', () => showPage('nest'));

  elements.timerPresetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const minutes = parseInt(btn.dataset.minutes, 10);
      state.settings.timerMinutes = minutes;
      state.settings.timerSeconds = 0;
      saveState();
      updateTimerDisplay();
      showToast(`Timer set to ${minutes} minutes`);
    });
  });

  elements.prevDayBtn.addEventListener('click', showPreviousDay);
  elements.nextDayBtn.addEventListener('click', showNextDay);
  elements.exportRecapBtn.addEventListener('click', exportRecapData);

  elements.themeSelect.addEventListener('change', (e) => {
    state.settings.theme = e.target.value;
    saveState();
    applySettings();
  });
  elements.lowStimToggle.addEventListener('change', (e) => {
    state.settings.lowStim = e.target.checked;
    saveState();
    applySettings();
  });
  elements.reduceMotionToggle.addEventListener('change', (e) => {
    state.settings.reduceMotion = e.target.checked;
    saveState();
    applySettings();
  });
  elements.fontSizeSlider.addEventListener('input', (e) => {
    state.settings.fontSize = parseInt(e.target.value, 10);
    saveState();
    applySettings();
  });
  elements.soundsToggle.addEventListener('change', (e) => {
    state.settings.sounds = e.target.checked;
    saveState();
  });
  elements.exportAllBtn.addEventListener('click', exportAllData);
  elements.resetDataBtn.addEventListener('click', resetData);

  document.addEventListener('keydown', handleKeyboardShortcuts);
}

function showPage(page) {
  Object.values(elements.pages).forEach(p => p.classList.add('hidden'));
  elements.pages[page].classList.remove('hidden');
  elements.navLinks.forEach(link => {
    link.classList.toggle('active', link.dataset.page === page);
  });
  if (page === 'nest') {
    renderNestItems();
  } else if (page === 'focus') {
    if (state.selectedTaskId) {
      const task = state.items.find(item => item.id === state.selectedTaskId);
      if (task) elements.focusTaskText.textContent = task.text;
    } else {
      elements.focusTaskText.textContent = 'Select a task from the Nest to focus on';
    }
    resetTimer();
  } else if (page === 'recap') {
    renderRecap();
  }
}

function addItem() {
  const text = elements.nestInput.value.trim();
  if (text) {
    const newItem = { id: Date.now().toString(), text, createdAt: Date.now() };
    state.items.unshift(newItem);
    saveState();
    renderNestItems();
    elements.nestInput.value = '';
    showToast('Item added to nest');
  }
}

function renderNestItems() {
  const { filter } = state.settings;
  const searchTerm = elements.searchInput.value.toLowerCase();
  let filteredItems = state.items.filter(item => {
    if (item.category === 'trash' && filter !== 'trash') return false;
    if (filter === 'all') return true;
    if (filter === 'unsorted') return !item.category;
    if (filter) return item.category === filter;
    return true;
  });
  if (searchTerm) {
    filteredItems = filteredItems.filter(item => item.text.toLowerCase().includes(searchTerm));
  }
  filteredItems.sort((a, b) => b.createdAt - a.createdAt);
  elements.nestItemsContainer.innerHTML = '';
  if (filteredItems.length === 0) {
    const emptyMessage = document.createElement('div');
    emptyMessage.className = 'bg-white dark:bg-neutralDark rounded-lg shadow-sm p-4 text-center text-gray-500 dark:text-gray-400';
    emptyMessage.textContent = searchTerm ? 'No items match your search' : (filter === 'trash' ? 'Trash is empty' : 'No items yet');
    elements.nestItemsContainer.appendChild(emptyMessage);
    return;
  }
  filteredItems.forEach(item => {
    const itemElement = createNestItemElement(item);
    elements.nestItemsContainer.appendChild(itemElement);
  });
}

function createNestItemElement(item) {
  const itemElement = document.createElement('div');
  itemElement.className = 'bg-white dark:bg-neutralDark rounded-lg shadow-sm p-4';
  itemElement.dataset.id = item.id;
  itemElement.setAttribute('tabindex', '0');
  const textElement = document.createElement('div');
  textElement.className = 'mb-3';
  textElement.textContent = item.text;
  itemElement.appendChild(textElement);
  const metaElement = document.createElement('div');
  metaElement.className = 'flex justify-between items-center text-sm text-gray-500 dark:text-gray-400 mb-3';
  const dateElement = document.createElement('div');
  dateElement.textContent = formatDate(item.createdAt);
  metaElement.appendChild(dateElement);
  if (item.category) {
    const category = categories[item.category];
    const categoryElement = document.createElement('div');
    categoryElement.className = categoryPillClasses[item.category];
    categoryElement.textContent = `${category.icon} ${category.name}`;
    metaElement.appendChild(categoryElement);
  }
  itemElement.appendChild(metaElement);
  const actionsElement = document.createElement('div');
  actionsElement.className = 'flex flex-wrap gap-2';
  if (!item.category || item.category === 'trash') {
    Object.entries(categories).forEach(([key, category]) => {
      if (key === 'trash' && !item.category) return;
      const button = document.createElement('button');
      button.className = `category-btn ${categoryBtnClasses[key]}`;
      button.dataset.category = key;
      button.innerHTML = `${category.icon} ${category.name}`;
      button.addEventListener('click', () => categorizeItem(item.id, key));
      actionsElement.appendChild(button);
    });
    if (!item.category) {
      const focusButton = document.createElement('button');
      focusButton.className = 'focus-btn px-3 py-1 rounded-full text-xs font-medium bg-primary bg-opacity-10 hover:bg-opacity-20 text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-opacity-50';
      focusButton.innerHTML = '🔍 Focus';
      focusButton.addEventListener('click', () => {
        state.selectedTaskId = item.id;
        saveState();
        showPage('focus');
      });
      actionsElement.appendChild(focusButton);
    }
  } else if (item.category !== 'trash') {
    if (item.category === 'task') {
      const doneButton = document.createElement('button');
      doneButton.className = 'done-btn px-3 py-1 rounded-full text-xs font-medium bg-green-500 bg-opacity-10 hover:bg-opacity-20 text-green-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50';
      doneButton.innerHTML = '✓ Done';
      doneButton.addEventListener('click', () => markItemAsDone(item.id));
      actionsElement.appendChild(doneButton);
    }
    const focusButton = document.createElement('button');
    focusButton.className = 'focus-btn px-3 py-1 rounded-full text-xs font-medium bg-primary bg-opacity-10 hover:bg-opacity-20 text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-opacity-50';
    focusButton.innerHTML = '🔍 Focus';
    focusButton.addEventListener('click', () => {
      state.selectedTaskId = item.id;
      saveState();
      showPage('focus');
    });
    actionsElement.appendChild(focusButton);
    const unsortButton = document.createElement('button');
    unsortButton.className = 'unsort-btn px-3 py-1 rounded-full text-xs font-medium bg-gray-300 bg-opacity-10 hover:bg-opacity-20 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-opacity-50';
    unsortButton.innerHTML = '↩️ Unsorted';
    unsortButton.addEventListener('click', () => categorizeItem(item.id, null));
    actionsElement.appendChild(unsortButton);
    const trashButton = document.createElement('button');
    trashButton.className = categoryBtnClasses.trash;
    trashButton.innerHTML = '🗑️ Trash';
    trashButton.addEventListener('click', () => categorizeItem(item.id, 'trash'));
    actionsElement.appendChild(trashButton);
  } else {
    const restoreButton = document.createElement('button');
    restoreButton.className = 'restore-btn px-3 py-1 rounded-full text-xs font-medium bg-green-500 bg-opacity-10 hover:bg-opacity-20 text-green-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50';
    restoreButton.innerHTML = '↩️ Restore';
    restoreButton.addEventListener('click', () => categorizeItem(item.id, null));
    actionsElement.appendChild(restoreButton);
    const deleteButton = document.createElement('button');
    deleteButton.className = 'delete-btn px-3 py-1 rounded-full text-xs font-medium bg-red-500 bg-opacity-10 hover:bg-opacity-20 text-red-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50';
    deleteButton.innerHTML = '🗑️ Delete';
    deleteButton.addEventListener('click', () => deleteItem(item.id));
    actionsElement.appendChild(deleteButton);
  }
  itemElement.appendChild(actionsElement);
  return itemElement;
}

function categorizeItem(id, category) {
  const itemIndex = state.items.findIndex(item => item.id === id);
  if (itemIndex !== -1) {
    state.items[itemIndex].category = category || undefined;
    if (category === 'task') state.items[itemIndex].done = false;
    saveState();
    renderNestItems();
    showToast(category ? `Item marked as ${categories[category]?.name || 'Unsorted'}` : 'Item moved to unsorted');
  }
}

function markItemAsDone(id) {
  const itemIndex = state.items.findIndex(item => item.id === id);
  if (itemIndex !== -1) {
    state.items[itemIndex].done = true;
    saveState();
    renderNestItems();
    showToast('Task marked as done');
  }
}

function deleteItem(id) {
  state.items = state.items.filter(item => item.id !== id);
  saveState();
  renderNestItems();
  showToast('Item deleted permanently');
}

// ----- Timer -----
function startTimer() {
  if (!state.settings.timerRunning) {
    state.settings.timerRunning = true;
    state.settings.timerInterval = setInterval(updateTimer, 1000);
    if (state.settings.breakTimeoutId) clearTimeout(state.settings.breakTimeoutId);
    const ms = (state.settings.timerMinutes * 60 + state.settings.timerSeconds) * 1000;
    state.settings.breakTimeoutId = setTimeout(() => {
      if (state.settings.timerRunning) document.getElementById('break-prompt').classList.remove('hidden');
    }, Math.max(ms, 1));
    saveState();
    elements.startTimerBtn.classList.add('hidden');
    elements.pauseTimerBtn.classList.remove('hidden');
    elements.resetTimerBtn.classList.remove('hidden');
  }
}

function pauseTimer() {
  if (state.settings.timerRunning) {
    state.settings.timerRunning = false;
    clearInterval(state.settings.timerInterval);
    state.settings.timerInterval = null;
    if (state.settings.breakTimeoutId) {
      clearTimeout(state.settings.breakTimeoutId);
      state.settings.breakTimeoutId = null;
    }
    saveState();
    elements.startTimerBtn.classList.remove('hidden');
    elements.pauseTimerBtn.classList.add('hidden');
  }
}

function resetTimer() {
  state.settings.timerRunning = false;
  clearInterval(state.settings.timerInterval);
  state.settings.timerInterval = null;
  if (state.settings.breakTimeoutId) {
    clearTimeout(state.settings.breakTimeoutId);
    state.settings.breakTimeoutId = null;
  }
  state.settings.timerMinutes = 25;
  state.settings.timerSeconds = 0;
  saveState();
  elements.startTimerBtn.classList.remove('hidden');
  elements.pauseTimerBtn.classList.add('hidden');
  elements.resetTimerBtn.classList.add('hidden');
  document.getElementById('break-prompt').classList.add('hidden');
  updateTimerDisplay();
}

function updateTimer() {
  if (state.settings.timerSeconds > 0) {
    state.settings.timerSeconds--;
  } else if (state.settings.timerMinutes > 0) {
    state.settings.timerMinutes--;
    state.settings.timerSeconds = 59;
  } else {
    clearInterval(state.settings.timerInterval);
    state.settings.timerInterval = null;
    state.settings.timerRunning = false;
    elements.startTimerBtn.classList.remove('hidden');
    elements.pauseTimerBtn.classList.add('hidden');
    state.settings.focusMinutesToday += 1;
    saveState();
    updateTimerDisplay();
    showToast('Timer completed!');
    return;
  }
  updateTimerDisplay();
}

function updateTimerDisplay() {
  const minutes = state.settings.timerMinutes.toString().padStart(2, '0');
  const seconds = state.settings.timerSeconds.toString().padStart(2, '0');
  elements.timerDisplay.textContent = `${minutes}:${seconds}`;
}

function markAsBreak() {
  if (state.selectedTaskId) {
    const idx = state.items.findIndex(item => item.id === state.selectedTaskId);
    if (idx !== -1) {
      state.items[idx].break = true;
      saveState();
      showToast('Task marked as break');
      showPage('nest');
    }
  }
}

function markAsDone() {
  if (state.selectedTaskId) {
    const idx = state.items.findIndex(item => item.id === state.selectedTaskId);
    if (idx !== -1) {
      state.items[idx].done = true;
      saveState();
      showToast('Task marked as done');
      showPage('nest');
    }
  }
}

// ----- Recap -----
function renderRecap() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStart = today.getTime();
  const completedToday = state.items.filter(item => item.done && item.createdAt >= todayStart);
  const sortedToday = state.items.filter(item => item.category && item.category !== 'trash' && !item.done && item.createdAt >= todayStart);
  elements.recapTasksCount.textContent = completedToday.filter(i => i.category === 'task').length;
  elements.recapJournalCount.textContent = sortedToday.filter(i => i.category === 'journal').length;
  elements.recapIdeasCount.textContent = sortedToday.filter(i => i.category === 'idea').length;
  elements.recapFocusMins.textContent = state.settings.focusMinutesToday || 0;
  elements.completedItems.innerHTML = '';
  if (completedToday.length > 0) {
    completedToday.forEach(item => elements.completedItems.appendChild(createRecapItemElement(item)));
  } else {
    const empty = document.createElement('div');
    empty.className = 'bg-white dark:bg-neutralDark rounded-lg shadow-sm p-4 text-center text-gray-500 dark:text-gray-400';
    empty.textContent = 'No completed items today yet';
    elements.completedItems.appendChild(empty);
  }
  elements.sortedItems.innerHTML = '';
  if (sortedToday.length > 0) {
    sortedToday.forEach(item => elements.sortedItems.appendChild(createRecapItemElement(item)));
  } else {
    const empty = document.createElement('div');
    empty.className = 'bg-white dark:bg-neutralDark rounded-lg shadow-sm p-4 text-center text-gray-500 dark:text-gray-400';
    empty.textContent = 'No items sorted today yet';
    elements.sortedItems.appendChild(empty);
  }
}

function createRecapItemElement(item) {
  const itemElement = document.createElement('div');
  itemElement.className = 'bg-white dark:bg-neutralDark rounded-lg shadow-sm p-4 flex justify-between items-center';
  const textElement = document.createElement('div');
  textElement.textContent = item.text;
  itemElement.appendChild(textElement);
  const metaElement = document.createElement('div');
  metaElement.className = 'flex items-center text-sm text-gray-500 dark:text-gray-400';
  if (item.category) {
    const category = categories[item.category];
    const categoryElement = document.createElement('div');
    categoryElement.className = categoryPillClasses[item.category];
    categoryElement.textContent = category.name;
    metaElement.appendChild(categoryElement);
  }
  itemElement.appendChild(metaElement);
  return itemElement;
}

function showPreviousDay() { showToast('Showing previous day'); }
function showNextDay() { showToast('Showing next day'); }
function exportRecapData() { showToast('Exporting today\'s data'); }

function exportAllData() {
  const dataStr = JSON.stringify(state, null, 2);
  const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
  const exportName = 'focusnest-export-' + new Date().toISOString().slice(0, 10) + '.json';
  const linkElement = document.createElement('a');
  linkElement.setAttribute('href', dataUri);
  linkElement.setAttribute('download', exportName);
  linkElement.click();
  showToast('All data exported');
}

function resetData() {
  if (confirm('Are you sure you want to reset all data? This cannot be undone.')) {
    localStorage.removeItem('focusNestState');
    state.items = mockItems;
    state.selectedTaskId = null;
    state.settings = {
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
    };
    saveState();
    applySettings();
    renderUI();
    showPage('nest');
    showToast('All data reset');
  }
}

function formatDate(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'bg-neutralDark dark:bg-neutralLight text-neutralLight dark:text-neutralDark px-4 py-3 rounded-lg shadow-lg flex items-start';
  toast.setAttribute('role', 'alert');
  const text = document.createElement('div');
  text.className = 'flex-1';
  text.textContent = message;
  toast.appendChild(text);
  const closeBtn = document.createElement('button');
  closeBtn.className = 'ml-4 text-neutralLight dark:text-neutralDark hover:text-opacity-70 focus:outline-none';
  closeBtn.innerHTML = '&times;';
  closeBtn.addEventListener('click', () => toast.remove());
  toast.appendChild(closeBtn);
  elements.toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 5000);
}

function renderUI() {
  renderNestItems();
  renderRecap();
}

function handleKeyboardShortcuts(e) {
  if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') return;
  if (e.key >= '1' && e.key <= '5' && document.activeElement.dataset.id) {
    const categoryKeys = ['task', 'later', 'journal', 'idea', 'trash'];
    const idx = parseInt(e.key, 10) - 1;
    if (idx >= 0 && idx < categoryKeys.length) {
      categorizeItem(document.activeElement.dataset.id, categoryKeys[idx]);
    }
  }
  if (e.key === 'Delete' && document.activeElement.dataset.id) {
    categorizeItem(document.activeElement.dataset.id, 'trash');
  }
}

init();