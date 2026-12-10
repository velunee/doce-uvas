const $=x=>document.getElementById(x),titleEl=$('title'),ctx=sky.getContext('2d')
function paint(){
let w=innerWidth,h=innerHeight;sky.width=w*2;sky.height=h*2;ctx.scale(2,2)
for(let i=0;i<w*h/660;i++){let x=Math.random()*w,y=Math.random()*h,r=Math.random();ctx.fillStyle='rgba(255,235,190,'+r*.75+')';ctx.fillRect(x,y,r*1.6,r*1.6);if(i%31==0){ctx.font=(9+r*14)+'px serif';ctx.fillText('✦',x,y)}}
ctx.strokeStyle='#ceaa5e16';ctx.lineWidth=1
for(let i=-6;i<=6;i++){ctx.beginPath();ctx.moveTo(w*.5+i*w*.04,0);ctx.lineTo(w*.5+i*w*.17,h*.8);ctx.stroke()}
}
paint();onresize=paint
let art=''
for(let r of [143,148,187,193,211])art+='<circle r="'+r+'" stroke-width=".7" opacity=".7"/>'
for(let i=0;i<120;i++)art+='<path transform="rotate('+i*3+')" d="M0 193V'+(i%10?i%5?197:202:209)+'" opacity=".7"/>'
'XII I II III IV V VI VII VIII IX X XI'.split(' ').forEach((n,i)=>{let a=i*Math.PI/6;art+='<g transform="rotate('+i*30+')"><path d="M0 -201L4 -211L0 -221L-4 -211Z" fill="#ffdfa0"/><path d="M-37 -138Q0 -110 37 -138" opacity=".45"/></g><text stroke="none" fill="#f8d89c" font-size="19" text-anchor="middle" x="'+167*Math.sin(a)+'" y="'+(6-167*Math.cos(a))+'">'+n+'</text>'})
rings.innerHTML=art
// Reuse one small, deterministic grain tile on all twelve grapes.
const grain = $('fruitGrain');
for (let i = 0; i < 87; i++) {
  const x = ((i * 137.51) % 17).toFixed(2);
  const y = ((i * i * 13.71) % 19).toFixed(2);
  const fill = i % 3 ? '#f4f3b7' : '#34431e';
  grain.insertAdjacentHTML('beforeend', `<circle cx="${x}" cy="${y}" r="${i % 3 ? .21 : .34}" fill="${fill}"/>`);
}
berries.innerHTML = '<g><ellipse class="fruit-skin" rx="25" ry="27" fill="url(#fruit)" stroke="#2a351b" stroke-width="1"/><ellipse class="fruit-grain" rx="24.5" ry="26.5" fill="url(#fruitGrain)" opacity=".46"/></g>'.repeat(12);
const cityNames = {'Asia/Shanghai':'中国 · 北京时间','Europe/Madrid':'马德里 · 西班牙','Asia/Tokyo':'东京 · 日本','Europe/London':'伦敦 · 英国','America/New_York':'纽约 · 美国','UTC':'协调世界时 · UTC'}
const zones = new Set([...Object.keys(cityNames), ...(Intl.supportedValuesOf?.('timeZone') || [])])
// Show one Beijing-time entry across current and legacy browser timezone lists.
const mergedZones = new Set([
  'Asia/Hong_Kong', 'Asia/Taipei', 'Asia/Macau', 'Asia/Macao', 'Asia/Urumqi',
  'Asia/Chongqing', 'Asia/Chungking', 'Asia/Harbin', 'Asia/Kashgar',
  'Hongkong', 'ROC', 'PRC', 'Asia/Beijing'
]);
for (const name of zones) {
  if (!mergedZones.has(name)) zone.add(new Option(cityNames[name] || name.replaceAll('_',' '), name));
}
let target,year,armed=false,start=0,step=-1,done=false,ac,mode=0,lock
function reset(){
let fmt=new Intl.DateTimeFormat('en-CA',{timeZone:zone.value,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'})
function parts(t){return Object.fromEntries(fmt.formatToParts(t).map(p=>[p.type,+p.value]))}
year=parts(Date.now()).year+1
let goal=Date.UTC(year,0,1);target=goal
for(let i=0;i<3;i++){let p=parts(target);target+=goal-Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)}
tick()}
zone.onchange=()=>{arm.disabled=false;reset()}
function modal(h,c,blessing=false){box.classList.toggle('blessing',blessing);head.textContent=h;content.innerHTML=c;box.showModal()}
guide.onclick = () => modal('十二愿 · 仪式指南', [
  'Ⅰ　洗好十二颗小粒无籽青葡萄。青提也可以，每颗对应新一年的一个月。',
  'Ⅱ　提前想好愿望。可以为每个月许一个，也可以把同一个心愿许十二遍。',
  'Ⅲ　选好时区与钟声，提前开启仪式。当地 1 月 1 日零点响起第一声。',
  'Ⅳ　从第一声正式报时开始，每响一声，吃一颗葡萄，默念心愿。每三秒一声，共十二声、十二颗。',
  'Ⅴ　想为爱情许愿，也可以在零点坐到桌子下，随钟声吃葡萄。这是墨西哥等地流行的可选跨年玩法。'
].map(line => '<p>'+line+'</p>').join(''))
let names=['广场钟声','水晶铃声','柔和提示音']
function unlock(){ac??=new AudioContext();ac.resume();let b=ac.createBufferSource();b.buffer=ac.createBuffer(1,1,ac.sampleRate);b.connect(ac.destination);b.start()}
// A struck tower bell has a short metallic attack and overlapping, slower modes.
function towerBell(time) {
  const partials = [
    [172, .14, 2.85], [344, .19, 2.35], [349, .055, 1.9],
    [411, .09, 1.7], [520, .055, 1.15], [691, .12, 1.2],
    [951, .055, .68], [1438, .032, .28], [2160, .026, .12]
  ];
  for (const [frequency, volume, duration] of partials) {
    const tone = ac.createOscillator();
    const envelope = ac.createGain();
    tone.frequency.value = frequency;
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(volume, time + .006);
    envelope.gain.exponentialRampToValueAtTime(.00005, time + duration);
    tone.connect(envelope).connect(ac.destination);
    tone.start(time);
    tone.stop(time + duration);
  }
}
function ding(m){if(m===0){towerBell(ac.currentTime);return}let t=ac.currentTime,d=[3.8,2,.65][m];[1,2.72,4.16].slice(0,3-m).forEach((f,i)=>{let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=[235,880,520][m]*f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.23/(1+i*3),t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)})}
function choose(i){mode=i;sound.textContent=names[i]+' ﹀'}
sound.onclick=()=>modal('选择钟声',names.map((n,i)=>'<div class=choice><label><input type=radio name=m '+(mode==i?'checked':'')+' onchange="choose('+i+')"> '+n+'</label><button onclick="unlock();ding('+i+')">▷ 试听</button></div>').join('')+'<p>三款均为模拟音效。广场钟声模拟太阳门广场零点的低沉单击。<a href="https://www.rtve.es/play/videos/programa/asi-han-sonado-12-campanadas-puerta-del-sol/4918919/" target="_blank" rel="noopener">听 RTVE 现场版 ↗</a></p>')
arm.onclick=async()=>{if(!zone.value)return;unlock();armed=!armed;zone.disabled=armed;arm.textContent=armed?'取消零点仪式':'开启零点仪式';if(armed){ding(mode);try{lock=await navigator.wakeLock.request('screen')}catch{}}else lock?.release();tick()}
function begin(t){box.close();start=t;step=-1;controls.hidden=true;arm.hidden=true;zone.disabled=guide.disabled=true;demo.textContent='退出仪式';hint.textContent='一声钟响，一颗葡萄，一个心愿。'}
demo.onclick=()=>{if(start||done){location.reload();return}unlock();begin(Date.now());tick()}
function tick(){
let now=Date.now(),left=Math.ceil((target-now)/1000)
if(!start && !zone.value){label.textContent='选择时区后显示当地跨年倒计时';clock.textContent='';return}
if(!start&&now>=target){if(armed)begin(target);else return reset()}
if(!start){label.textContent=(armed?'已开启 · ':'')+'距离 '+year+' 年零点';clock.textContent=[Math.floor(left/86400),Math.floor(left/3600)%24,Math.floor(left/60)%60,left%60].map((n,i)=>String(n).padStart(2,'0')+(i==0?' 天  ':i==3?'':' : ')).join('');return}
let k=Math.min(12,Math.floor((now-start)/3000));if(k===step)return;step=k
$('hand').style.transform = `rotate(${Math.min(k+1,12)*30}deg)`
if(k===12){done=true;lock?.release();titleEl.textContent='新年快乐';sub.textContent='愿你所爱的人，听见你心里的回声。';label.textContent='✦　十二愿已许下　✦';clock.textContent=year || 'Feliz Año Nuevo';hint.textContent='愿你有勇气奔向远方，也有自由随时改变方向。';demo.textContent='回到星空';modal('愿星光为你引路','<p>新的一年，愿你在想出发的清晨，恰好有一张去远方的车票。</p><p>愿你喜欢的人也向你走来。愿你偶尔走慢一点，依然相信自己值得被爱。</p><p>✦　Feliz Año Nuevo　✦</p>'+regionalBlessing(zone.value),true);return}
ac.resume();ding(mode);grapeNodes[k].classList.add('lit');dial.classList.remove('flash');void dial.getBoundingClientRect();dial.classList.add('flash');titleEl.textContent='第 '+(k+1)+' 颗葡萄';sub.textContent='为'+(k+1)+'月许愿 · '+['启程','相遇','新生','勇气','热爱','自由','远行','欢喜','收获','从容','感恩','团圆'][k];label.textContent='默念你的愿望';clock.textContent=(k+1)+' / 12'}
tick();setInterval(tick,100)
