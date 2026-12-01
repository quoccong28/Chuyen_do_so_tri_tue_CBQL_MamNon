const filters = document.querySelector('#filters');
const query = document.querySelector('#query');
const agency = document.querySelector('#agency');
const kind = document.querySelector('#kind');
const results = document.querySelector('#results');
const count = document.querySelector('#results-count');

function normalize(value) {
  return value.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
}

function element(tag, content, className) {
  const node = document.createElement(tag);
  node.textContent = content;
  if (className) node.className = className;
  return node;
}

function card(doc) {
  const article = document.createElement('article');
  article.className = 'card';
  const source = element('a', doc.sourceLabel || 'Xem văn bản tại nguồn');
  source.href = doc.url;
  source.setAttribute('aria-label', source.textContent + ' — ' + doc.code);
  article.append(
    element('span', doc.kind + ' · ' + doc.code, 'code'),
    element('h3', doc.title),
    element('p', doc.issuer + ' · ' + doc.date, 'meta'),
    element('p', doc.scope),
    source
  );
  return article;
}

function render() {
  const terms = normalize(query.value).trim().split(/\s+/).filter(Boolean);
  const matches = documents.filter(doc => {
    const searchable = normalize([doc.code, doc.kind, doc.issuer, doc.title, doc.scope].join(' '));
    return (!agency.value || doc.agency === agency.value)
      && (!kind.value || doc.kind === kind.value)
      && terms.every(term => searchable.includes(term));
  });
  count.textContent = matches.length + ' / ' + documents.length + ' văn bản';
  results.replaceChildren(...matches.map(card));
  if (!matches.length) results.append(element('p', 'Không tìm thấy văn bản phù hợp. Hãy thử từ khóa khác hoặc xóa bộ lọc.'));
}

filters.addEventListener('input', render);
filters.addEventListener('submit', event => {
  event.preventDefault();
  render();
});
filters.addEventListener('reset', () => requestAnimationFrame(render));
document.querySelectorAll('[data-agency]').forEach(link => {
  link.addEventListener('click', () => {
    query.value = '';
    kind.value = '';
    agency.value = link.dataset.agency;
    render();
  });
});
render();
