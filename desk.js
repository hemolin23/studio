'use strict';
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')+(t%1?'.5':'');
function navClose(){ $('#links').classList.remove('open'); $('#menu').setAttribute('aria-expanded','false');$('#menu span').textContent='＋'; }
$('#menu').onclick=()=>{if($('#links').classList.contains('open'))return navClose();$('#links').classList.add('open');$('#menu').setAttribute('aria-expanded','true');$('#menu span').textContent='−'};
$('#links').onclick=navClose;
document.addEventListener('keydown',e=>{if(e.key==='Escape')navClose()});
document.addEventListener('click',e=>{if(!e.target.closest('header'))navClose()});
const clips={
 yuan:['《圆》　 /　AI 短剧混剪','参与制作项目混剪'],
 sunrise:['《第七次日出》　14:10','原创科幻短片　/　《井里的人》零死亡重剪版'],
 oracle:['《卜不自占》　18:42','原创剧情短片　/　补配音混音版'],
 card:['《卡》　03:40','原创命题短片　/　MAGI-2 云端定稿'],
 moment:['《此刻》　03:18','复刻作品　/　Siltok　/　中英双语'],
 qyx1:['《青衣行》　 /　端侧复测','左边为原画布，右边为 Siltok 端侧。约 01:30 对照动作与景别。原片归相应创作者。'],
 compare:['《卡》　 /　两种生成路线','左侧为 MAGI-2 云端版，右侧为 Siltok 本地版。比较表演、视线与接戏条件。']
};
const modal=$('#player'), player=$('#player video'), img=$('#player img');let lastFocus, showId=0;
function pop(title,note,isVideo){
 lastFocus=document.activeElement;$('#dialogTitle').textContent=title;$('#desc').textContent=note;img.hidden=isVideo;player.hidden=!isVideo;
 $('#direct').hidden=!isVideo;document.body.style.overflow='hidden';modal.showModal();$('#close').focus();
}
function play(name,sec=0){
 const id=++showId;const moviePath=name==='yuan'?'media/yuan/yuan.mp4':'media/'+name+'.mp4'+(['card','oracle'].includes(name)?'?v=20261228':'');$('#direct').href=moviePath; pop(...clips[name],true);player.setAttribute('aria-label',clips[name][0]);
 player.onloadedmetadata=()=>{if(id===showId&&sec)player.currentTime=Math.min(sec,Math.max(0,player.duration-.1))};
 player.onerror=()=>{if(id===showId&&modal.open)$('#desc').textContent='视频暂时无法加载。请点右上角「直接打开」，或检查网络与影片文件。'};
 player.src=moviePath;player.play().catch(e=>{if(id===showId&&e.name==='NotAllowedError')$('#desc').textContent='点击视频上的播放键开始放映。'});
}
function photo(el){img.src='media/'+el.dataset.image+'.jpg';img.alt=el.dataset.title;pop(el.dataset.title,'',false)}
$('#close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)modal.close()}});
modal.addEventListener('close',()=>{if(modal.open)return;++showId;$('#direct').removeAttribute('href');player.onloadedmetadata=null;player.onerror=null;player.pause();player.removeAttribute('src');player.load();img.hidden=true;img.removeAttribute('src');document.body.style.overflow='';lastFocus?.focus({preventScroll:true})});
all('[data-movie]').forEach(el=>el.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();play(el.dataset.movie,+el.dataset.start||0)});
all('[data-image]').forEach(el=>el.onclick=()=>photo(el));
const cuts=[
 [0,'瞳中城','先让观众认出同一个圆。瞳孔切到竞技场，世界换了，视线还在原位。','新生、巴别梦域','瞳孔与环形城'],
 [10.5,'点火','红滴接红钮。点火、换挡、亮灯，各留半秒，把一句“重写”剪成行动。','新生','红滴与汽车启动键'],
 [24,'两扇门','人物走向宫门，我在另一扇门后接住她的视线。两个故事在门槛上连起来。','巴别梦域、出生点：村落','宫门与另一扇门'],
 [36.5,'机芯','从胸腔的机械心脏切向竞技场的涟漪。把同一个形状一步步放大。','新生、巴别梦域','机械心脏与水纹'],
 [52,'白蝶','把最后一句独白留给摊开的手。白蝶离开掌心，再回到片头那只眼睛。','卜不自占','掌心白蝶与片尾合成']
];
const src=i=>'media/yuan-f'+String(i).padStart(2,'0')+'.jpg';
$('#frames').innerHTML=cuts.map((c,i)=>'<div class="pair"><img alt="" src="'+src(i*2)+'"><img alt="" src="'+src(i*2+1)+'"></div>').join('')+'<span class="needle"></span><input aria-label="拖选《圆》的五个剪辑段落" type="range" min="0" max="499" step="1" value="0">';
$('#cuts').innerHTML=cuts.map(c=>'<button aria-pressed="false">'+c[1]+'</button>').join('');
const track=$('#frames input');
let cued=0;
function cue(i,slide=false){
 const item=cuts[i];cued=item[0];
 if(!slide)track.value=String(100*i+50);
 track.setAttribute('aria-valuetext',item[1]+' '+clock(item[0]));
 $('#frames').style.setProperty('--needle',Math.min(99.96,Math.max(0.1,+track.value/5))+'%');
 $('#background').src=src(i*2+(i<4?1:0));$('#background').alt=item[4];
 $('#note').textContent=item[2];$('#at time').textContent=clock(item[0]);
 $('#at').setAttribute('aria-label','从 '+clock(item[0])+' 播放《圆》');
 all('.pair').forEach((el,j)=>el.classList.toggle('on',i===j));all('#cuts button').forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)));
}
track.oninput=()=>cue(Math.floor(+track.value/100),true);
track.onkeydown=e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();cue(Math.max(0,Math.min(4,Math.floor(+track.value/100)+(['ArrowLeft','ArrowDown'].includes(e.key)?-1:1))))}};
all('#cuts button').forEach((el,i)=>el.onclick=()=>cue(i));
$('#at').onclick=()=>play('yuan',cued);
cue(4);
function toggles(selector,fn){
 const bs=all(selector+' button');bs.forEach((b,i)=>b.onclick=()=>{bs.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));fn(i)});fn(0);
}
toggles('#howlong',mode=>{
 const data=[['BF16',352,125.6],['FP8',576,93.7]];
 const sums=data.map(m=>m[2]+(mode?0:m[1]));
 const max=Math.max(...sums),delta=sums[1]-sums[0];$('#gap').textContent=(delta>0?'+':'')+delta.toFixed(1);
 $('.keys span').hidden=!!mode;
 $('#bars').innerHTML=data.map(([m,q,g],i)=>'<div class="metric">'+m+'<span>'+(mode?'':q+' + '+g+' = ')+'</span><b>'+sums[i].toFixed(1)+' s</b></div><div class="meter" aria-hidden="true"><i style="width:'+(mode?0:q/max*100)+'%"></i><i style="width:'+g/max*100+'%"></i></div>').join('');
 $('#finding').innerHTML=mode?'只看生成，<br>FP8 这次确实更快。':'生成快了 31.9 秒，<br>拿到结果却晚了 192.1 秒。';
 $('#reading').textContent=mode?'BF16 生成用了 125.6 秒，FP8 用了 93.7 秒。这能回答本次生成花了多久。切换到“含排队”，看看创作者经历的顺序。':'FP8 在队列里多等了 224 秒。创作者实际要等 669.7 秒才拿到结果。只报 93.7 秒的生成时间，他没法判断今晚还能不能再试一镜。';
});
// The case study is entirely local. No user data or generation requests leave the browser.
(()=>{
const tabs=all('#case-index button'), sections=tabs.map(b=>document.getElementById(b.getAttribute('aria-controls')));
function selectCase(id,scroll=false){
 const n=sections.findIndex(p=>p.id===id);
 if(n<0)return;
 sections.forEach((p,j)=>{
  p.hidden=n!==j;
  tabs[j].setAttribute('aria-selected',String(n===j));tabs[j].tabIndex=n===j?0:-1;
 });
 if(scroll){
  const top=$('#case-index').getBoundingClientRect().top;
  if(top<70||top>innerHeight*.34)$('#case-index').scrollIntoView({block:'start',behavior:'instant'});
 }
}
function navigateCase(i){
 const id=sections[i].id;
 if(location.hash!=='#'+id)history.replaceState(null,'','#'+id);
 selectCase(id,true);
 tabs[i].focus({preventScroll:true});
}
tabs.forEach((b,i)=>{
 b.onclick=()=>navigateCase(i);
 b.addEventListener('keydown',e=>{
  const next={Home:0,End:tabs.length-1,ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length}[e.key];
  if(next===undefined)return;
  e.preventDefault();navigateCase(next);
 });
});
function followHash(){
 const route=location.hash.slice(1);
 if(route==='product'||!route)selectCase('timing');
 else if(sections.some(s=>s.id===route)){
  selectCase(route);$('#case-index').scrollIntoView({block:'start',behavior:'instant'});
 }
}
all('.go-case').forEach(a=>a.addEventListener('click',e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();navigateCase(sections.findIndex(p=>p.id===a.hash.slice(1)));
}));
addEventListener('hashchange',followHash);
followHash();
const demo=$('#demo'),status=$('#status-label');
let currentScene=0;
function describe(copy,decision,reason){
 $('#case-copy').textContent=copy;$('#case-decision').textContent=decision;$('#case-reason').textContent=reason;
}
function scenario(i){
 currentScene=i;
 if(i===0){
  describe('一次 INT8 实测排队超过 1,000 秒后，任务消失了。画廊没有文件，界面也没有报错。此时再点生成，可能让同一条任务跑两遍。','先找回状态，再开放重试','保留原编号、首帧和参数。仍在排队就继续等，确认失败后才重试。新旧编号关联，方便复现和核对。');
  const states=[
   ['状态未知','07 · 原任务','已经保留输入。先查这条任务还在不在。','查询状态 →'],
   ['确认失败','07 · 超时','还没有输出。第 06 和 08 镜保持原状。','用原参数重试 →'],
   ['重新排队','07-R1 · 关联 07','只提交第 07 镜，沿用原来的首帧与规格。','模拟取回结果 →'],
   ['可预览','07-R1 · 结果已取回','模拟文件已能打开。下一步由创作者判断能否接戏。','再试一次 ↺']
  ];
  let step=0;
  demo.innerHTML='<div class="jobid"><b id="job"></b><small>图生视频　3 s　480P</small></div><p id="recover"></p><button id="lookup"></button>';
  function change(){
   const [s,task,desc,label]=states[step];status.textContent=s;$('#job').textContent=task;$('#recover').textContent=desc;$('#lookup').textContent=label;
  }
  $('#lookup').onclick=()=>{step=(step+1)%states.length;change()};change();
 }else if(i===1){
  describe('设想临时加了一张参考图。原型里，文字输入最长 15 秒，带图最长 10 秒。创作者需要知道这会影响已经安排好的对白。','先确认片长，再切换模式','让人选择缩短或保留原方案，提交前始终能撤销。这里演示的是一组设计约束，实际限制随模型变化。');
  const states=[
   ['草稿','文生视频　15 秒','对白按 15 秒编排。试着加入一张参考图。','加入参考图 →'],
   ['等待确认','图生视频　限 10 秒','要缩短 5 秒。也可以保留原来的 15 秒文字方案。','确认改为 10 秒 →'],
   ['已调整','图生视频　10 秒','参考图已加入。提交前仍然可以恢复文字方案。','撤销更改 ↶']
  ];
  let step=0;
  demo.innerHTML='<div class="jobid"><b id="spec"></b><small>第 07 镜</small></div><p id="details"></p><button id="switch"></button><button id="keep" hidden>保留原方案</button>';
  function change(){
   const [s,spec,desc,title]=states[step];status.textContent=s;$('#spec').textContent=spec;$('#details').textContent=desc;$('#switch').textContent=title;$('#keep').hidden=step!==1;
  }
  $('#switch').onclick=()=>{step=(step+1)%3;change()};$('#keep').onclick=()=>{step=0;change();$('#switch').focus({preventScroll:true})};change();
 }else{
  status.textContent='待验收';
  describe('我会观察第一次有效提交后，创作者能否在 30 分钟内独立找回文件、播放并确认镜头可用。把提交成功当成终点，会漏掉找不到结果的人。','指标提案 · 首镜独立完成率','分母是已满 30 分钟观察期的首次有效提交人数，按人去重，失败保留。另记重复提交、求助和七天内用新素材复用的情况。');
  demo.innerHTML='<div class="jobid"><b>模拟首镜验收</b><small>待验证指标</small></div><div class="accept-list"><label><input type="checkbox">独立取回</label><label><input type="checkbox">可以播放</label><label><input type="checkbox">确认可用</label></div><p id="accept-msg"></p>';
  const boxes=all('.accept-list input');
  function inspect(){
   const c=boxes.filter(b=>b.checked).length;status.textContent=c===3?'验收通过':'待验收';
   $('#accept-msg').textContent=c===3?'三项均满足，若在 30 分钟内完成，才计入分子。':c+' / 3　勾选符合的条件，看看这条是否通过。';
  }
  boxes.forEach(c=>c.onchange=inspect);inspect();
 }
}
toggles('#cases',scenario);$('#reset-board').onclick=()=>scenario(currentScene);
const signals=[['部署与兼容',104],['配置门槛',90],['速度',31],['成本与价格',28],['效果与质量',25],['商业交付',10]];
$('#signals').innerHTML=signals.map(([label,count])=>'<div><span>'+label+'</span><i aria-hidden="true" style="--count:'+count/104*100+'%"></i><b>'+count+'</b></div>').join('');
const invite=[
 ['能接上上一镜吗？','请导演带一组连续对白，保留上一镜的尾帧，比较人物、视线与动作能否接上。'],
 ['这条商品片能交给客户吗？','带同一件商品和两个机位。先核对包装文字与形状，再问哪些问题必须重做。'],
 ['别人能跑出同一条吗？','请作者带一份常用配置，换一台设备复现。记录依赖、等待时间和最先需要帮助的步骤。']
];
toggles('#people-switch',i=>$('#people-note').innerHTML='<b>'+invite[i][0]+'</b><p>'+invite[i][1]+'</p>');
const feedback=[
 ['成片可交付',8,'先定验收线','字错一处，整条商品片就要重做。','画面够漂亮，包装上的字却变了。我先把标签、产品结构、人物外形列为逐镜核对项。','固定同一套素材复测，分别记录能直接交付、能局部修正、必须重做的镜头。'],
 ['稳定与恢复',5,'优先保障生产','刷新页面，上一条还在吗？','中断后看不到结果，创作者无法判断是否还要等。先保住原任务和已有产物，再允许单镜重试。','分别模拟断线与超时。检查刷新后能否找回、重试是否只生成一个新任务。'],
 ['等待可预期',5,'先分清当前阶段','还来得及再试一条吗？','相同的生成耗时，排队可能完全不同。分开展示队列和生成，避免给出失真的精确倒计时。','在不同负载下记录排队和生成耗时，观察误判失败、重复提交和主动放弃。'],
 ['提示词遵循',5,'先分开验证变量','没做对动作，还是第一帧就错了？','先看首帧是否给了动作发生的空间。固定人物、景别和模型，每轮只换一句动作要求。','按起点、执行和落点逐项核对。对照失败镜头，确定要改提示、首帧还是模型。'],
 ['失败说明',4,'先让用户知道怎么继续','一句“生成失败”，还不够。','输入冲突、运行超时和结果取回失败，下一步各不相同。提示里给出可执行的操作。','请创作者不借助客服，判断该改输入、查状态，还是重新取回已有文件。'],
 ['批量队列',2,'先小规模试用','一组分镜，能少守多久？','把重复提交多的团队单独找出来。先做一组分镜的队列与单镜重试，再决定是否扩展无人值守。','同一批素材对比手动和队列操作，记录人工介入次数、漏片与返工。'],
 ['角色素材库',1,'先查复用频率','重复上传，值得单做一个库吗？','先观察同一角色在几个项目中出现，试着把最近用过的素材放在手边。','记录重复上传和误选版本的次数。只有跨项目复用稳定出现，再讨论独立资产库。']
];
$('#feedback-rows').innerHTML=feedback.map(([name,count])=>'<button type="button" aria-pressed="false"><span>'+name+'</span><i aria-hidden="true">'+Array.from({length:10},(_,i)=>'<i class="'+(i<count?'hit':'')+'"></i>').join('')+'</i><b>'+count+' / 10</b></button>').join('');
toggles('#feedback-rows',i=>{
 const [name,count,what,title,body,verify]=feedback[i];
 const area=$('#priority-detail');
 area.innerHTML='<small>'+name+'　'+count+'/10　 /　'+what+'</small><h3>'+title+'</h3><p>'+body+'</p><div class="pencil"><b>我会这样验证</b><p>'+verify+'</p></div><a class="go-case" href="#delivery">看七天试用流程 <span>→</span></a>';
 area.querySelector('a').onclick=e=>{if(e.metaKey||e.shiftKey||e.altKey||e.ctrlKey)return;e.preventDefault();navigateCase(4)};
});
const scripts=[
 ['今天还能再试一镜吗？','从导演等结果的空档切入，拆开排队和生成。','我只想让她慢一点回头。再试一次，今晚还能交片吗？',['“本地生成不用等”','改为比较同一镜从提交到取回的完整时间。']],
 ['这台工作站值不值得买？','把比较单位从一次生成换成一条可交付镜头。','同一条商品片，出了十版只用了两版。你会把成本除以几？',['“本地一定更便宜”','补上使用频率、设备分摊和返工条件，再由人复核。']]
];
toggles('#audiences',i=>{
 $('#agent-lines').innerHTML=['选题','策略','文案','审核'].map((name,j)=>'<div><small>0'+(j+1)+'</small><b>'+name+'</b><p>'+(j===3?'<del>'+scripts[i][j][0]+'</del> '+scripts[i][j][1]:scripts[i][j])+'</p></div>').join('');
});
})();

