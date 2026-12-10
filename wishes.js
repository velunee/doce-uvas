const grapeNodes = Array.from(berries.children);
const fullTurn = 2 * Math.PI;
const fruitPoints = [
  { count: 5, radius: 36, height: -55, offset: 0 },
  { count: 4, radius: 31, height: -23, offset: .66 },
  { count: 2, radius: 17, height: 10, offset: 1 },
  { count: 1, radius: 0, height: 43, offset: 0 }
].flatMap(({count, radius, height, offset}) =>
  Array.from({length: count}, (_, i) => ({
    radius, height, azimuth: offset + i * fullTurn / count
  }))
);

let angle = .35;
function drawFruit() {
  const projected = fruitPoints.map(({radius, height, azimuth}, i) => {
    const bearing = azimuth + angle;
    const depth = radius * Math.sin(bearing);
    const scale = 250 / (250 - depth);
    const x = radius * Math.cos(bearing) * scale;
    const y = (height + depth * .20) * scale;
    grapeNodes[i].setAttribute('transform', `translate(${x} ${y}) scale(${scale})`);
    grapeNodes[i].style.setProperty('--grape-light', (.91 + depth / 380).toFixed(3));
    return {node: grapeNodes[i], depth, height};
  });
  const order = projected.sort((a, b) => (a.depth - b.depth) || (a.height - b.height));
  if (order.some(({node}, i) => berries.children[i] !== node)) {
    berries.append(...order.map(({node}) => node));
  }
}
drawFruit();

let pointer = null, lastX = 0, pendingFrame = 0;
function rotateFruit(delta) {
  angle = (angle + delta) % fullTurn;
  if (pendingFrame) return;
  pendingFrame = requestAnimationFrame(() => {
    pendingFrame = 0;
    drawFruit();
  });
}
berries.onpointerdown = event => {
  if (pointer !== null || event.button !== 0) return;
  pointer = event.pointerId;
  lastX = event.clientX;
  berries.setPointerCapture(pointer);
};
berries.onpointermove = event => {
  if (event.pointerId !== pointer) return;
  rotateFruit((event.clientX - lastX) * fullTurn / Math.max(120, dial.getBoundingClientRect().width * .75));
  lastX = event.clientX;
};
berries.onlostpointercapture = () => { pointer = null; };
berries.onkeydown = event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  rotateFruit(event.key === 'ArrowRight' ? .26 : -.26);
};
const service='https://doce-uvas-oni27.woodsymole28.chatgpt.site';
const api=service+'/api/wishes';
const validKey=/^[0-9a-f-]{36}$/;
let secret=location.hash.slice(1);
try{if(!validKey.test(secret))secret=localStorage.getItem('wishKey')||''}catch{}
if(!validKey.test(secret))secret=crypto.randomUUID();
let saved='',others=[],cursor=0;
function drift(){const lines=[saved,...others].filter(Boolean);wishLine.textContent=lines.length?lines[cursor++%lines.length]:''}
async function requestWish(method,body){
  const response=await fetch(api,{method,headers:{Authorization:'Bearer '+secret},body});
  if(!response.ok)throw Error();return response.json();
}
async function restore(){
  try{const data=await requestWish('GET');saved=data.text||'';wishText.value=saved;sharedWish.checked=!!data.public;copyWish.hidden=!saved;others=data.sky.filter(s=>s!==saved);drift()}catch{wishStatus.textContent='云端暂时无法连接。'}
}
const ready=restore();
wishOpen.onclick=async()=>{wishDialog.showModal();await ready};
wishClose.onclick=()=>wishDialog.close();
wishForm.onsubmit=async e=>{
  e.preventDefault();await ready;const text=wishText.value.trim();if(!text)return;
  const button=wishForm.querySelector('button');button.disabled=true;
  try{await requestWish('POST',JSON.stringify({text,public:sharedWish.checked}));saved=text;
    try{localStorage.setItem('wishKey',secret)}catch{}
    history.replaceState(null,'','#'+secret);copyWish.hidden=false;wishStatus.textContent='已保存到云端。';cursor=0;drift()
  }catch{wishStatus.textContent='暂未保存，请稍后重试。'}finally{button.disabled=false}
};
copyWish.onclick=async()=>{const url=new URL(location.href);url.hash=secret;try{await navigator.clipboard.writeText(url.href);wishStatus.textContent='专属链接已复制。'}catch{wishStatus.textContent=url.href}};
setInterval(drift, 24000);
