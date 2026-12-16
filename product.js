// 분류별 제품 페이지 전용 기능 (제조사별 제품 페이지는 영향 없음)
// app.js / data.js / major.js / manufacturer-contacts.js 로드 후 실행됩니다.
let sub = '';
let page = 1;
let list = [];
const categories = Object.keys(CATS);
const u = params();
const productPageSize = 12;
let activeDetailId = null;

function initProduct() {
  const categorySelect = $('#category');
  const makerSelect = $('#maker');
  categorySelect.innerHTML = '<option value="">전체 대분류</option>' +
    categories.map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join('');
  makerSelect.innerHTML = '<option value="">전체 제조사</option>' +
    MAKERS.map(x => `<option value="${esc(x)}">${esc(x)}</option>`).join('');

  const sidebar = $('#categorySideList');
  sidebar.innerHTML = `<button type="button" class="categorySideButton" data-category="" onclick="chooseCategory('')">전체 제품 <span>${DATA.length.toLocaleString('ko-KR')}개</span></button>` +
    categories.map((name,i) => `<button type="button" class="categorySideButton" data-category="${esc(name)}" onclick="chooseCategory(categories[${i}])">${esc(name)}<span>${DATA.filter(x => x.category === name).length.toLocaleString('ko-KR')}개</span></button>`).join('');

  if (u.has('maker') && MAKERS.includes(u.get('maker'))) makerSelect.value = u.get('maker');
  if (u.has('category') && categories.includes(u.get('category'))) categorySelect.value = u.get('category');
  if (u.has('q')) $('#q').value = u.get('q');
  renderSubs();
  filter();
}

function renderSubs() {
  const selectedCategory = $('#category').value;
  const options = selectedCategory ? (CATS[selectedCategory] || []) : [...new Set(Object.values(CATS).flat())];
  window.currentSubs = options;
  $('#subFilters').innerHTML = `<button type="button" class="chip ${sub ? '' : 'active'}" onclick="selectSub('')">전체</button>` +
    options.map((name,i) => `<button type="button" class="chip ${sub === name ? 'active' : ''}" onclick="selectSub(currentSubs[${i}])">${esc(name)}</button>`).join('');
  document.querySelectorAll('.categorySideButton').forEach(button => {
    const isActive = button.dataset.category === selectedCategory;
    button.classList.toggle('active', isActive);
    if (isActive) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  });
}

