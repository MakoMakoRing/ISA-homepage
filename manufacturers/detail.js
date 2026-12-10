(()=>{
'use strict';
const data=Array.isArray(window.ISA_DATA)?window.ISA_DATA:[];
const makers=[...new Set(data.map(x=>String(x.maker||'').trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'en'));
const params=new URLSearchParams(location.search);
const requested=params.get('maker')||'';
const maker=makers.find(m=>m===requested)||makers.find(m=>m.toLowerCase()===requested.toLowerCase())||'';
const $=id=>document.getElementById(id);
const pageSize=15;
let page=1;
function node(tag,value,className){const el=document.createElement(tag);el.textContent=(value===null||value===undefined||String(value).trim()==='')?'—':String(value);if(className)el.className=className;return el;}
function makeSidebar(){const list=$('makerSideList');const fragment=document.createDocumentFragment();for(const name of makers){const a=document.createElement('a');a.href='detail.html?maker='+encodeURIComponent(name);a.textContent=name;if(name===maker){a.classList.add('is-active');a.setAttribute('aria-current','page')}fragment.append(a)}list.replaceChildren(fragment);}
function description(item){return item.description||item.desc||item.detail||item.explanation||'';}
function searchText(item){return [item.name,item.chemical,item.field,item.use,description(item),item.category,Array.isArray(item.sub)?item.sub.join(' '):item.sub].filter(Boolean).join(' ').toLocaleLowerCase();}
function render(){const q=$('manufacturerSearch').value.trim().toLocaleLowerCase();const matches=data.filter(x=>x.maker===maker&&(!q||searchText(x).includes(q)));const pages=Math.max(1,Math.ceil(matches.length/pageSize));page=Math.min(Math.max(1,page),pages);const body=$('manufacturerProductRows');const fragment=document.createDocumentFragment();for(const item of matches.slice((page-1)*pageSize,page*pageSize)){const tr=document.createElement('tr');for(const [value,cls] of [[item.name,'productName'],[item.chemical,''],[item.field,''],[item.use,''],[description(item),'']])tr.append(node('td',value,cls));fragment.append(tr)}body.replaceChildren(fragment);if(!matches.length){const tr=document.createElement('tr');const td=node('td','검색된 제품이 없습니다.');td.colSpan=5;td.className='manufacturerEmpty';tr.append(td);body.append(tr)}$('productTotal').textContent=`(${matches.length.toLocaleString('ko-KR')}개)`;$('manufacturerPageInfo').textContent=`${page} / ${pages}`;$('manufacturerPrev').disabled=page<=1;$('manufacturerNext').disabled=page>=pages;}
function renderContacts(){
  const contacts = window.ISA_CONTACTS?.[maker] || [];

  const notice = $('manufacturerNotice');
  if (!notice) return;

  const container = notice.parentElement;

  const grid = document.createElement('div');
  grid.className = 'manufacturerContactGrid';

  for (const person of contacts) {
    const card = document.createElement('div');
    card.className = 'manufacturerContactCard';

    const name = document.createElement('h3');
    name.textContent =
      (person.name || 'OOO') +
      (person.role ? ' ' + person.role : '') +
      (person.area ? ' (' + person.area + ')' : '');

    const tel = document.createElement('p');
    tel.textContent = 'TEL : ' + (person.tel || 'OOO');

    const email = document.createElement('p');
    email.textContent = 'E-mail : ' + (person.email || 'OOO');

    card.append(name, tel, email);
    grid.append(card);
  }

  if (!contacts.length) {
    const card = document.createElement('div');
    card.className = 'manufacturerContactCard';
    card.textContent = '담당자 : OOO';
    grid.append(card);
  }

  container.replaceChildren(grid);
}
makeSidebar();
if(!maker){$('manufacturerTitle').textContent='제조사를 선택해 주세요';$('crumbMaker').textContent='제조사 미선택';$('manufacturerNotice').textContent='왼쪽 제조사 목록이나 제조사별 제품 첫 화면에서 제조사를 선택해 주세요.';$('manufacturerNotice').hidden=false;$('manufacturerSearch').disabled=true;$('manufacturerPrev').disabled=true;$('manufacturerNext').disabled=true;return;}
document.title=maker+' | 제조사별 제품 | ISA상사';$('manufacturerTitle').textContent=maker;$('crumbMaker').textContent=maker;
$('manufacturerSearch').addEventListener('input',()=>{page=1;render()});$('manufacturerPrev').addEventListener('click',()=>{page--;render()});$('manufacturerNext').addEventListener('click',()=>{page++;render()});
renderContacts();
render();
})();
