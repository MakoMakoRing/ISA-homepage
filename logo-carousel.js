(function(){
const list=window.ISA_LOGOS||[], viewport=document.getElementById('logoViewport'); if(!viewport||!list.length)return;
const rack=document.getElementById('logoRack'),dots=document.getElementById('logoDots'),lab=document.getElementById('logoActiveName');let active=0,start=null,wasDrag=false;
const cards=list.map((d,i)=>{let el=document.createElement('button');el.type='button';el.className='logoSlide';el.setAttribute('aria-label',d.name+' 제품 목록');el.innerHTML='<span class="logoMark"><img loading="lazy" alt=""></span><span class="fallbackName"></span><span class="brandLabel"></span>';
el.querySelector('.brandLabel').textContent=d.name;el.querySelector('.fallbackName').textContent=d.name;const img=el.querySelector('img');img.alt=d.name+' 로고';img.src=d.image;
img.onerror=()=>{if(d.fallback&&img.src!==d.fallback){img.onerror=()=>{img.style.display='none';el.querySelector('.fallbackName').style.display='block'};img.src=d.fallback;}else{img.style.display='none';el.querySelector('.fallbackName').style.display='block'}};
el.addEventListener('click',()=>{if(wasDrag)return;if(active===i){location.href='product/index.html?maker='+encodeURIComponent(d.name)}else{active=i;render()}});rack.appendChild(el);return el});
const ds=list.map((d,i)=>{let b=document.createElement('button');b.type='button';b.className='logoDot';b.setAttribute('aria-label',(i+1)+'번째 제조사');b.onclick=()=>{active=i;render()};dots.appendChild(b);return b});
function render(){const step=Math.max(180,Math.min(330,viewport.clientWidth*.43));cards.forEach((el,i)=>{let d=(i-active+list.length)%list.length;if(d>list.length/2)d-=list.length;let a=Math.abs(d);el.style.transform=`translateX(calc(-50% + ${d*step}px)) scale(${a===0?1:a===1?.88:.78})`;el.style.opacity=a===0?'1':a===1?'.57':a===2?'.13':'0';el.style.filter=a===0?'none':a===1?'brightness(.83)':'brightness(.75)';el.style.zIndex=String(20-a);el.style.pointerEvents=a<=1?'auto':'none';el.classList.toggle('isSelected',a===0)});ds.forEach((e,i)=>e.classList.toggle('active',i===active));lab.textContent=list[active].name;}
function move(n){active=(active+n+list.length)%list.length;render()}
document.getElementById('logoPrev').onclick=()=>move(-1);document.getElementById('logoNext').onclick=()=>move(1);
viewport.addEventListener('pointerdown',e=>{start=e.clientX;wasDrag=false;viewport.classList.add('isDragging');try{viewport.setPointerCapture(e.pointerId)}catch(_){}});
viewport.addEventListener('pointermove',e=>{if(start!==null&&Math.abs(e.clientX-start)>8)wasDrag=true});
viewport.addEventListener('pointerup',e=>{if(start!==null&&Math.abs(e.clientX-start)>37)move(e.clientX-start<0?1:-1);start=null;viewport.classList.remove('isDragging');setTimeout(()=>{wasDrag=false},80)});
viewport.addEventListener('pointercancel',()=>{start=null;viewport.classList.remove('isDragging')});
viewport.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}if(e.key==='ArrowRight'){e.preventDefault();move(1)}});
window.addEventListener('resize',render);render();})();