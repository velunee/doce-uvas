const grapeNodes = Array.from(berries.children);
const fruitPoints = [];
for (const [level,count] of [5,4,2,1].entries()) {
  for(let i=0;i<count;i++){
    const a=i*Math.PI*2/count + level*.75;
    const radius=[62,50,24,0][level];
    fruitPoints.push([Math.cos(a)*radius,-65+level*44,Math.sin(a)*radius]);
  }
}
let angle=.35;
function drawFruit(){
  const projected=fruitPoints.map(([x,y,z],i)=>{
    const depth=x*Math.sin(angle)+z*Math.cos(angle);
    const scale=365/(365-depth);
    grapeNodes[i].setAttribute('transform','translate('+((x*Math.cos(angle)-z*Math.sin(angle))*scale)+' '+(y*scale)+') scale('+scale+')');
    return {node:grapeNodes[i],depth};
  });
  projected.sort((a,b)=>a.depth-b.depth).forEach(({node})=>berries.append(node));
}
drawFruit();
let pointer=null,lastX=0;
dial.onpointerdown=e=>{if(pointer!==null)return;pointer=e.pointerId;lastX=e.clientX;dial.setPointerCapture(pointer)};
dial.onpointermove=e=>{if(e.pointerId!==pointer)return;angle+=(e.clientX-lastX)*.014;lastX=e.clientX;drawFruit()};
dial.onlostpointercapture=()=>{pointer=null};
const service='https://doce-uvas-oni27.woodsymole28.chatgpt.site';
const api=service+'/api/wishes';
const validKey=/^[0-9a-f-]{36}$/;
let secret=location.hash.slice(1);
try{if(!validKey.test(secret))secret=localStorage.getItem('wishKey')||''}catch{}
if(!validKey.test(secret))secret=crypto.randomUUID();
let saved='',others=[],cursor=0;
function drift(){const lines=[saved,...others].filter(Boolean);wishSky.textContent=lines.length?lines[cursor++%lines.length]:''}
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
setInterval(drift,14000);