const journey=[
 ["我想让主角摘眼镜，要准备几张图？","先问要拍动作的全过程，还是接上一个镜头。邀请对方带一张可用首帧和一句动作描述。","核对参考图能否使用，约定试用任务、开始时间和反馈方式。"],
 ["生成显示完成了，文件去了哪里？","让创作者在自己的设备上找到结果，打开、播放并保存一份。若找不到，先按任务编号查状态。","分开记录能提交、能取回、能打开。完成提交只说明第一步走通。"],
 ["这条能播放，可是下一镜接不上。","请对方指出第一帧不对的地方。对照前一镜尾帧，区分视线错位、手部动作和生成失败。","保留输入、参数、期望与实际表现，按同一任务复现并向研发反馈。"],
 ["这条我想留在自己的片子里。","询问哪一镜进入成片，有没有换一组素材再试。最后单独确认是否可以公开。","采用、复用、公开授权分别登记。只有拿到公开许可的成片才进入对外案例。"]
];
toggles('#journey',i=>{const [quote,step,check]=journey[i];$('#trial-detail').innerHTML='<h4>“'+quote+'”</h4><div><b>我会怎么做</b><p>'+step+'</p></div><div><b>我会核对什么</b><p>'+check+'</p></div>'});

const mainNav=all('#links a[href^="#"]');
const updateNav=()=>{let current=null;for(const a of mainNav){const s=$(a.hash);if(s&&s.getBoundingClientRect().top<=innerHeight*.32)current=a}
 mainNav.forEach(a=>a===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))};
