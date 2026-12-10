// 제조사 상세페이지 담당자 카드 렌더링
// 사용: <script src="../manufacturer-contacts.js"></script> 를 detail.js 다음에 추가
(function () {
  'use strict';
  function norm(v) { return String(v || '').trim().replace(/\s+/g, ' ').toUpperCase(); }
  function findMaker() {
    const qs = new URLSearchParams(location.search);
    let m = qs.get('maker') || qs.get('manufacturer') || qs.get('m');
    const keys = Object.keys(window.ISA_CONTACTS || {});
    if (m) {
      let found = keys.find(k => norm(k) === norm(m));
      if (found) return found;
      // maker가 슬러그일 경우에도 대응
      found = keys.find(k => norm(k.replace(/[^a-z0-9가-힣]/gi, '')) === norm(m.replace(/[^a-z0-9가-힣]/gi, '')));
      if (found) return found;
    }
    const heading = document.querySelector('h1');
    if (heading) return keys.find(k => norm(heading.textContent) === norm(k)) || null;
    return null;
  }
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function render() {
    const maker=findMaker(), entries=maker && window.ISA_CONTACTS && window.ISA_CONTACTS[maker];
    if(!entries || !entries.length) return false;
    // 이전의 '담당자 안내' 블록을 정확히 찾아 교체합니다.
    const title = Array.from(document.querySelectorAll('h2,h3,h4,strong,b'))
      .find(n => n.textContent.trim() === '담당자 안내');
    if(!title) return false;
    const box = title.closest('section,article,.contact-info,.contact-box,.manager-info,.manager-box,.info-box,.notice-box,.notice,.card') || title.parentElement?.parentElement;
    if(!box) return false;
    if(box.dataset.isaContactRendered === maker) return true;
    // 원래 담당자 안내 블록의 내용만 교체 (다른 제품 콘텐츠는 건드리지 않음)
    box.replaceChildren();
    box.dataset.isaContactRendered=maker;
    box.classList.add('isa-contact-container');
    box.appendChild(el('h2','isa-contact-title','담당자 안내'));
    const grid=el('div','isa-contact-grid');
    entries.forEach(person => {
      const card=el('div','isa-contact-card');
      card.appendChild(el('div','isa-contact-name',person.name + (person.role ? ' (' + person.role + ')' : '')));
      const details=el('div','isa-contact-details');
      details.appendChild(el('span','', 'TEL : ' + (person.tel || 'OOO')));
      details.appendChild(el('span','', 'E-mail : ' + (person.email || 'OOO')));
      card.appendChild(details); grid.appendChild(card);
    });
    box.appendChild(grid); return true;
  }
  const style=el('style');
  style.textContent=`
    .isa-contact-container{background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;margin:22px 0 34px!important}
    .isa-contact-title{font-size:22px;font-weight:700;color:#243148;margin:0 0 14px}
    .isa-contact-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:16px}
    .isa-contact-card{border:1px solid #e2e5ea;border-radius:12px;padding:22px 24px;background:#fff;min-width:0}
    .isa-contact-name{font-size:20px;font-weight:700;color:#1e293b;margin-bottom:12px;overflow-wrap:anywhere}
    .isa-contact-details{display:flex;flex-wrap:wrap;column-gap:22px;row-gap:6px;font-size:15px;line-height:1.65;color:#334155}
    .isa-contact-details span{overflow-wrap:anywhere}
    @media(max-width:600px){.isa-contact-grid{grid-template-columns:1fr}.isa-contact-card{padding:18px}.isa-contact-name{font-size:18px}}
  `;
  document.head.appendChild(style);
  if(!render()){
    const observer=new MutationObserver(() => { if(render()) observer.disconnect(); });
    observer.observe(document.documentElement,{childList:true,subtree:true});
    document.addEventListener('DOMContentLoaded',render,{once:true});
  }
})();