function chooseCategory(value) {
  $('#category').value = value;
  onCategory();
  const searchPanel = document.querySelector('.categoryFilterPanel');
  if (searchPanel) searchPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function onCategory() { sub = ''; renderSubs(); filter(); }
function selectSub(value) { sub = value; renderSubs(); filter(); }
function filter() { page = 1; activeDetailId = null; render(); }
function resetFilter() {
  $('#q').value = '';
  $('#category').value = '';
  $('#maker').value = '';
  sub = '';
  renderSubs();
  filter();
}

function categoryTags(product) {
  const subs = Array.isArray(product.sub) ? product.sub : [];
  return `<div class="tags categoryProductTags"><span class="tag tagMajor">대분류 · ${esc(product.category || '미분류')}</span>` +
    subs.map(name => `<span class="tag tagSub">중분류 · ${esc(name)}</span>`).join('') + '</div>';
}
function categoryCard(product) {
  return `<button type="button" class="product categoryProduct" data-product-id="${Number(product.id)}" aria-expanded="false" onclick="showInlineDetail(${Number(product.id)})">` +
    `<div class="maker">${esc(product.maker)}</div><h3>${esc(product.name)}</h3>` +
    `<p>${esc(product.use || product.chemical || '제품 상세에서 정보를 확인할 수 있습니다.')}</p>` +
    `${categoryTags(product)}<span class="productExpandHint">상세정보 보기 <span aria-hidden="true">⌄</span></span></button>`;
}

function detailValue(label, value) {
  const content = value && String(value).trim() ? String(value) : '정보 미등록';
  return `<div class="categoryDetailItem"><dt>${esc(label)}</dt><dd>${esc(content)}</dd></div>`;
}
function contactHtml(maker) {
  const contacts = window.ISA_CONTACTS || {};
  const people = Array.isArray(contacts[maker]) ? contacts[maker] : [];
  if (!people.length) return '<p class="categoryContactEmpty">담당자 정보 확인 중입니다. 고객센터로 문의해 주세요.</p>';
  return `<div class="categoryContactGrid">${people.map(person => {
    const name = person.name || 'OOO';
    const role = person.role ? `<span class="categoryContactRole">${esc(person.role)}</span>` : '';
    const tel = person.tel || 'OOO';
    const email = person.email || 'OOO';
    const telMarkup = tel !== 'OOO' ? `<a href="tel:${esc(tel.replace(/[^+\d]/g,''))}">${esc(tel)}</a>` : '확인 중';
    const emailMarkup = email !== 'OOO' ? `<a href="mailto:${esc(email)}">${esc(email)}</a>` : '확인 중';
    return `<div class="categoryContactCard"><div class="categoryContactName">${esc(name)} ${role}</div>` +
      `<div>TEL : ${telMarkup}</div><div>E-mail : ${emailMarkup}</div></div>`;
  }).join('')}</div>`;
}
function inlineDetailHtml(product) {
  const descriptions = product.description || product.desc || product.detail || product.explanation || '';
  const subs = Array.isArray(product.sub) ? product.sub : [];
  return `<div class="categoryInlineDetail" id="categoryInlineDetail" role="region" aria-label="${esc(product.name)} 상세정보">` +
    `<div class="categoryDetailHeader"><div><div class="maker">${esc(product.maker)}</div><h3>${esc(product.name)}</h3></div>` +
    `<button type="button" class="categoryDetailClose" onclick="closeInlineDetail()" aria-label="상세정보 닫기">×</button></div>` +
    `${categoryTags(product)}` +
    `<dl class="categoryDetailFields">${detailValue('화학물질명',product.chemical)}${detailValue('분야',product.field)}${detailValue('용도',product.use)}${detailValue('대분류',product.category)}${detailValue('중분류',subs.join(', '))}</dl>` +
    `<div class="categoryDescription"><h4>제품 설명</h4><p>${esc(descriptions || '제품 설명이 등록되지 않았습니다.')}</p></div>` +
    `<div class="categoryContactSection"><h4>제품 담당자</h4>${contactHtml(product.maker)}</div>` +
    `<div class="categoryDetailActions"><button type="button" class="btn" onclick="copyDetail()">제조사 · 제품명 복사</button></div>` +
    `</div>`;
}

function closeInlineDetail() {
  const detail = $('#categoryInlineDetail');
  if (detail) detail.remove();
  document.querySelectorAll('#results .categoryProduct.isSelected').forEach(button => {
    button.classList.remove('isSelected');
    button.setAttribute('aria-expanded', 'false');
  });
  activeDetailId = null;
  window.currentDetail = null;
}
function showInlineDetail(id) {
  const product = DATA.find(x => Number(x.id) === Number(id));
  if (!product) return;
  const wasSelected = activeDetailId === product.id;
  closeInlineDetail();
  if (wasSelected) return;

  const cards = [...document.querySelectorAll('#results .categoryProduct')];
  const index = cards.findIndex(button => Number(button.dataset.productId) === Number(id));
  if (index < 0) return;
  const button = cards[index];
  button.classList.add('isSelected');
  button.setAttribute('aria-expanded', 'true');
  activeDetailId = product.id;
  window.currentDetail = product; // app.js의 기존 복사 기능을 그대로 사용

  const detail = document.createElement('div');
  detail.className = 'categoryDetailRow';
  detail.innerHTML = inlineDetailHtml(product);
  // 2열 제품 카드에서 현재 행의 마지막 카드 뒤에 삽입합니다.
  // 아래 행은 CSS Grid에 의해 자동으로 내려갑니다.
  const afterIndex = Math.min(index - (index % 2) + 1, cards.length - 1);
  cards[afterIndex].after(detail);
}

function render() {
  const query = $('#q').value.trim().toLocaleLowerCase();
  const cat = $('#category').value;
  const maker = $('#maker').value;
  list = DATA.filter(product => {
    const subs = Array.isArray(product.sub) ? product.sub : [];
    const haystack = [product.name, product.maker, product.chemical, product.field, product.use, product.description, product.category, ...subs].filter(Boolean).join(' ').toLocaleLowerCase();
    return (!query || haystack.includes(query)) && (!cat || product.category === cat) && (!maker || product.maker === maker) && (!sub || subs.includes(sub));
  });
  const maxPage = Math.max(1, Math.ceil(list.length / productPageSize));
  page = Math.min(maxPage, Math.max(1, page));
  const items = list.slice((page - 1) * productPageSize, page * productPageSize);
  $('#resultCount').textContent = `검색 결과 ${list.length.toLocaleString('ko-KR')}개`;
  $('#results').innerHTML = items.length ? items.map(categoryCard).join('') : '<div class="empty" style="grid-column:1/-1">검색 조건에 맞는 제품이 없습니다.</div>';
  $('#pageNumber').textContent = `${page} / ${maxPage}`;
  $('#previous').disabled = page === 1;
  $('#following').disabled = page === maxPage;
  activeDetailId = null;
  window.currentDetail = null;
}
function move(delta) {
  page += delta;
  render();
  const resultHeader = document.querySelector('.resultsTop');
  if (resultHeader) resultHeader.scrollIntoView({behavior:'smooth',block:'start'});
}

// 기존 app.js의 상세창과 다른 페이지 기능은 수정하지 않습니다.
window.addEventListener('keydown', event => {
  if (event.key === 'Escape' && activeDetailId !== null) closeInlineDetail();
});
initProduct();
