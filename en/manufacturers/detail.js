(() => {
  'use strict';
  const data = Array.isArray(window.ISA_DATA) ? window.ISA_DATA : [];
  const makers = [...new Set(data.map(x => String(x.maker || '').trim()).filter(Boolean))].sort((a,b) => a.localeCompare(b,'en'));
  const params = new URLSearchParams(location.search);
  const requested = params.get('maker') || '';
  const maker = makers.find(m => m === requested) || makers.find(m => m.toLowerCase() === requested.toLowerCase()) || '';
  const $ = id => document.getElementById(id);
  const pageSize = 15;
  let page = 1;

  function node(tag, value, className) {
    const el = document.createElement(tag);
    el.textContent = value === null || value === undefined || String(value).trim() === '' ? '—' : String(value);
    if (className) el.className = className;
    return el;
  }
  function makeSidebar() {
    const list = $('makerSideList');
    if (!list) return;
    const fragment = document.createDocumentFragment();
    for (const name of makers) {
      const a = document.createElement('a');
      a.href = 'detail.html?maker=' + encodeURIComponent(name);
      a.textContent = name;
      if (name === maker) { a.classList.add('is-active'); a.setAttribute('aria-current','page'); }
      fragment.append(a);
    }
    list.replaceChildren(fragment);
  }
  function description(item) { return item.description || item.desc || item.detail || item.explanation || ''; }
  function searchText(item) {
    return [item.name, item.chemical, item.field, item.use, description(item), item.category,
      Array.isArray(item.sub) ? item.sub.join(' ') : item.sub].filter(Boolean).join(' ').toLocaleLowerCase();
  }
  function render() {
    const input = $('manufacturerSearch');
    const q = input ? input.value.trim().toLocaleLowerCase() : '';
    const matches = data.filter(x => x.maker === maker && (!q || searchText(x).includes(q)));
    const pages = Math.max(1, Math.ceil(matches.length / pageSize));
    page = Math.min(Math.max(1, page), pages);
    const body = $('manufacturerProductRows');
    if (!body) return;
    const fragment = document.createDocumentFragment();
    for (const item of matches.slice((page-1)*pageSize,page*pageSize)) {
      const tr = document.createElement('tr');
      for (const [value, cls] of [[item.name,'productName'],[item.chemical,''],[item.field,''],[item.use,''],[description(item),'']]) {
        tr.append(node('td',value,cls));
      }
      fragment.append(tr);
    }
    body.replaceChildren(fragment);
    if (!matches.length) {
      const tr = document.createElement('tr');
      const td = node('td','No products found.');
      td.colSpan = 5;
      td.className = 'manufacturerEmpty';
      tr.append(td); body.append(tr);
    }
    if ($('productTotal')) $('productTotal').textContent = `(${matches.length.toLocaleString('ko-KR')} products)`;
    if ($('manufacturerPageInfo')) $('manufacturerPageInfo').textContent = `${page} / ${pages}`;
    if ($('manufacturerPrev')) $('manufacturerPrev').disabled = page <= 1;
    if ($('manufacturerNext')) $('manufacturerNext').disabled = page >= pages;
  }
function renderContacts() {
  if (!maker) return;

  const directory = window.ISA_CONTACTS || {};
  const entries = Array.isArray(directory[maker]) && directory[maker].length
    ? directory[maker]
    : [{ name: 'OOO', role: '', tel: 'OOO', email: 'OOO' }];

  const grid = document.createElement('div');
  grid.className = 'isaManufacturerContactGrid';

  for (const person of entries) {
    const card = document.createElement('div');
    card.className = 'isaManufacturerContactCard';

    const title = document.createElement('h3');
    title.textContent = (person.name || 'OOO') +
      (person.role ? ' (' + person.role + ')' : '');

    const tel = document.createElement('p');
    tel.textContent = 'TEL : ' + (person.tel || 'OOO');

    const email = document.createElement('p');
    email.textContent = 'E-mail : ' + (person.email || 'OOO');

    card.append(title, tel, email);
    grid.append(card);
  }

  // 기존 'Contact Information' 제목을 찾습니다.
  const heading = [...document.querySelectorAll('h2,h3,h4,strong')]
    .find(el => el.textContent.trim() === 'Contact Information');

  let panel = null;

  if (heading) {
    let el = heading.parentElement;

    while (el && el !== document.body) {
      const text = el.textContent || '';

      if (
        el.classList.contains('manufacturerContact') &&
        !text.includes('Products')
      ) {
        panel = el;
        break;
      }
      el = el.parentElement;
    }
  }

  // 기존 안내 상자의 정확한 위치에 담당자 카드를 넣습니다.
  if (panel) {
    panel.replaceWith(grid);
  } else {
    const notice = $('manufacturerNotice');

    if (notice) {
      notice.replaceWith(grid);
    } else {
      console.error('Contact Information 영역을 찾지 못했습니다.');
      return;
    }
  }

  // 과거 코드로 생성된 중복 담당자 카드는 제거합니다.
  document.querySelectorAll('.isaManufacturerContactGrid').forEach(el => {
    if (el !== grid) el.remove();
  });
}

  function injectContactStyle() {
    if (document.getElementById('isaContactCss')) return;
    const style = document.createElement('style');
    style.id = 'isaContactCss';
    style.textContent = `
      .isaManufacturerContactGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,350px),1fr));gap:20px;margin:16px 0 24px;align-items:stretch}
      .isaManufacturerContactCard{background:#fff;border:1px solid #dedede;border-radius:14px;padding:24px 28px;min-width:0}
      .isaManufacturerContactCard h3{font-size:21px;line-height:1.4;color:#202938;margin:0 0 16px;font-weight:700;overflow-wrap:anywhere}
      .isaManufacturerContactCard p{font-size:16px;line-height:1.55;margin:4px 0;color:#343e4b;overflow-wrap:anywhere}
      @media(max-width:700px){.isaManufacturerContactGrid{grid-template-columns:1fr}.isaManufacturerContactCard{padding:20px}}
    `;
    document.head.append(style);
  }

  makeSidebar();
  if (!maker) {
    if ($('manufacturerTitle')) $('manufacturerTitle').textContent='Select a Manufacturer';
    if ($('crumbMaker')) $('crumbMaker').textContent='No manufacturer selected';
    if ($('manufacturerNotice')) { $('manufacturerNotice').textContent='왼쪽 제조사 목록이나 Products by Manufacturer 첫 화면에서 Select a Manufacturer.'; $('manufacturerNotice').hidden=false; }
    for (const id of ['manufacturerSearch','manufacturerPrev','manufacturerNext']) if ($(id)) $(id).disabled=true;
    return;
  }
  document.title=maker+' | Products by Manufacturer | ISA Corporation';
  if ($('manufacturerTitle')) $('manufacturerTitle').textContent=maker;
  if ($('crumbMaker')) $('crumbMaker').textContent=maker;
  if ($('manufacturerSearch')) $('manufacturerSearch').addEventListener('input',()=>{page=1;render();});
  if ($('manufacturerPrev')) $('manufacturerPrev').addEventListener('click',()=>{page--;render();});
  if ($('manufacturerNext')) $('manufacturerNext').addEventListener('click',()=>{page++;render();});
  render();
  try { injectContactStyle(); renderContacts(); } catch(err) { console.error('담당자 카드 표시 오류:',err); }
})();