addEventListener('scroll',updateNav,{passive:true});addEventListener('resize',updateNav);updateNav();
const oldLinks={'#originals':'#films','#showreel':'#top','#about':'#work','#experience':'#work'};
function urlRoute(){const h=location.hash;if(oldLinks[h]){history.replaceState(null,'',oldLinks[h]);$(oldLinks[h]).scrollIntoView({behavior:'instant'});}else if(['#cinema','#projects','#ads','#lab','#mind','#creative','#topics','#vibe','#handoff','#radar','#beta','#optimization','#testing','#prototype','#teaching-lab','#fifth'].includes(h)){location.replace('archive.html'+h)}}
addEventListener('hashchange',urlRoute);urlRoute();

// Lecture slides follow the original workshop deck. Both media links reopen here.
(()=>{
const topics=['从灵感到成片','讲师介绍','硅基词元与本地算力','课程路线','先看成片《卡》','读懂命题','一个任务，五种立场','写给 AI 的剧本','根据对白估算时长','分镜表','人物设定与一致性','静帧版预演','五个模型同题试镜','提示词与动作','画面生成常见问题','生成预算怎么分','对白与音色','声音怎样接上','剪辑与命题','四轮修片','名字条与技能卡','交付自查','云端与本地对照','Siltok 现场演示','八条创作方法'];
const pad=n=>String(n).padStart(2,'0'),book=$('#book'),desk=$('#desk-course'),reader=$('#workshop-reader'),photo=$('#slide-page'),view=$('#slide-zoom'),select=$('#choose-slide'),toggle=$('#expand-deck'),forward=$('#forward-slide'),back=$('#back-slide'),movie=$('#lecture-video'),keyframes=all('.lecture-chapters button');
let page=1,swipe,skip=0;
topics.forEach((t,i)=>select.add(new Option(pad(i+1)+'　'+t,i+1)));
function show(n){
 page=Math.min(topics.length,Math.max(1,Number(n)));const label=topics[page-1],num=pad(page);
 if(photo.getAttribute('src')!=='media/course/'+num+'.png')photo.src='media/course/'+num+'.png';
 photo.alt='课件第 '+page+' 页，'+label;
 $('.slide-scroll').scrollTo(0,0);select.value=String(page);$('#slide-num').textContent=num+' / '+topics.length;$('#page-name').textContent=label;
 back.disabled=page===1;forward.disabled=page===topics.length;
 $('.slide-progress i').style.transform='scaleX('+(page/topics.length)+')';
 keyframes.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.page===page?'true':'false'));
 movie.hidden=page!==5&&page!==23;
 if(!movie.hidden){
  const txt=page===5?'《卡》全片 03:40':'制作对照 00:20';movie.setAttribute('aria-label','播放'+txt);
  movie.querySelector('img').src='media/course/video'+num+'.jpg';
  movie.querySelector('b').textContent=txt;
 }
}
$('#course-summary').onclick=()=>{show(topics.length);book.scrollIntoView({block:'center'})};
back.onclick=()=>show(page-1);forward.onclick=()=>show(page+1);select.onchange=()=>show(select.value);
keyframes.forEach(el=>el.onclick=()=>{
 show(el.dataset.page);
 const r=book.getBoundingClientRect();if(r.top<68||r.bottom>innerHeight)book.scrollIntoView({block:'center'});
});
const scroll=$('.slide-scroll'),mag=$('#deck-scale');
function scale(on){
 scroll.classList.toggle('zoomed',on);mag.textContent=on?'1×':'2×';mag.setAttribute('aria-label',on?'恢复原比例':'放大到两倍');
 mag.setAttribute('aria-pressed',String(on));scroll.scrollTop=scroll.scrollLeft=0;
}
mag.onclick=()=>scale(!scroll.classList.contains('zoomed'));
function setSize(open){
 view.setAttribute('aria-label',open?'退出大图':'放大课件');
 toggle.setAttribute('aria-label',open?'退出大图':'放大课件');
 toggle.querySelector('span').textContent=open?'缩小':'放大';
 toggle.querySelector('path').setAttribute('d',open?'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5':'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5')
}
function zoom(){
 if(reader.open){if(scroll.classList.contains('zoomed'))return scale(false);return reader.close()}
 book.style.minHeight=book.offsetHeight+'px';reader.append(desk);reader.showModal();document.body.style.overflow='hidden';
 setSize(true);toggle.focus({preventScroll:true})
}
reader.addEventListener('close',()=>{
 if(reader.open)return;
 scale(false);book.append(desk);book.style.minHeight='';if(!modal.open)document.body.style.overflow='';setSize(false);toggle.focus({preventScroll:true})
});
reader.addEventListener('click',e=>{if(e.target===reader)reader.close()});
modal.addEventListener('close',()=>{if(reader.open)document.body.style.overflow='hidden'});
toggle.onclick=()=>reader.open?reader.close():zoom();
view.onclick=()=>{if(performance.now()>=skip)zoom()};
movie.onclick=()=>{if(performance.now()>=skip)play(page===5?'card':'compare')};
document.addEventListener('keydown',e=>{
 if(modal.open||e.altKey||e.metaKey||e.ctrlKey||e.target===select)return;
 if(!reader.open&&!$('#teaching').contains(document.activeElement))return;
 if(!reader.open){const r=desk.getBoundingClientRect();if(r.top>innerHeight||r.bottom<60)return}
 const keys={ArrowLeft:page-1,ArrowRight:page+1,Home:1,End:topics.length};if(!(e.key in keys))return;
 e.preventDefault();show(keys[e.key]);
 if(document.activeElement===document.body)toggle.focus({preventScroll:true})
});
const frame=$('.slide-view');
frame.addEventListener('touchstart',e=>{swipe=e.touches.length===1?e.touches[0]:null},{passive:true});
frame.addEventListener('touchend',e=>{
 if(!swipe||!e.changedTouches.length||scroll.classList.contains('zoomed'))return;
 const t=e.changedTouches[0],dx=swipe.clientX-t.clientX,dy=swipe.clientY-t.clientY;swipe=null;
 if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.6){skip=performance.now()+320;show(page+Math.sign(dx))}
},{passive:true});
const initial=Number(new URLSearchParams(location.search).get('slide'));
show(Number.isInteger(initial)&&initial>0&&initial<=topics.length?initial:1);
})();
