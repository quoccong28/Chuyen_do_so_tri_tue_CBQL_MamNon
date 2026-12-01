const menuView = document.querySelector('#menu-view');
const menuDate = document.querySelector('#menu-date');
const menuPeriod = document.querySelector('#menu-period');
const menuResults = document.querySelector('#menu-results');
const menuDateFormat = new Intl.DateTimeFormat('vi-VN', {dateStyle: 'full', timeZone: 'UTC'});
const menuShortFormat = new Intl.DateTimeFormat('vi-VN', {dateStyle: 'short', timeZone: 'UTC'});
const menuMonthFormat = new Intl.DateTimeFormat('vi-VN', {month: 'long', year: 'numeric', timeZone: 'UTC'});
const menuTodayFormat = new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit'});

function menuToday() {
  const parts = Object.fromEntries(menuTodayFormat.formatToParts().map(({type, value}) => [type, value]));
  return [parts.year, parts.month, parts.day].join('-');
}

function menuKey(date) {
  return date.toISOString().slice(0, 10);
}

function shiftMenuDate(date, days) {
  const updated = new Date(date);
  updated.setUTCDate(updated.getUTCDate() + days);
  return updated;
}

function menuRange(date, view) {
  if (view === 'week') {
    const monday = shiftMenuDate(date, -((date.getUTCDay() + 6) % 7));
    return Array.from({length: 7}, (_, i) => shiftMenuDate(monday, i));
  }
  if (view === 'month') {
    const first = new Date(date);
    first.setUTCDate(1);
    const next = new Date(first);
    next.setUTCMonth(next.getUTCMonth() + 1);
    const days = Math.round((next - first) / 86400000);
    return Array.from({length: days}, (_, i) => shiftMenuDate(first, i));
  }
  return [date];
}

function menuElement(tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

function renderMenuCard(date) {
  const key = menuKey(date);
  const isPublished = Object.hasOwn(publishedMenus, key);
  const meals = isPublished ? publishedMenus[key] : sampleMenus[date.getUTCDay()];
  const card = menuElement('article', '', 'card menu-card');
  card.append(menuElement('h3', menuDateFormat.format(date)));
  if (!meals?.length) {
    card.append(menuElement('p', isPublished ? 'Không tổ chức bữa ăn.' : 'Chưa có thực đơn.'));
    return card;
  }
  card.append(menuElement('span', isPublished ? 'Thực đơn của trường' : 'Thực đơn mẫu', 'phase'));
  const list = menuElement('dl', '', 'menu-meals');
  for (const [meal, dishes] of meals) list.append(menuElement('dt', meal), menuElement('dd', dishes));
  card.append(list);
  return card;
}

function renderMenu() {
  if (!menuDate.value || !menuDate.checkValidity()) return;
  const date = new Date(menuDate.value + 'T00:00:00Z');
  const view = menuView.value;
  const days = menuRange(date, view);
  menuPeriod.textContent = view === 'month' ? menuMonthFormat.format(date)
    : view === 'week' ? menuShortFormat.format(days[0]) + ' – ' + menuShortFormat.format(days[6])
    : menuDateFormat.format(date);
  menuResults.dataset.view = view;
  menuResults.replaceChildren(...days.map(renderMenuCard));
}

function moveMenu(direction) {
  const date = new Date((menuDate.value || menuToday()) + 'T00:00:00Z');
  const view = menuView.value;
  if (view === 'month') {
    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() + direction);
  } else {
    date.setUTCDate(date.getUTCDate() + direction * (view === 'week' ? 7 : 1));
  }
  const key = menuKey(date);
  if (key < menuDate.min || key > menuDate.max) return;
  menuDate.value = key;
  renderMenu();
}

menuDate.min = '1900-01-01';
menuDate.max = '9998-12-31';
menuDate.value = menuToday();
document.querySelector('#menu-controls').hidden = false;
menuDate.addEventListener('change', renderMenu);
menuView.addEventListener('change', renderMenu);
document.querySelector('#menu-prev').addEventListener('click', () => moveMenu(-1));
document.querySelector('#menu-next').addEventListener('click', () => moveMenu(1));
document.querySelector('#menu-today').addEventListener('click', () => {
  menuDate.value = menuToday();
  renderMenu();
});
renderMenu();
