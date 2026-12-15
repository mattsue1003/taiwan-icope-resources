function dial(o){var m=/#\s*(\d{1,6})/.exec(o.p||'');return o.d+(m?','+m[1]:'')}
(function(){
var DIMS=['認知','行動','營養','視力','聽力','憂鬱','用藥','社會照護'];
var MEDK={'衛生所':1,'醫療院所':1,'用藥諮詢':1,'失智共照':1,'ICOPE評估':1};
var C=window.COUNTIES||[],KINDS=window.KINDS||[];
var CM={};C.forEach(function(c){CM[c.n]=c});
var ALLC=['基隆市','臺北市','新北市','桃園市','新竹市','新竹縣','苗栗縣','臺中市','彰化縣','南投縣','雲林縣','嘉義市','嘉義縣','臺南市','高雄市','屏東縣','宜蘭縣','花蓮縣','臺東縣','澎湖縣','金門縣','連江縣'];
var $=function(s){return document.querySelector(s)},esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var P=new URLSearchParams(location.search);
var DATA=[],TOWNS=[],CUR=[],st;
function blank(){return{q:'',town:'',dims:{},kinds:{},med:null,gov:false,fav:false,limit:24}}
st=blank();st.county='';
var LS={cur:'',lists:[]},FAV={};
try{var _l=JSON.parse(localStorage.getItem('tw-icope-lists')||'null');if(_l&&_l.lists)LS=_l}catch(e){}
try{FAV=JSON.parse(localStorage.getItem('tw-icope-fav')||'{}')||{}}catch(e){}
if(LS.v!==2){var _a=LS.lists.filter(function(l){return l.id==='a'&&l.name==='我的最愛'})[0];if(_a){FAV=_a.rows;LS.lists=LS.lists.filter(function(l){return l!==_a})}LS.v=2;if(!LS.lists.some(function(l){return l.id===LS.cur}))LS.cur=LS.lists.length?LS.lists[0].id:'';try{localStorage.setItem('tw-icope-fav',JSON.stringify(FAV));localStorage.setItem('tw-icope-lists',JSON.stringify(LS))}catch(e){}}
function curList(){for(var i=0;i<LS.lists.length;i++)if(LS.lists[i].id===LS.cur)return LS.lists[i];if(LS.lists.length){LS.cur=LS.lists[0].id;return LS.lists[0]}return null}
function REF(){var l=curList();return l?l.rows:{}}
function refRows(){var r=REF();return Object.keys(r).map(function(k){return r[k]})}
function hash(t){var h=2166136261;for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return ('000000'+(h>>>0).toString(36)).slice(-7)}
function rid(o){return CM[o.c].file.replace(/\D/g,'')+hash(o.n+'|'+o.d)}
function shareURL(rows){return location.origin+location.pathname+'?s='+rows.map(rid).join('.')+'&openExternalBrowser=1'}
var INLINE=/\bLine\//i.test(navigator.userAgent);
function fid(o){return o.c+'|'+o.n+'|'+o.d}
function saveFav(){try{localStorage.setItem('tw-icope-fav',JSON.stringify(FAV));localStorage.setItem('tw-icope-lists',JSON.stringify(LS))}catch(e){}whoRender()}
function favRows(){return Object.keys(FAV).map(function(k){return FAV[k]})}
function wide(o){return /全縣|全市|全區|各鄉|各區|不分/.test(o.t)||o.t===o.c}
function inTown(o,t){if(!t)return true;if(o.t===t)return true;if(wide(o))return true;return o.t.indexOf(t)>-1||(o.t.length>6&&o.t.indexOf(t.slice(0,2))>-1)}
function match(o,skip){
  if(skip!=='town'&&!inTown(o,st.town))return false;
  if(skip!=='dim'){var ds=Object.keys(st.dims);if(ds.length&&!o.a&&!ds.some(function(d){return o.f.indexOf(d)>-1}))return false}
  var ks=Object.keys(st.kinds);if(ks.length&&!ks.some(function(k){return o.k.indexOf(k)>-1}))return false;
  if(st.med!==null&&o.m!==st.med)return false;
  if(st.gov&&!o.g)return false;
  if(st.q){var hay=(o.n+o.c+o.t+o.p+o.s+o.ad+o.k.join('')+o.f.join('')+(o.g?'公部門':'')+(o.m?'醫療':'非醫療')).toLowerCase();if(!st.q.toLowerCase().split(/\s+/).every(function(w){return hay.indexOf(w)>-1}))return false}
  return true}
function chip(lab,n,on,cls){return '<button class="chip '+(cls||'')+'" aria-pressed="'+(on?'true':'false')+'" data-v="'+esc(lab)+'">'+esc(lab)+(n!=null?'<small>'+n+'</small>':'')+'</button>'}
function pool(){return st.fav==='fav'?favRows():st.fav==='ref'?refRows():DATA}
function bars(el,list,attr,cur){var mx=1;list.forEach(function(r){mx=Math.max(mx,r[1]+r[2])});
  el.innerHTML=list.map(function(r){var on=attr==='d'?!!st.dims[r[0]]:cur===r[0];return '<button class="brow" data-'+attr+'="'+esc(r[0])+'" aria-pressed="'+on+'" title="'+esc(r[0])+'：醫療 '+r[1]+'、非醫療 '+r[2]+'"><span class="t">'+esc(r[0])+'</span><span class="trk"><i class="a" style="width:'+(r[1]/mx*100)+'%"></i><i class="b" style="width:'+(r[2]/mx*100)+'%"></i></span><span class="v">'+(r[1]+r[2])+'</span></button>'}).join('')}
function srcOf(o){var c=CM[o.c];return c&&c.src[o.src]?c.src[o.src]:null}
function card(o,i){var f=!!FAV[fid(o)],r=!!REF()[fid(o)],s=srcOf(o),multi=o.t.length>8;
  return '<article class="card'+(o.m?' med':'')+'"><button class="star" data-f="'+i+'" aria-pressed="'+f+'" aria-label="'+(f?'移出':'加入')+'我的最愛：'+esc(o.n)+'">'+(f?'★':'☆')+'</button><div class="meta">'+(o.g?'<span class="tag g">公部門</span>':'')+'<span class="tag town">'+esc((st.county==='ALL'||st.fav?o.c+' ':'')+(multi?'跨區':o.t))+'</span>'+o.k.map(function(k){return '<span class="tag k">'+esc(k)+'</span>'}).join('')+(o.a?'<span class="tag">各項都可先問</span>':o.f.map(function(x){return '<span class="tag">'+x+'</span>'}).join(''))+'</div><h3>'+esc(o.n)+'</h3>'+(o.s?'<p class="svc">'+esc(o.s)+'</p>':'')+(o.ad?'<p class="addr">'+esc(o.ad)+'　<a href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(o.ad)+'" target="_blank" rel="noopener">地圖</a></p>':'')+((o.h||multi)?'<p class="hrs">'+esc(o.h)+(multi?'　服務範圍：'+esc(o.t):'')+'</p>':'')+(o.u?'<p class="unv">這一筆是從圖片判讀的，還沒有複核，請先去電確認。</p>':'')+(s?'<p class="srcl">來源：'+esc(s.title)+(s.date?'（'+esc(s.date)+'）':'')+'</p>':'')+'<div class="callrow"><a class="call" href="tel:'+esc(dial(o))+'">'+esc(o.p)+(o.pn?'<small>'+esc(o.pn)+'</small>':'')+'</a><button class="refb" data-r="'+i+'" aria-pressed="'+r+'" title="'+(r?'從「'+esc(curList().name)+'」的轉介移除':'加入'+(curList()?'「'+esc(curList().name)+'」':'')+'的轉介')+'">'+(r?'✓ 已轉介':'＋ 轉介')+'</button><button class="qrb" data-i="'+i+'" aria-label="顯示 '+esc(o.n)+' 的存通訊錄 QR code">QR</button></div></article>'}
var SHOWN=[];
function render(){
  var src=pool(),rows=src.filter(function(o){return match(o)}),all=st.county==='ALL';
  $('#count').textContent=rows.length;
  var c=[all?'全台灣':st.county];if(st.town)c.push(st.town);Object.keys(st.dims).forEach(function(d){c.push(d)});if(st.fav==='fav')c.push('我的最愛');if(st.fav==='ref')c.push('「'+(curList()?curList().name:'')+'」的轉介');if(st.gov)c.push('公部門');if(st.med===1)c.push('醫療');if(st.med===0)c.push('非醫療');Object.keys(st.kinds).forEach(function(k){c.push(k)});if(st.q)c.push('「'+st.q+'」');
  $('#cond').textContent=c.join('、');
  $('#towns').hidden=all||st.fav||!TOWNS.length;
  $('#towns').innerHTML='<span class="lab">鄉鎮市區</span>'+chip('全部',null,!st.town)+TOWNS.map(function(t){return chip(t,null,st.town===t)}).join('');
  $('#dims').innerHTML='<span class="lab">哪一項異常</span>'+DIMS.map(function(d){return chip(d,src.filter(function(o){return match(o,'dim')&&(o.a||o.f.indexOf(d)>-1)}).length,st.dims[d])}).join('');
  var have={};src.forEach(function(o){o.k.forEach(function(k){have[k]=1})});
  $('#kinds').innerHTML='<span class="lab">類別</span>'+'<button class="chip fav" aria-pressed="'+(st.fav==='fav')+'" data-v="我的最愛">★ 我的最愛<small>'+Object.keys(FAV).length+'</small></button>'+(curList()?'<button class="chip ref" aria-pressed="'+(st.fav==='ref')+'" data-v="轉介">轉介：'+esc(curList().name)+'<small>'+Object.keys(REF()).length+'</small></button>':'')+chip('公部門',null,st.gov,'gov')+chip('醫療',null,st.med===1,'med')+chip('非醫療',null,st.med===0,'non')+KINDS.filter(function(k){return have[k]}).map(function(k){return chip(k,null,st.kinds[k],MEDK[k]?'med':'non')}).join('');
  // charts
  var base=src.filter(function(o){return match(o,'town')}),keyf=all||st.fav?function(o){return o.c}:function(o){return o.t},names=all||st.fav?ALLC:TOWNS,cnt={};
  base.forEach(function(o){var k=keyf(o);(cnt[k]=cnt[k]||[0,0])[o.m?0:1]++});
  $('#cTownT').textContent=all||st.fav?'各縣市有幾個單位':'各鄉鎮市區有幾個單位';
  bars($('#cTown'),names.filter(function(n){return cnt[n]}).map(function(n){return[n,cnt[n][0],cnt[n][1]]}),'t',all?'':st.town);
  var b2=src.filter(function(o){return match(o,'dim')});
  bars($('#cDim'),DIMS.map(function(d){var a=0,b=0;b2.forEach(function(o){if(o.a||o.f.indexOf(d)>-1){o.m?a++:b++}});return[d,a,b]}),'d');
  // list：公部門與綜合窗口排前面
  var rk=function(o){return (o.a?4:0)+(o.g?2:0)-(!o.a&&o.f.length>=6?1:0)};rows=rows.slice().sort(function(x,y){return rk(y)-rk(x)});
  SHOWN=rows.slice(0,st.limit);
  $('#list').innerHTML=SHOWN.length?SHOWN.map(card).join(''):'<div class="empty">'+(st.fav==='fav'&&!Object.keys(FAV).length?'還沒有我的最愛。按單位右上角的星號就會加進來，存在這支手機或這台電腦的瀏覽器裡。':st.fav==='ref'&&!Object.keys(REF()).length?'「'+esc(curList()?curList().name:'')+'」還沒有轉介單位。按單位的「＋ 轉介」就會加進來。':'找不到符合的單位。試試少一個條件，或按「清除篩選」。')+'</div>';
  $('#more').parentNode.style.display=rows.length>st.limit?'flex':'none';$('#more').textContent='顯示更多（還有 '+(rows.length-st.limit)+' 個）';
  CUR=rows;mapSync()}

// ===== 台灣地圖 =====
var M=window.TWMAP,svgEl=$('#twmap'),NS='http://www.w3.org/2000/svg',FULL=M?[0,0,M.w,M.h]:[0,0,1,1],VB=FULL.slice(),raf=0,gT,gTL,MAPC={};
var LOFF={'基隆市':[46,-16],'新竹市':[-40,-4],'嘉義市':[-46,8],'新北市':[62,74],'臺北市':[-6,4],'嘉義縣':[40,26],'新竹縣':[20,10],'桃園市':[-8,-6]};
function nz(s){return String(s).replace(/臺/g,'台')}
function mk(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);return e}
function fit(){var w=svgEl.clientWidth||600,h=svgEl.clientHeight||600;svgEl.style.setProperty('--u',Math.max(VB[2]/w,VB[3]/h).toFixed(4))}
function setVB(v){VB=v;svgEl.setAttribute('viewBox',v.map(function(x){return x.toFixed(1)}).join(' '));fit()}
function zoomTo(v,ms){cancelAnimationFrame(raf);var f=VB.slice(),t0=null,red=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;if(red||!ms){setVB(v);return}
  (function step(t){if(t0===null)t0=t;var k=Math.min(1,(t-t0)/ms),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;setVB(f.map(function(x,i){return x+(v[i]-x)*e}));if(k<1)raf=requestAnimationFrame(step)})(performance.now());raf=requestAnimationFrame(function s2(t){})}
function pad(b,r){var w=b[2]-b[0],h=b[3]-b[1],p=Math.max(w,h)*r+8;return[b[0]-p,b[1]-p-14,w+2*p,h+2*p+14]}
function tip(e,html){var t=$('#mapTip'),r=svgEl.parentNode.getBoundingClientRect();t.innerHTML=html;t.hidden=false;t.style.left=(e.clientX-r.left)+'px';t.style.top=(e.clientY-r.top)+'px'}
function buildMap(){if(!M)return;
  M.insets.forEach(function(i){svgEl.appendChild(mk('rect',{class:'ins','data-c':i.n,x:i.b[0],y:i.b[1],width:i.b[2]-i.b[0],height:i.b[3]-i.b[1],rx:10,tabindex:0,role:'button','aria-label':i.n}))});
  var gC=mk('g',{});svgEl.appendChild(gC);gT=mk('g',{});svgEl.appendChild(gT);var gL=mk('g',{});svgEl.appendChild(gL);gTL=mk('g',{});svgEl.appendChild(gTL);
  M.counties.forEach(function(c){MAPC[c.n]=c;var has=!!CM[c.n],isl=M.insets.some(function(i){return i.n===c.n}),p=mk('path',{class:'cty'+(isl?' isl':''),d:c.d,'data-c':c.n,tabindex:has?0:-1,role:'button','aria-label':c.n+(has?'，'+CM[c.n].c+' 個單位':'')});gC.appendChild(p);
    var ins=M.insets.filter(function(i){return i.n===c.n})[0],o=LOFF[c.n]||[0,0],t=mk('text',{class:'cl',x:ins?(ins.b[0]+ins.b[2])/2:c.c[0]+o[0],y:ins?ins.b[1]+18:c.c[1]+o[1]});t.textContent=c.n;gL.appendChild(t)});
  svgEl.addEventListener('click',function(e){var p=e.target.closest('path,rect');if(!p)return;if(p.dataset.c){if(CM[p.dataset.c])show(p.dataset.c)}else if(p.dataset.t!=null)pickTown(p.dataset.t)});
  svgEl.addEventListener('keydown',function(e){if(e.key!=='Enter'&&e.key!==' ')return;var p=e.target.closest('path,rect');if(!p)return;e.preventDefault();p.dispatchEvent(new MouseEvent('click',{bubbles:true}))});
  svgEl.addEventListener('pointermove',function(e){var p=e.target.closest('path,rect');if(!p||e.pointerType==='touch'){$('#mapTip').hidden=true;return}
    if(p.dataset.c){var c=CM[p.dataset.c];tip(e,esc(p.dataset.c)+(c?'<small>'+c.c.toLocaleString()+' 個單位</small>':''))}else tip(e,esc(p.dataset.t)+'<small>'+p.dataset.n+' 個單位</small>')});
  svgEl.addEventListener('pointerleave',function(){$('#mapTip').hidden=true});
  window.addEventListener('resize',fit);fit()}
function townKey(t){for(var i=0;i<TOWNS.length;i++)if(nz(TOWNS[i])===nz(t))return TOWNS[i];return t}
function pickTown(t){var k=townKey(t);st.town=st.town===k?'':k;st.fav=false;re();var a=$('#app');if(st.town&&a.getBoundingClientRect().top>innerHeight*0.75)a.scrollIntoView({behavior:'smooth',block:'start'})}
function mapHome(){if(!M)return;svgEl.classList.remove('zoom');gT.innerHTML='';gTL.innerHTML='';[].forEach.call(svgEl.querySelectorAll('.cty.sel'),function(p){p.classList.remove('sel')});
  $('#mapBack').hidden=true;$('#mapTitle').textContent='點地圖選縣市';$('#mapSub').textContent='';zoomTo(FULL,700)}
function mapCounty(name){if(!M||!MAPC[name])return;svgEl.classList.add('zoom');gT.innerHTML='';gTL.innerHTML='';
  [].forEach.call(svgEl.querySelectorAll('.cty'),function(p){p.classList.toggle('sel',p.dataset.c===name)});
  $('#mapBack').hidden=false;$('#mapTitle').textContent=name;$('#mapSub').textContent='點鄉鎮市區可以篩選';
  setTimeout(function(){fit();zoomTo(cview(name),900)},30)}
function cview(name){var i=M.insets.filter(function(x){return x.n===name})[0];return pad(MAPC[name].b,i?.16:.07)}
function mapTowns(name){if(!M||!M.towns[name]||st.county!==name)return;var cnt={};DATA.forEach(function(o){var k=nz(o.t);cnt[k]=(cnt[k]||0)+1});
  var mx=1;M.towns[name].forEach(function(t){mx=Math.max(mx,cnt[nz(t.n)]||0)});gT.innerHTML='';gTL.innerHTML='';
  var tv=cview(name),sc=1/Math.max(tv[2]/(svgEl.clientWidth||600),tv[3]/(svgEl.clientHeight||500)),placed=[];
  M.towns[name].forEach(function(t){var n=cnt[nz(t.n)]||0,k=n?0.18+0.82*Math.sqrt(n/mx):0;t._n=n;t._k=k;
    var p=mk('path',{class:'twn',d:t.d,'data-t':t.n,'data-n':n,tabindex:0,role:'button','aria-label':t.n+'，'+n+' 個單位'});
    p.style.fill=n?'rgb('+Math.round(232-(232-23)*k)+','+Math.round(240-(240-115)*k)+','+Math.round(252-(252-234)*k)+')':'#f1efe9';gT.appendChild(p)});
  // 標籤：面積大的先放，會互相蓋到的就不放（滑過去仍會顯示名稱）
  M.towns[name].slice().sort(function(x,y){return y.a-x.a}).forEach(function(t){var w=(t.n.length*13.5+8)/sc,h=20/sc,r=[t.c[0]-w/2,t.c[1]-h/2,t.c[0]+w/2,t.c[1]+h/2];
    if(t.a*sc*sc<350)return;if(placed.some(function(q){return r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1]}))return;placed.push(r);
    var x=mk('text',{class:'tl',x:t.c[0],y:t.c[1],'data-t':t.n});x.textContent=t.n;if(t._k>.62){x.style.fill='#fff';x.style.stroke='#0b3f8a'}gTL.appendChild(x)});
  requestAnimationFrame(function(){[].forEach.call(svgEl.querySelectorAll('.twn,.tl'),function(e){e.classList.add('in')});mapSync()})}
function mapSync(){if(!M||!gT)return;var k=st.town?nz(st.town):null;[].forEach.call(svgEl.querySelectorAll('.twn,.tl'),function(e){e.classList.toggle('on',k!==null&&nz(e.dataset.t)===k)});
  if(st.county&&st.county!=='ALL')$('#mapSub').textContent=st.town?'已選 '+st.town+'，再點一次取消':'點鄉鎮市區可以篩選'}
// 載入縣市資料
var LOADING={};
function load(name,cb){window.RESD=window.RESD||{};if(RESD[name])return cb();if(LOADING[name])return LOADING[name].push(cb);LOADING[name]=[cb];
  var s=document.createElement('script');s.src=CM[name].file;s.onload=s.onerror=function(){(RESD[name]||(RESD[name]=[])).forEach(function(o){o.c=name});LOADING[name].forEach(function(f){f()});delete LOADING[name]};document.head.appendChild(s)}
function show(name,keep){
  var k=st.county;st=keep?st:blank();st.county=name;
  document.body.dataset.mode=name==='ALL'?'all':'county';$('#app').hidden=false;$('#county').value=name;$('#q').value=st.q;
  if(name==='ALL')mapHome();else mapCounty(name);$('#home').scrollIntoView({behavior:'smooth',block:'start'});
  $('#list').innerHTML='<div class="loading">資料載入中</div>';
  var names=name==='ALL'?C.map(function(c){return c.n}):[name],left=names.length;
  names.forEach(function(n){load(n,function(){if(--left)return;if(st.county!==name)return;
    DATA=[];names.forEach(function(n){DATA=DATA.concat(RESD[n])});TOWNS=name==='ALL'?[]:CM[name].towns;
    var m=CM[name],note=$('#covNote');
    if(name!=='ALL'&&m.cov!=='icope-list'){note.hidden=false;note.textContent=m.cov==='mixed'?m.n+'：衛生局的 ICOPE 清冊之外，另外補了衛生所、長照中心等官方名單。':m.n+'：沒有找到衛生局公布的 ICOPE 專用轉介清冊，這裡是用衛生所、長照中心、失智據點等官方名單整理的，面向對應是整理者的判斷。'}else note.hidden=true;
    sources(name);render();if(name==='ALL'){$('#app').scrollIntoView({behavior:'smooth',block:'start'})}else mapTowns(name)})});
  try{history.replaceState(null,'',name?'?c='+encodeURIComponent(name):location.pathname)}catch(e){}}
function sources(name){var list=name&&name!=='ALL'?[CM[name]]:C;
  $('#srcTitle').textContent=(name&&name!=='ALL'?name+' ':'')+'資料來源與使用提醒';
  $('#srcList').innerHTML=list.map(function(c){return c.src.map(function(s){return '<li>'+(list.length>1?'<b>'+esc(c.n)+'</b>　':'')+esc(s.title)+(s.date?'（'+esc(s.date)+'）':'')+(/^https?:/.test(s.url||'')?'　<a href="'+esc(s.url)+'" target="_blank" rel="noopener">原始頁面</a>':'')+'</li>'}).join('')}).join('')}
function home(){st=blank();st.county='';document.body.dataset.mode='home';$('#app').hidden=true;mapHome();sources('');try{history.replaceState(null,'',location.pathname)}catch(e){}window.scrollTo(0,0)}
function init(){
  var tot=0;C.forEach(function(c){tot+=c.c});$('#total').textContent=tot.toLocaleString();
  $('#cgrid').innerHTML=ALLC.map(function(n){var c=CM[n];return c?'<button class="cbtn" data-c="'+n+'"><b>'+n+'</b><span class="num">'+c.c.toLocaleString()+' 個單位</span><span class="cov'+(c.cov==='fallback'?' fb':'')+'">'+(c.cov==='fallback'?'官方名單':'ICOPE 清冊')+'</span></button>':'<button class="cbtn" disabled><b>'+n+'</b><span class="num">整理中</span></button>'}).join('')+'<button class="cbtn all" data-c="ALL"><b>全台灣</b><span class="num">'+tot.toLocaleString()+' 個單位</span><span style="font-size:11.5px">跨縣市搜尋</span></button>';
  $('#county').innerHTML=C.map(function(c){return '<option value="'+c.n+'">'+c.n+'</option>'}).join('')+'<option value="ALL">全台灣</option>';
  buildMap();sources('');var c0=P.get('c');if(c0&&(CM[c0]||c0==='ALL'))show(c0)}
$('#cgrid').addEventListener('click',function(e){var b=e.target.closest('.cbtn');if(b&&b.dataset.c)show(b.dataset.c)});
$('#county').addEventListener('change',function(e){show(e.target.value)});
$('#back').addEventListener('click',home);$('#mapBack').addEventListener('click',home);
function re(){st.limit=24;render()}
$('#q').addEventListener('input',function(e){st.q=e.target.value.trim();re()});
$('#towns').addEventListener('click',function(e){var b=e.target.closest('.chip');if(!b)return;st.town=b.dataset.v==='全部'?'':b.dataset.v;re()});
$('#dims').addEventListener('click',function(e){var b=e.target.closest('.chip');if(!b)return;var v=b.dataset.v;st.dims[v]?delete st.dims[v]:st.dims[v]=1;re()});
$('#kinds').addEventListener('click',function(e){var b=e.target.closest('.chip');if(!b)return;var v=b.dataset.v;if(v==='我的最愛'||v==='轉介'){var m=v==='我的最愛'?'fav':'ref';st.fav=st.fav===m?false:m;if(st.fav)st.town=''}else if(v==='公部門'){st.gov=!st.gov}else if(v==='醫療'){st.med=st.med===1?null:1}else if(v==='非醫療'){st.med=st.med===0?null:0}else{st.kinds[v]?delete st.kinds[v]:st.kinds[v]=1}re()});
$('#cTown').addEventListener('click',function(e){var b=e.target.closest('.brow');if(!b)return;var v=b.dataset.t;if(st.county==='ALL'||st.fav){st.fav=false;show(v);return}st.town=st.town===v?'':v;re()});
$('#cDim').addEventListener('click',function(e){var b=e.target.closest('.brow');if(!b)return;var v=b.dataset.d;st.dims[v]?delete st.dims[v]:st.dims[v]=1;re()});
$('#more').addEventListener('click',function(){st.limit+=48;render()});
$('#reset').addEventListener('click',function(){var c=st.county;st=blank();st.county=c;$('#q').value='';render()});
$('#toggleCharts').addEventListener('click',function(e){var c=$('#charts');c.hidden=!c.hidden;e.target.textContent=c.hidden?'顯示圖表':'收起圖表'});
$('#list').addEventListener('click',function(e){var s=e.target.closest('.star');if(s){var o=SHOWN[+s.dataset.f],k=fid(o);FAV[k]?delete FAV[k]:FAV[k]=o;saveFav();render();return}var rb=e.target.closest('.refb');if(rb){var o2=SHOWN[+rb.dataset.r];if(!curList()){PEND=o2;whoAsk(false);return}var R=REF(),k2=fid(o2);R[k2]?delete R[k2]:R[k2]=o2;saveFav();render();return}var q=e.target.closest('.qrb');if(q){openQR(SHOWN[+q.dataset.i]);return}var c=e.target.closest('.card');if(c&&!e.target.closest('a'))c.classList.toggle('open')});
function label(){return st.fav==='fav'?'我的最愛':st.fav==='ref'?curList().name:st.county==='ALL'?'全台':st.county}
$('#csv').addEventListener('click',function(){var L=[['縣市','單位名稱','鄉鎮市區','電話','電話備註','地址','類別','類型','面向','服務內容','服務時間','資料來源']].concat(CUR.map(function(o){var s=srcOf(o);return[o.c,o.n,o.t,o.p,o.pn,o.ad,o.m?'醫療':'非醫療',o.k.join('、'),o.f.join('、'),o.s,o.h,s?s.title:'']}));
  var t='﻿'+L.map(function(r){return r.map(function(c){return '"'+String(c).replace(/"/g,'""')+'"'}).join(',')}).join('\r\n');var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download=label()+'_ICOPE轉介資源.csv';a.click()});
// QR
var curO=null,mode='card';
function svg(text){qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8'];var q=qrcode(0,'M');q.addData(text,'Byte');q.make();return q.createSvgTag({cellSize:6,margin:12,scalable:true})}
function vEsc(s){return String(s).replace(/([\;,])/g,'\\$1')}
function draw(){var o=curO,t=mode==='tel'?'tel:'+dial(o):['BEGIN:VCARD','VERSION:3.0','N:'+vEsc(o.n)+';;;;','FN:'+vEsc(o.n),'TEL;TYPE=WORK,VOICE:'+dial(o),'END:VCARD'].join('\r\n');
  $('#qrbox').innerHTML=svg(t);$('#mTel').setAttribute('aria-pressed',mode==='tel');$('#mCard').setAttribute('aria-pressed',mode!=='tel');
  $('#dSub').textContent=mode==='tel'?'手機相機或 Google 智慧鏡頭對準，跳出撥號畫面':'掃了會跳出聯絡人卡片，按儲存'}
function qrText(){var o=curO;return mode==='tel'?'tel:'+dial(o):['BEGIN:VCARD','VERSION:3.0','N:'+vEsc(o.n)+';;;;','FN:'+vEsc(o.n),'TEL;TYPE=WORK,VOICE:'+dial(o),'END:VCARD'].join('\r\n')}
function saveQR(){var o=curO;qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8'];var q=qrcode(0,'M');q.addData(qrText(),'Byte');q.make();
  var n=q.getModuleCount(),W=1080,pad=90,cell=Math.floor((W-pad*2)/n),qs=cell*n,x0=Math.round((W-qs)/2),F='"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif';
  var c=document.createElement('canvas'),g=c.getContext('2d');g.font='800 56px '+F;
  var lines=[],cur='';Array.from(o.n).forEach(function(ch){if(g.measureText(cur+ch).width>W-pad*2){lines.push(cur);cur=ch}else cur+=ch});if(cur)lines.push(cur);lines=lines.slice(0,3);
  var top=pad+lines.length*72+30,H=top+qs+250;c.width=W;c.height=H;g.fillStyle='#fff';g.fillRect(0,0,W,H);g.textAlign='center';g.textBaseline='top';g.fillStyle='#16181D';g.font='800 56px '+F;
  lines.forEach(function(l,i){g.fillText(l,W/2,pad+i*72)});
  for(var r=0;r<n;r++)for(var k=0;k<n;k++)if(q.isDark(r,k))g.fillRect(x0+k*cell,top+r*cell,cell,cell);
  g.font='800 64px '+F;g.fillText(o.p,W/2,top+qs+36);g.font='600 34px '+F;g.fillStyle='#5A6070';g.fillText(mode==='tel'?'手機相機對準，跳出撥號畫面':'手機相機對準，把這支電話存進通訊錄',W/2,top+qs+130);
  var name=(o.n.replace(/[\\/:*?"<>|\s]+/g,'_').slice(0,30))+(mode==='tel'?'_撥號':'_通訊錄')+'_QR.png';
  c.toBlob(function(b){var u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},2000)},'image/png');return name}
function openQR(o){curO=o;mode='card';$('#dName').textContent=o.n;$('#dNum').textContent=o.p;draw();$('#dlg').showModal()}
$('#mTel').onclick=function(){mode='tel';draw()};$('#mCard').onclick=function(){mode='card';draw()};$('#dSave').onclick=saveQR;$('#dClose').onclick=function(){$('#dlg').close()};
$('#dlg').addEventListener('click',function(e){if(e.target===this)this.close()});
// 轉介單
var MK=[],mkMode='txt';
var MKALL=[];
var MKWHO='';
function mkList(){var f=refRows(),nm=curList()?'「'+curList().name+'」的轉介':'';MKWHO=f.length?curList().name:'';if(!f.length){f=favRows();nm='我的最愛'}if(f.length){MKALL=f.slice(0,20);return{rows:f.slice(0,8),src:nm+' '+f.length+' 個單位'+(f.length>8?'（文字與單張取前 8 個，網址最多 20 個）':'')}}MKALL=CUR.slice(0,5);return{rows:CUR.slice(0,5),src:'目前清單的前 '+Math.min(5,CUR.length)+' 個（先按「＋ 轉介」或星號選單位，就只做你挑的）'}}
function mkHead(){var cs={};MK.forEach(function(o){cs[o.c]=1});var k=Object.keys(cs);return '【'+(k.length===1?k[0]+' ':'')+'轉介資源】'}
function mkText(){return mkHead()+'\n'+MK.map(function(o,i){return (i+1)+'. '+o.n+'\n   電話：'+o.p+(o.s?'\n   服務：'+o.s.slice(0,40):'')+(o.ad?'\n   地址：'+o.ad:'')+(o.h?'\n   時間：'+o.h:'')}).join('\n')+'\n\n打電話前，請先確認服務時間。'}
function mkShort(){return mkHead()+'\n'+MK.map(function(o,i){return (i+1)+'. '+o.n+'\n   電話：'+o.p}).join('\n')+'\n打電話前請先確認服務時間。'}
function mkPrompt(){return '請幫我畫一張給長輩看的直式提醒單（比例 3:4），標題是「需要幫忙，打這幾支電話」。\n風格：溫暖的手繪水彩插畫，米白色底，高對比深色大字，畫面乾淨。上方畫一位台灣長輩在客廳拿著手機打電話，表情安心。\n版面：下面每個單位一個大方塊，方塊裡只有三樣東西：一個簡單圖示、單位名稱、電話號碼。電話號碼的字最大。\n文字規則：只能使用下面這些文字，一個字都不要改、不要自己加字、不要出現英文、小字或 Logo。使用繁體中文。\n\n'+MK.map(function(o,i){return (i+1)+'. '+o.n+'　電話 '+o.p}).join('\n')+'\n\n最下面一行小提醒：「打電話前，請先確認服務時間」。\n畫完之後，請把圖上的每一支電話逐字列出來，讓我核對。'}
function mkRender(){var b=$('#mkBody'),d=$('#mkDo'),tip=$('#mkTip');$('#mkMsg').textContent='';
  [].forEach.call(document.querySelectorAll('#mk .tabs button'),function(x){x.setAttribute('aria-pressed',x.dataset.m===mkMode)});
  if(mkMode==='url'){var u=shareURL(MKALL);b.innerHTML='<input id="mkU" readonly style="width:100%;height:48px;border:1.5px solid var(--line);border-radius:10px;padding:0 12px;font-size:15px;background:#fff"><div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-top:12px"><div id="mkqr" style="width:190px;flex:none">'+svg(u)+'</div><ol style="margin:0;padding-left:22px;flex:1;min-width:200px">'+MKALL.map(function(o){return '<li>'+esc(o.n)+'　'+esc(o.p)+'</li>'}).join('')+'</ol></div><p style="margin:10px 0 0"><a href="'+esc(u)+'" target="_blank" rel="noopener" style="font-weight:800;color:var(--blue)">先開來看長者會看到的畫面</a></p>';$('#mkU').value=u;d.textContent='複製網址';tip.textContent='按「用 LINE 傳網址」直接選 LINE 好友或群組傳出去；也可以複製網址貼到簡訊，或按「列印 QR code」印出來給長者掃。打開就是大字版的單位清單，按電話就能撥號、可以存進通訊錄。網址裡只有單位的編號，沒有對象的名稱。'}
  else if(mkMode==='txt'){b.innerHTML='<textarea id="mkT"></textarea>';$('#mkT').value=mkText();d.textContent='複製文字';tip.textContent='按「用 LINE 傳送」會打開 LINE 選要傳給誰；也可以複製後貼到簡訊。文字可以先在框裡修改，傳出去的是改過的內容。'}
  else if(mkMode==='qr'){b.innerHTML='<div id="mkqr" style="max-width:320px;margin:0 auto">'+svg(shareURL(MKALL))+'</div>';d.textContent='列印這張 QR';tip.textContent='民眾用手機相機掃描，會打開一頁大字清單，只有這幾個單位，按電話就能撥號，也能存進通訊錄。'}
  else if(mkMode==='pdf'){b.innerHTML='<p style="margin:0">會產生一張 A4 大字單張：每個單位一格，有單位名稱、大字電話、服務時間，旁邊附「掃了存通訊錄」的 QR code。</p><ol style="margin:8px 0 0;padding-left:22px">'+MK.map(function(o){return '<li>'+esc(o.n)+'　'+esc(o.p)+'</li>'}).join('')+'</ol>';d.textContent='列印';b.insertAdjacentHTML('beforeend','<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn pri" id="mkPdf">下載 PDF 檔</button><button class="btn" id="mkPpt">下載 PPT（可以改字）</button></div>');tip.textContent='「下載 PDF 檔」直接存成檔案，可以傳給民眾或拿去印。「下載 PPT」用 PowerPoint、Keynote 或 Google 簡報打開，每個字都能改，QR code 是圖片。「列印」會開啟列印畫面。'}
  else{b.innerHTML='<textarea id="mkT"></textarea>';$('#mkT').value=mkPrompt();d.textContent='複製提示詞';tip.textContent='貼到 ChatGPT 或 Gemini 的生成圖片功能。AI 畫的字和電話可能出錯，交給民眾前一定要逐字核對；有錯就請它重畫，或用 Canva 改字。'}
  if(mkMode!=='qr')d.disabled=false;var ol=$('#mkLine');if(ol)ol.remove();var op=$('#mkQp');if(op)op.remove();if(mkMode==='url'||mkMode==='txt')d.insertAdjacentHTML('afterend','<button class="btn line" id="mkLine">'+(mkMode==='url'?'用 LINE 傳網址':'用 LINE 傳文字')+'</button>'+(mkMode==='url'?'<button class="btn" id="mkQp">列印 QR code</button>':''))}
function mkPrint(inner){$('#sheet').innerHTML=inner;document.body.classList.add('ps');var done=function(){document.body.classList.remove('ps');window.removeEventListener('afterprint',done)};window.addEventListener('afterprint',done);$('#mk').close();setTimeout(function(){window.print()},60)}
function mkOpen(m){var r=mkList();MK=r.rows;if(!MK.length)return;$('#mkSub').textContent='內容來源：'+r.src;mkMode=m;mkRender();$('#mk').showModal()}
$('#mkBtn').addEventListener('click',function(){mkOpen('txt')});$('#whoUrl').addEventListener('click',function(){mkOpen('url')});
document.querySelector('#mk .tabs').addEventListener('click',function(e){var x=e.target.closest('button');if(!x)return;mkMode=x.dataset.m;mkRender()});
$('#mkClose').onclick=function(){$('#mk').close()};
// ===== A4 單張：PDF 與 PPT =====
var A4={w:210,h:297,m:14},PER=5,FONT='"PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif',PFONT='Microsoft JhengHei',meas=document.createElement('canvas').getContext('2d');
function loadLib(src,ok){return new Promise(function(res,rej){if(ok())return res();var x=document.createElement('script');x.src=src;x.onload=function(){ok()?res():rej(new Error('lib'))};x.onerror=function(){rej(new Error('網路'))};document.head.appendChild(x)})}
function ptmm(p){return p*0.3528}
function wrap(t,pt,bold,w,max){meas.font=(bold?800:500)+' 100px '+FONT;var k=ptmm(pt)/100,L=[],cur='';Array.from(t).forEach(function(ch){if(meas.measureText(cur+ch).width*k>w&&cur){L.push(cur);cur=ch}else cur+=ch});if(cur)L.push(cur);if(L.length>max){L=L.slice(0,max);L[max-1]=L[max-1].slice(0,-1)+'…'}return L}
function qrPNG(text){qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8'];var q=qrcode(0,'M');q.addData(text,'Byte');q.make();var n=q.getModuleCount(),c=8,m=2,cv=document.createElement('canvas');cv.width=cv.height=(n+m*2)*c;var g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.fillStyle='#000';for(var r=0;r<n;r++)for(var k=0;k<n;k++)if(q.isDark(r,k))g.fillRect((k+m)*c,(r+m)*c,c,c);return cv.toDataURL('image/png')}
function sheetPages(){var pages=[],W=A4.w-A4.m*2,head=mkHead().replace(/[【】]/g,'');
  for(var p=0;p*PER<MK.length;p++){var ops=[],y=A4.m;
    ops.push({t:'text',x:A4.m,y:y,w:W,h:13,pt:26,b:1,c:'16181D',L:['需要幫忙，打這幾支電話']});y+=14;
    ops.push({t:'text',x:A4.m,y:y,w:W,h:7,pt:12,c:'5A6070',L:[head+'　手機相機對準 QR code，就能把電話存進通訊錄。']});y+=11;
    var bh=(A4.h-A4.m-12-y)/PER;
    MK.slice(p*PER,p*PER+PER).forEach(function(o,i){var by=y+i*bh,q=bh-10,tw=W-q-14,ty=by+5;
      ops.push({t:'rect',x:A4.m,y:by,w:W,h:bh-4,line:'16181D'});
      var nL=wrap(o.n,15,1,tw,2);ops.push({t:'text',x:A4.m+5,y:ty,w:tw,h:nL.length*7.2,pt:15,b:1,c:'16181D',L:nL});ty+=nL.length*7.2+1;
      ops.push({t:'text',x:A4.m+5,y:ty,w:tw,h:11,pt:26,b:1,c:'16181D',L:[o.p+(o.pn?'（'+o.pn+'）':'')]});ty+=12;
      var info=[o.s?o.s.slice(0,60):'',o.h?'服務時間：'+o.h:''].filter(Boolean).join('　');
      if(info){var iL=wrap(info,10.5,0,tw,Math.max(1,Math.floor((by+bh-6-ty)/5)));ops.push({t:'text',x:A4.m+5,y:ty,w:tw,h:iL.length*5,pt:10.5,c:'5A6070',L:iL})}
      ops.push({t:'qr',x:A4.m+W-q-5,y:by+3,s:q,text:vcard(o)})});
    ops.push({t:'text',x:A4.m,y:A4.h-A4.m-6,w:W,h:6,pt:10,c:'5A6070',L:['打電話前，請先確認服務時間。資料整理自各縣市衛生局與政府機關公開資料。'+(pages.length||MK.length>PER?'　第 '+(p+1)+' / '+Math.ceil(MK.length/PER)+' 頁':'')]});
    pages.push(ops)}
  return pages}
function sheetName(){return (MKWHO?MKWHO+'_':'')+mkHead().replace(/[【】\s]/g,'')}
function busy(b,t){var o=b.textContent;b.disabled=true;b.textContent=t;return function(){b.disabled=false;b.textContent=o}}
async function mkPdf(btn){var done=busy(btn,'產生中…');try{await loadLib('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',function(){return window.jspdf});
  var k=8,cv=document.createElement('canvas');cv.width=A4.w*k;cv.height=A4.h*k;var g=cv.getContext('2d'),pdf=new jspdf.jsPDF({unit:'mm',format:'a4',orientation:'portrait',compress:true}),pages=sheetPages();
  for(var i=0;i<pages.length;i++){if(i)pdf.addPage();g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);
    for(var j=0;j<pages[i].length;j++){var o=pages[i][j];
      if(o.t==='rect'){g.strokeStyle='#'+o.line;g.lineWidth=.5*k;var r=3*k;g.beginPath();g.roundRect?g.roundRect(o.x*k,o.y*k,o.w*k,o.h*k,r):g.rect(o.x*k,o.y*k,o.w*k,o.h*k);g.stroke()}
      else if(o.t==='text'){var px=ptmm(o.pt)*k,lh=o.h/o.L.length*k;g.fillStyle='#'+o.c;g.font=(o.b?800:500)+' '+px+'px '+FONT;g.textBaseline='middle';o.L.forEach(function(l,n){g.fillText(l,o.x*k,o.y*k+lh*(n+.5))})}
      else if(o.t==='qr'){var im=await new Promise(function(res){var x=new Image();x.onload=function(){res(x)};x.src=qrPNG(o.text)});g.imageSmoothingEnabled=false;g.drawImage(im,o.x*k,o.y*k,o.s*k,o.s*k)}}
    pdf.addImage(cv.toDataURL('image/jpeg',.92),'JPEG',0,0,A4.w,A4.h,undefined,'FAST')}
  pdf.save(sheetName()+'.pdf');$('#mkMsg').textContent='PDF 已下載'}catch(e){$('#mkMsg').textContent='下載失敗，請確認有連上網路再試一次'}done()}
async function mkPpt(btn){var done=busy(btn,'產生中…');try{await loadLib('https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js',function(){return window.PptxGenJS});
  var IN=function(v){return v/25.4},px=new PptxGenJS();px.defineLayout({name:'A4P',width:IN(A4.w),height:IN(A4.h)});px.layout='A4P';px.title=sheetName();
  sheetPages().forEach(function(ops){var sl=px.addSlide();sl.background={color:'FFFFFF'};ops.forEach(function(o){
    if(o.t==='rect')sl.addShape(px.ShapeType.roundRect,{x:IN(o.x),y:IN(o.y),w:IN(o.w),h:IN(o.h),rectRadius:IN(3),fill:{type:'none'},line:{color:o.line,width:1}});
    else if(o.t==='text')sl.addText(o.L.join(''),{x:IN(o.x),y:IN(o.y),w:IN(o.w),h:IN(o.h),fontFace:PFONT,fontSize:o.pt,bold:!!o.b,color:o.c,margin:0,valign:'top',fit:'shrink',lineSpacingMultiple:1.05});
    else if(o.t==='qr')sl.addImage({data:qrPNG(o.text),x:IN(o.x),y:IN(o.y),w:IN(o.s),h:IN(o.s)})})});
  await px.writeFile({fileName:sheetName()+'.pptx'});$('#mkMsg').textContent='PPT 已下載，打開後點文字就能改'}catch(e){$('#mkMsg').textContent='下載失敗，請確認有連上網路再試一次'}done()}
$('#mk').addEventListener('click',function(e){if(e.target.id==='mkQp'){mkPrint('<h1>'+esc(mkHead().replace(/[【】]/g,''))+'</h1><p class="ps-sub">手機相機對準 QR code，會打開這幾個單位的清單，按電話就能撥號。</p><div style="width:90mm">'+$('#mkqr').innerHTML+'</div><pre style="font:inherit;white-space:pre-wrap;font-size:13pt">'+esc(MKALL.map(function(o,i){return (i+1)+'. '+o.n+'\n   電話：'+o.p}).join('\n')+'\n打電話前請先確認服務時間。')+'</pre>');return}if(e.target.id==='mkLine'){var t=mkMode==='url'?'這幾個單位可以幫您的忙，打開就能直接打電話：\n'+$('#mkU').value:$('#mkT').value;window.open('https://line.me/R/share?text='+encodeURIComponent(t),'_blank','noopener');return}if(e.target.id==='mkPdf')mkPdf(e.target);else if(e.target.id==='mkPpt')mkPpt(e.target)});
$('#mkDo').addEventListener('click',function(){
  if(mkMode==='txt'||mkMode==='ai'||mkMode==='url'){var ta=$(mkMode==='url'?'#mkU':'#mkT');ta.select();var ok=function(){$('#mkMsg').textContent='已複製'};if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(ta.value).then(ok,function(){document.execCommand('copy');ok()})}else{document.execCommand('copy');ok()}}
  else if(mkMode==='qr'){mkPrint('<h1>'+esc(mkHead().replace(/[【】]/g,''))+'</h1><p class="ps-sub">手機相機對準 QR code，會打開這幾個單位的清單，按電話就能撥號。</p><div style="width:90mm">'+$('#mkqr').innerHTML+'</div><pre style="font:inherit;white-space:pre-wrap;font-size:13pt">'+esc(MKALL.map(function(o,i){return (i+1)+'. '+o.n+'\n   電話：'+o.p}).join('\n')+'\n打電話前請先確認服務時間。')+'</pre>')}
  else{mkPrint('<h1>需要幫忙，打這幾支電話</h1><p class="ps-sub">'+esc(mkHead().replace(/[【】]/g,''))+'　手機相機對準右邊的 QR code，就能把電話存進通訊錄。</p>'+MK.map(function(o){return '<div class="ps-u"><div style="flex:1"><b>'+esc(o.n)+'</b><span class="ps-tel">'+esc(o.p)+'</span><span>'+esc(o.s.slice(0,60))+'</span><span>'+esc(o.h)+'</span></div>'+svg(vcard(o))+'</div>'}).join('')+'<p class="ps-foot">打電話前，請先確認服務時間。資料整理自各縣市衛生局與政府機關公開資料。</p>')}});
// 轉介對象
var PEND=null;
function whoRender(){var el=$('#whoSel');if(!el)return;var L=curList();el.innerHTML=LS.lists.length?LS.lists.map(function(l){return '<option value="'+l.id+'"'+(l.id===LS.cur?' selected':'')+'>'+esc(l.name)+'（'+Object.keys(l.rows).length+'）</option>'}).join(''):'<option>還沒有對象</option>';el.disabled=!L;
  var n=Object.keys(REF()).length;$('#whoN').textContent=!L?'先按「新增對象」，再按單位的「＋ 轉介」':n?'已加入 '+n+' 個轉介單位':'按單位的「＋ 轉介」加進來';$('#whoUrl').disabled=!n;$('#whoDel').disabled=!L;$('#whoRen').disabled=!L}
function whoPick(id){LS.cur=id;if(st.fav==='ref'&&!curList())st.fav=false;saveFav();if(st.county)render()}
var whoEdit=null;
function whoAsk(edit){whoEdit=edit;$('#whoH').textContent=edit?'改名稱':'新增對象';$('#whoName').value=edit&&curList()?curList().name:'';$('#whoDlg').showModal();$('#whoName').focus()}
$('#whoSel').addEventListener('change',function(e){whoPick(e.target.value)});
$('#whoNew').addEventListener('click',function(){PEND=null;whoAsk(false)});$('#whoRen').addEventListener('click',function(){whoAsk(true)});
$('#whoDel').addEventListener('click',function(){var l=curList();if(!l)return;if(!confirm('刪除「'+l.name+'」和它的 '+Object.keys(l.rows).length+' 個轉介單位？刪掉就拿不回來。我的最愛不受影響。'))return;LS.lists=LS.lists.filter(function(x){return x!==l});whoPick(LS.lists.length?LS.lists[0].id:'')});
$('#whoForm').addEventListener('submit',function(e){e.preventDefault();var v=$('#whoName').value.trim().slice(0,20);if(!v)return;if(whoEdit){curList().name=v;saveFav();if(st.county)render()}else{var id='l'+Date.now().toString(36);LS.lists.push({id:id,name:v,rows:{}});if(PEND){LS.lists[LS.lists.length-1].rows[fid(PEND)]=PEND;PEND=null}whoPick(id)}$('#whoDlg').close()});
$('#whoCancel').addEventListener('click',function(){$('#whoDlg').close()});
// 給長者看的分享頁
var SH=[];
function vcard(o){return ['BEGIN:VCARD','VERSION:3.0','N:'+vEsc(o.n)+';;;;','FN:'+vEsc(o.n),'TEL;TYPE=WORK,VOICE:'+dial(o)].concat(o.ad?['ADR;TYPE=WORK:;;'+vEsc(o.ad)+';;;;']:[]).concat(['END:VCARD']).join('\r\n')}
function vsave(rows,name){var a=document.createElement('a'),u=URL.createObjectURL(new Blob([rows.map(vcard).join('\r\n')],{type:'text/vcard'}));a.href=u;a.download=name+'.vcf';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},3000)}
function share(ids){document.body.dataset.mode='share';$('#home').hidden=true;$('#share').hidden=false;document.title='給您的轉介資源';$('#h1').textContent='給您的轉介資源';$('#app').hidden=true;
  var need={};ids.forEach(function(x){var c=C.filter(function(c){return c.file.replace(/\D/g,'')===x.slice(0,2)})[0];if(c)need[c.n]=1});var names=Object.keys(need),left=names.length;
  var done=function(){var idx={};names.forEach(function(n){RESD[n].forEach(function(o){idx[rid(o)]=o})});SH=ids.map(function(x){return idx[x]}).filter(Boolean);var miss=ids.length-SH.length;
    $('#shList').innerHTML=SH.map(function(o,i){return '<article class="sh"><div class="shn"><i>'+(i+1)+'</i><h2>'+esc(o.n)+'</h2></div>'+(o.s?'<p class="shs">'+esc(o.s.length>70?o.s.slice(0,70)+'…':o.s)+'</p>':'')+(o.h?'<p class="shh">服務時間：'+esc(o.h)+'</p>':'')+(o.ad?'<p class="shh">地址：'+esc(o.ad)+'</p>':'')+'<a class="shcall" href="tel:'+esc(dial(o))+'"><small>按這裡打電話</small>'+esc(o.p)+(o.pn?'<small>'+esc(o.pn)+'</small>':'')+'</a><div class="shrow"><button class="btn" data-v="'+i+'">存進通訊錄</button>'+(o.ad?'<a class="btn" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(o.ad)+'" target="_blank" rel="noopener">看地圖</a>':'')+'</div></article>'}).join('')||'<div class="empty">這個網址裡的單位找不到了，請向給您網址的人員再要一次。</div>';
    $('#shMiss').hidden=!miss||!SH.length;$('#shMiss').textContent='有 '+miss+' 個單位的資料已經更新，這裡沒有顯示。請向給您網址的人員確認。';$('#shAll').hidden=SH.length<2};
  if(!left)return done();names.forEach(function(n){load(n,function(){if(!--left)done()})})}
$('#shList').addEventListener('click',function(e){var b=e.target.closest('button[data-v]');if(b){var o=SH[+b.dataset.v];vsave([o],o.n.slice(0,20))}});
$('#shAll').addEventListener('click',function(){vsave(SH,'轉介資源')});
init();whoRender();
var s0=P.get('s');if(s0&&INLINE&&!P.get('openExternalBrowser')){location.replace(location.pathname+'?s='+encodeURIComponent(s0)+'&openExternalBrowser=1');return}
if(s0){$('#shLine').hidden=!INLINE;var ids=s0.split('.').filter(function(x){return /^\d\d[0-9a-z]{7}$/.test(x)}).slice(0,20);share(ids)}
})();
