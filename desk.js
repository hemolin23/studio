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
 $('#finding').innerHTML=mode?'只看生成，<br>FP8 这次确实更快。':'生成快了 31.9 秒，<br>拿到结果却晚了三分多钟。';
 $('#reading').textContent=mode?'BF16 生成用了 125.6 秒，FP8 用了 93.7 秒。这能回答本次生成花了多久。切换到“含排队”，看看创作者经历的顺序。':'FP8 在队列里多等了 224 秒。如果只展示 93.7 秒的生成时间，创作者没法据此判断要不要继续等。';
});
const demo=$('#demo');
function scenario(i){
 if(i===0){
  demo.innerHTML='<strong>一条 15 秒的文生视频，要临时加一张参考图。</strong><div class="stage"><code id="spec">文生视频　15 秒</code><button id="switch">加入参考图 →</button></div><p id="details" aria-live="polite">本原型里，文生视频最长 15 秒，图生视频最长 10 秒。点“加入参考图”，看发生了什么。</p><span class="demoMark">原型约束演示　/　不发起真实生成</span>';
  let flag=false;
  $('#switch').onclick=()=>{flag=!flag;$('#spec').textContent=flag?'图生视频　10 秒':'文生视频　15 秒';$('#switch').textContent=flag?'撤销更改 ↶':'加入参考图 →';
  $('#details').textContent=flag?'已改为允许的 10 秒。需要完整 15 秒时可以撤销，或把动作拆成两镜。复测时要看创作者有没有察觉片长变化。':'已恢复原来的文字输入和 15 秒片长。可再次加入参考图。'};
 }else if(i===1){
 demo.innerHTML='<strong>一次完整 INT8 测试排队超过 1,000 秒，任务消失，画廊没有结果，也没出现错误提示。</strong><div class="stage"><code id="job">演示 07　状态未知</code><button id="lookup">查询状态 →</button></div><p aria-live="polite" id="recover">保留输入和原任务编号。先查询任务是否还在运行，避免重复提交。</p><span class="demoMark">异常来自实测，恢复路径为交互提案</span>';
 let step=0;$('#lookup').onclick=()=>{step=(step+1)%3;$('#job').textContent=['演示 07　状态未知','演示 07　已确认失败','演示 08　重新排队'][step];$('#lookup').textContent=['查询状态 →','用原配置重试 →','重看演示 ↶'][step];$('#recover').textContent=['先恢复任务状态，避免重复提交。','模拟返回超时。输入和参数仍在，只有确认失败后才允许重试。','新任务关联到 07，仍可查原记录。只有找到输出文件才记作完成。'][step]};
 }else{
 demo.innerHTML='<strong>提议跟踪“第一次独立完成首镜”。</strong><p>从首次有效提交开始，30 分钟内能独立找回结果、预览并确认镜头可用的创作者数，除以已满观察窗口的首次有效提交人数。按人去重，失败留在分母。</p><p>同时跟踪放弃提交、重复提交和未找回结果的情况。7 天后再看谁用新素材做了下一镜。</p><span class="demoMark">待验证指标　/　尚无上线效果数据</span>';
 }
}
toggles('#cases',scenario);

const journey=[
 ["我想让主角摘眼镜，要准备几张图？","先问要拍动作的全过程，还是接上一个镜头。邀请对方带一张可用首帧和一句动作描述。","核对参考图能否使用，约定试用任务、开始时间和反馈方式。"],
 ["生成显示完成了，文件去了哪里？","让创作者在自己的设备上找到结果，打开、播放并保存一份。若找不到，先按任务编号查状态。","分开记录能提交、能取回、能打开。完成提交只说明第一步走通。"],
 ["这条能播放，可是下一镜接不上。","请对方指出第一帧不对的地方。对照前一镜尾帧，区分视线错位、手部动作和生成失败。","保留输入、参数、期望与实际表现，按同一任务复现并向研发反馈。"],
 ["这条我想留在自己的片子里。","请创作者确认哪条成片会采用，哪些可以给团队看，哪些可以公开。将使用许可和体验反馈分别记录。","按作品去重，登记授权范围。只有拿到公开许可的成片才进入对外案例。"]
];
toggles('#journey',i=>{const [quote,step,check]=journey[i];$('#trial-detail').innerHTML='<h4>“'+quote+'”</h4><div><b>我会怎么做</b><p>'+step+'</p></div><div><b>我会核对什么</b><p>'+check+'</p></div>'});

const mainNav=all('#links a');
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
