const $ = selector => document.querySelector(selector);
const money = (fen, sign=true) => (fen<0?'−':fen>0 && sign?'+':'')+(Math.abs(fen)/100).toFixed(2);
const fraction = n => (n/100).toFixed(2);
const art = {
  notes:'M5 3h14a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM7 8h9M7 12h5',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-5.5 5-5.5 15 0 20 5.5-5 5.5-15 0-20Z',
  data:'M3 6a9 3.5 0 1 0 18 0A9 3.5 0 1 0 3 6ZM3 6v12a9 3.5 0 0 0 18 0V6M3 12a9 3.5 0 0 0 18 0',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v6M12 7v.2',
  bulb:'M9 17h6m-6 0c0-3-4.5-3.6-4.5-8A7.5 7.5 0 0 1 19.5 9c0 4.4-4.5 5-4.5 8v2a2.5 2.5 0 0 1-2.5 2.5h-1A2.5 2.5 0 0 1 9 19Z',
  arrow:'M3 12h18m-7-7 7 7-7 7',check:'M4 12l5 5L20 6',
  shield:'M12 2c3 2 6 3 9 3v6q0 7-9 11-9-4-9-11V5q5 0 9-3Zm-4 10 3 3 5-6',
  reset:'M4 10a8.3 8.3 0 1 1 1.2 7M4 4v6h6',
  close:'M5 5l14 14M19 5 5 19'
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${art[name]}"/></svg>`;

// A native, focusable plot cursor. Slider and pointer share the same sample indices.
function drawPath(bp, t) {
  const el = $('#plot');
  const w = el.clientWidth, h = el.clientHeight;
  if (!w || !h) return;
  const fs = Math.max(12,Math.min(20,w*.029));
  const left=fs*1.9, right=w-fs*1.65, bottom=h-2.1*fs, top=fs*1.2;
  const max = Math.max(8, Math.ceil(bp/2)*2);
  const x = i=>left+(right-left)*i/240;
  const y = n=>bottom-(bottom-top)*n/max;
  const path = QT.sample.pathFen.map((v,i)=>x(i).toFixed(2)+','+y(v/100).toFixed(2)).join(' ');
  const ticks = Array.from({length:max/2+1}, (_,i)=>2*i).map(v=>
    `<path d="M${left} ${y(v)}H${right}" stroke="#cbd3df" stroke-dasharray="4 4"/>
    <text x="${left-fs*.85}" y="${y(v)+fs*.34}" text-anchor="end">${v}</text>`).join('');
  const steps = [0,10,20,30,40,50,60].map(v=>
    `<path d="M${x(v*4)} ${bottom}v6" stroke="#222d41"/><text x="${x(v*4)}" y="${bottom+fs*1.55}" text-anchor="middle">${v}</text>`).join('');
  const tagX=right-fs*2.37, tagY=y(5)-fs*3.12;
  el.innerHTML=`<svg width="100%" height="100%" aria-hidden="true" font-size="${fs}" fill="#10192c">
    <defs><linearGradient id="wash" x2="0" y2="1"><stop stop-color="#ff5426" stop-opacity=".26"/><stop offset="1" stop-color="#ff5426" stop-opacity=".015"/></linearGradient></defs>
    ${ticks}${steps}<path d="M${left} ${top}V${bottom}H${right}" fill="none" stroke="#263042" stroke-width="1.25"/>
    <polygon points="${path} ${right},${bottom}" fill="url(#wash)"/>
    <polyline points="${path}" stroke="#ff4c15" stroke-width="${Math.max(2,fs*.18)}" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
    <path id="feeLine" d="M${left} ${y(bp)}H${right}" stroke="#485d7b" stroke-width="${fs*.145}" stroke-dasharray="7 5"/>
    <g fill="#fa4c15"><circle cx="${right}" cy="${y(5)}" r="${fs*.9}" opacity=".2"/>
    <circle cx="${right}" cy="${y(5)}" r="${fs*.41}" stroke="white" stroke-width="2"/>
    <rect x="${tagX}" y="${tagY}" width="${fs*3.98}" height="${fs*1.67}" rx="6"/>
    <path d="M${right-fs*.36} ${tagY+fs*1.6}h${fs*.72}l-${fs*.36} ${fs*.44}Z"/>
    <text x="${tagX+fs*1.99}" y="${tagY+fs*1.21}" font-weight="700" fill="white" text-anchor="middle">+5.00</text></g>
    <g id="cursor" visibility="hidden"><path stroke="#111929" stroke-dasharray="3 3"/><circle fill="#111929" r="5" stroke="white" stroke-width="2"/></g></svg><span id="readout" hidden></span>`;
  function show(i, visible=true) {
    i=Math.max(0,Math.min(240,i));
    const value=QT.sample.pathFen[i];
    const caption=t('位置 ','Step ')+(i/4)+' · '+money(value)+t(' 元',' CNY');
    el.setAttribute('aria-valuenow',i/4);
    el.setAttribute('aria-valuetext',caption);
    $('#cursor').setAttribute('visibility',visible?'visible':'hidden');
    $('#cursor path').setAttribute('d',`M${x(i)} ${top}V${bottom}`);
    $('#cursor circle').setAttribute('cx',x(i));
    $('#cursor circle').setAttribute('cy',y(value/100));
    const box=$('#readout');
    box.hidden=!visible;
    box.textContent=caption;
    box.style.left=Math.max(0,Math.min(w-box.offsetWidth,x(i)-box.offsetWidth/2))+'px';
    box.style.top=(y(value/100)>h*.45? y(value/100)-50:y(value/100)+14)+'px';
  }
  const index=()=>Number(el.getAttribute('aria-valuenow')??60)*4;
  const move=e=>show(Math.round(240*(e.clientX-el.getBoundingClientRect().left-left)/(right-left)));
  el.onpointermove=el.onpointerdown=move;
  el.onpointerleave=el.onblur=()=>show(index(),false);
  el.onfocus=()=>show(index());
  el.onkeydown=e=>{
    const i=index();
    const dest={ArrowLeft:i-1,ArrowDown:i-1,ArrowRight:i+1,ArrowUp:i+1,PageDown:i-40,PageUp:i+40,Home:0,End:240,Escape:i};
    if(Object.hasOwn(dest,e.key)){ e.preventDefault();show(dest[e.key],e.key!=='Escape'); }
  };
  show(index(),document.activeElement===el);
}

function drawBars(bp,t) {
  $('#bars').innerHTML = Array.from({length:11},(_,n)=>{
    const value=QT.gap(n)/100;
    return `<button data-bp="${n}" aria-pressed="${n===bp}" aria-label="${n} bp, ${money(value*100)} ${t('元','CNY')}">
      <span style="top:${50-Math.max(0,value)*8}%;height:${Math.max(.8,Math.abs(value)*8)}%"></span>
      <b style="${value>=0?'bottom':'top'}:${51+Math.abs(value)*8}%">${value>0?'+':''}${value}</b>
      <small>${n}</small></button>`;
  }).join('');
}
