'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const num=n=>n.toLocaleString('zh-CN');
function tabs(id,opts,fn,initial=0){
 const el=$(id);
 el.innerHTML=opts.map(s=>'<button type="button">'+s+'</button>').join('');
 const set=i=>{[...el.children].forEach((btn,j)=>btn.setAttribute('aria-pressed',j===i));fn(i,opts[i])};
 [...el.children].forEach((btn,i)=>btn.onclick=()=>set(i));set(initial);return set;
}
const menu=$('#menu'),nav=$('#nav');
function toggleMenu(on){menu.setAttribute('aria-expanded',on);menu.setAttribute('aria-label',on?'收起导航':'展开导航');nav.classList.toggle('open',on)}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
const links=$$('#nav a');
function markSection(){
 const current=links.filter(a=>$(a.hash).getBoundingClientRect().top<=100).pop();
 links.forEach(a=>a.classList.toggle('on',a===current))
}
addEventListener('scroll',markSection,{passive:true});markSection();
const stage=$('.stage'),reel=$('#reel'),screenVideo=$('#screen'),scrub=$('#scrub'),dialog=$('#viewer'),viewBody=$('#viewBody');
// 《圆》剪辑点。下轨使用成片的同一组时间码，细看前后两个画面。
const works=[
 {t:0,name:'瞳中城',label:'形状匹配',from:'新生 · 巴别梦域',cue:'她睁开眼，为什么下一镜是一座城？',
  stills:['00:00.8　《新生》 · 瞳孔','00:02.5　《巴别梦域：继承者大会》 · 环形城'],
  body:'第一个特写只给观众一只眼睛。切到俯拍时，竞技场的外轮廓接住瞳孔的弧线。先让人认出同一个圆，再让人发现，画面已经换了一个世界。'},
 {t:10.5,name:'点火',label:'节奏加速',from:'新生 · 知识穿越短片',cue:'一滴红色的水珠，怎么发动一辆车？',
  stills:['00:09.9　《新生》 · 水滴悬停','00:10.8　《新生》 · 按下启动键'],
  body:'独白说到“重写”，红色的水珠停在空中。下一镜把同样的红色落在启动键上。接下来的点火、换挡、亮灯各占半秒，车轮加速后再切进《知识穿越短片》的数字光环。'},
 {t:24,name:'两扇门',label:'动作衔接',from:'巴别梦域 · 出生点：村落',cue:'沿着她的视线，两扇门通向了不同的世界。', 
  stills:['00:31.0　《巴别梦域：继承者大会》 · 入宫','00:33.2　《出生点：村落》 · 门开'],
  body:'“也得碎在我自己选的路上。”宫门就在人物正前方。等她走到门口，镜头换到另一扇门的背面。两个故事在门槛上相遇，观众跟着“选择”这个动作走了过去。'},
 {t:36.5,name:'机芯',label:'尺度变化',from:'新生 · 巴别梦域',cue:'一颗机械心脏，放大后有多大？',
  stills:['00:38.9　《新生》 · 胸腔里的机芯','00:40.9　《巴别梦域：继承者大会》 · 水纹'],
  body:'先让机械心脏占满画面，中间插入一只抬起的手，再切到整个竞技场。胸口的圆、看台的圆和水纹逐层放大，最后落回人物眼里的光。'},
 {t:52,name:'白蝶',label:'首尾呼应',from:'卜不自占 · 合成片尾',cue:'最后一句台词，留给一片安静的雪。', 
  stills:['00:53.0　《卜不自占》 · 掌心白蝶','00:55.4　《卜不自占》 · 雪中背影'],
  body:'光效最满的时候，画面停在一只手上。白蝶之后，雪地里只留一个背影。等“我的名字，我自己起”说完，再把开场的城叠回瞳孔，落下片名《圆》。'}
];
const runtime=Number(scrub.max);
const tc=t=>clock(t)+(Math.round(t*10)%10?'.5':'');
const shotSrc=n=>'media/yuan/f'+String(n).padStart(2,'0')+'.jpg';
const endOf=i=>works[i+1]?.t??runtime;
const labels=works.map(w=>w.t).concat(runtime);
$('.ruler').innerHTML=labels.map(t=>'<span style="left:'+t/runtime*100+'%">'+tc(t)+'</span>').join('');
$('.tracks').style.setProperty('--beats',works.map((x,i)=>(endOf(i)-x.t)+'fr').join(' '));
$('#frames').innerHTML=works.map((x,i)=>'<div class="frame"><img src="'+shotSrc(2*i)+'" alt=""><img src="'+shotSrc(2*i+1)+'" alt=""></div>').join('');
$('#notes').innerHTML=works.map(({name,label,t})=>'<button aria-label="打开《圆》剪辑笔记，'+tc(t)+' '+name+'，'+label+'"><span><b>'+label+'</b><em>'+name+'</em></span>'+icon('arrow')+'</button>').join('');
let index=-1,dragging=false,wasPlaying=false,raf=0,pendingSeek=0;
function clock(t){return Math.floor(t/60).toString().padStart(2,'0')+':'+Math.floor(t%60).toString().padStart(2,'0')}
function reflect(t){
 const val=Math.max(0,Math.min(runtime,t||0)),i=works.reduce((acc,w,k)=>w.t<=val?k:acc,0);
 $('.tracks').style.setProperty('--pos',(val/runtime*100)+'%');
 $('#clock').textContent=clock(val);
 if(!dragging)scrub.value=val;
 scrub.setAttribute('aria-valuetext',clock(val)+' '+works[i].name);
 if(index===i)return;
 index=i;
 const w=works[i];
 $('#mobileName').textContent=w.name;$('#mobileStory').textContent=w.cue;
 $('#counter').textContent='0'+(i+1)+' / 05';
 $('#nowWork').innerHTML=w.name+' '+icon('arrow');$('#credit').textContent=w.from;$('#cue').textContent=w.cue;
 $$('.frame').forEach((el,j)=>el.classList.toggle('on',j===i));$$('#notes button').forEach((el,j)=>el.classList.toggle('on',j===i));
}
function update(){if(!dragging)reflect(reel.currentTime);if(!reel.paused)raf=requestAnimationFrame(update)}
function jump(i){
 const w=works[i];
 const frames=w.stills.map((description,j)=>'<figure><img alt="'+description+'" src="'+shotSrc(i*2+j)+'"><figcaption>'+description+'</figcaption></figure>').join('');
 const watchFrom=i===1?9.27:w.t;
 show('《圆》　/　剪辑手记　0'+(i+1)+'　·　'+w.name,
 '<article class="cutNotes"><div class="cutPair">'+frames+'</div><div class="cutText"><small>'+tc(w.t)+' — '+tc(endOf(i))+'　 /　'+w.label+'</small><h3>'+w.cue+'</h3><p>'+w.body+'</p>'+
 '<div class="cutActions"><button id="watchCut">'+icon('play')+' 从 '+clock(watchFrom)+' 看这一段</button><button id="nextCut">'+(i===4?'回到开场':'下一镜　'+works[i+1].name)+'　→</button></div>'+
 '<p class="filmSources">《圆》 · AI 短剧混剪<br>选用《新生》《巴别梦域：继承者大会》《卜不自占》《出生点：村落》《知识穿越短片》的画面与原声。各片署名见原作。</p></div></article>');
 $('#nextCut').onclick=()=>{jump((i+1)%works.length);$('#nextCut').focus({preventScroll:true})};
 $('#watchCut').onclick=()=>{
  dialog.close();
  $('#showreel').scrollIntoView({block:'start',behavior:'instant'});
  seek(watchFrom);play(reel);$('#transport').focus({preventScroll:true});
 };
}
$$('#notes button').forEach((btn,i)=>btn.onclick=()=>jump(i));
$('#nowWork').onclick=()=>jump(index);
function stopOthers(v){for(const m of $$('video'))if(m!==v&&!m.paused)m.pause()}
function play(v){stopOthers(v);v.play().catch(e=>{if(e.name!=='AbortError'){v.controls=true;v.setAttribute('aria-label','未能自动播放，请使用播放器控件')}})}
function togglePlay(){if(!reel.paused){reel.pause();return}if(reel.ended||reel.currentTime>=runtime-.02)reel.currentTime=0;stage.classList.add('viewing');play(reel)}
function transport(playing){stage.classList.toggle('playing',playing);$('#transport').innerHTML=icon(playing?'pause':'play');$('#transport').setAttribute('aria-label',playing?'暂停《圆》':'播放《圆》')}
reel.onloadedmetadata=()=>{if(pendingSeek){reel.currentTime=pendingSeek;pendingSeek=0}};
for(const id of ['#transport','.mainPlay','#screenPlay'])$(id).onclick=togglePlay;
reel.onplay=()=>{transport(true);cancelAnimationFrame(raf);update()};
reel.onpause=()=>{transport(false);cancelAnimationFrame(raf)};
reel.onended=()=>{stage.classList.remove('viewing');reflect(0)};
reel.onseeked=()=>{if(!dragging&&!reel.ended)reflect(reel.currentTime)};
reel.onerror=()=>{$('#cue').textContent='《圆》暂时无法加载，可在页末下载影片。';stage.classList.remove('viewing')};
function seek(t){
 t=Math.max(0,Math.min(t,runtime-.04));
 stage.classList.add('viewing');reflect(t);
 if(reel.readyState<1){pendingSeek=t;if(reel.preload!=='auto'){reel.preload='auto';if(reel.networkState===0||reel.networkState===1)reel.load()}}
 else reel.currentTime=t;
}
function resetFilm(){reel.pause();pendingSeek=0;stage.classList.remove('viewing');if(reel.readyState)reel.currentTime=0;reflect(0)}

scrub.onpointerdown=()=>{dragging=true;wasPlaying=!reel.paused;reel.pause()};
function release(){if(!dragging)return;dragging=false;if(wasPlaying)play(reel);wasPlaying=false}
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
scrub.oninput=()=>seek(+scrub.value);
$('#sound').onclick=()=>{reel.muted=!reel.muted;$('#sound').innerHTML=icon(reel.muted?'mute':'audio');$('#sound').setAttribute('aria-label',reel.muted?'开启声音':'静音')};
$('#full').onclick=()=>{if(reel.paused)togglePlay();if(reel.requestFullscreen)reel.requestFullscreen().catch(()=>{reel.controls=true});else if(reel.webkitEnterFullscreen)reel.webkitEnterFullscreen();else reel.controls=true};
document.addEventListener('fullscreenchange',()=>reel.controls=document.fullscreenElement===reel);
document.addEventListener('keydown',e=>{
 if(document.querySelector("dialog[open]")||e.altKey||e.ctrlKey||e.metaKey||/INPUT|BUTTON|A|SUMMARY|VIDEO/.test(e.target.tagName)||stage.getBoundingClientRect().bottom<120)return;
 if(e.code==='Space'){e.preventDefault();togglePlay()}
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();seek(Math.max(0,Math.min(runtime-.04,reel.currentTime+(e.key==='ArrowRight'?5:-5))))}
 if(e.key==='Escape')resetFilm()
});
new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)e.target.pause()})).observe(reel);
new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)e.target.pause()})).observe(screenVideo);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopOthers(null)});
reflect(0);
// 播放器和图片都留在当前页，关闭即停止播放。
function show(title,html){
 stopOthers(null);$('#modalName').textContent=title;viewBody.innerHTML=html;if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
function clip(key,title,start=0){
 show(title,'<video playsinline controls controlslist="nodownload" src="media/'+key+'.mp4" aria-label="'+title+'"></video>');
 const v=viewBody.querySelector('video');if(start)v.currentTime=start;play(v);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-movie],[data-img]');if(!b)return;
 const d=b.dataset;
 if(d.movie)clip(d.movie,d.title,+d.start||0);
 if(d.img){show(d.title,'<img alt="'+d.title+'" src="media/'+d.img+'.jpg">');viewBody.firstChild.onclick=()=>viewBody.firstChild.classList.toggle('zoom')}
});
$('#closeViewer').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
dialog.onclose=()=>{if(dialog.open)return;viewBody.querySelectorAll('video').forEach(v=>v.pause());viewBody.replaceChildren()};
function slides(title,desc,items){
 show(title,'<div class="inset"><h3>'+title+'</h3><p>'+desc+'</p><div class="slides">'+items.map(([src,alt])=>'<figure><img alt="'+alt+'" src="media/'+src+'"><small>'+alt+'</small></figure>').join('')+'</div></div>')
}
$('#lesson').onclick=()=>slides('从灵感到成片 · 讲师手记','我把《卡》的制作整理成 28 页讲师课件。讲到剪片时，我会先停在下面三个画面，让大家判断哪些镜头能删。',[
 ['dinner.jpg','夜宵 · 删除后，观众还能分清五个职业的立场吗？'],['learn.jpg','分镜 · 一张技能卡能不能让“学会了”变得可见？'],['cut.jpg','剪辑 · 声音先到还是动作先到？重听转场，找出台词重叠。']]);
$('#posts').onclick=()=>slides('Siltok · 首发图文节选','从创作中的等待和成本谈起，最后请创作者带着真实任务来聊。',[['siltok-xhs-1.jpg','封面'],['siltok-xhs-3.jpg','痛点'],['siltok-xhs-4.jpg','邀请']]);
$('#labDemo').onclick=()=>show('Siltok Lab · 交互原型','<div class="inset"><img src="media/lab.png" alt="Siltok Lab"><p>我把“生成失败了”拆成三步，让创作者和研发看到同一条记录。以下按原型字段演示，无真实用户数据。</p><div class="tabs" id="issueTabs"></div><p id="issueText"></p></div>');
$('#labDemo').addEventListener('click',()=>tabs('#issueTabs',['项目要求','工作流证据','问题与复测'],i=>$('#issueText').textContent=['交付要求　/　生成 3 秒横版片段。用户应当能找到任务和原始输出。','记录条件　/　模型、输入素材、配置、任务编号与录屏，先复现同一条件下的中断。','复测建议　/　刷新排队页面，核对同一编号是否仍可查。如果失败，检查原因显示与重试入口。'][i]));
const notes=[
 ['留下夜宵',56,'dinner','片子短了，五个人的来路也不见了。留下夜宵和职业名条，观众才能理解他们为什么意见不同。'],
 ['补回学习',113,'learn','让她从每个人身上学到一件事。每学会一项，画面收进一张技能卡，最后合成 B 版。'],
 ['减少小字',84,'team','修订时把十几个转瞬即逝的屏幕镜头，压到“以为成功”和“发现意外”两次反应上。']
];
tabs('#cardTabs',notes.map(v=>v[0]),i=>{
 const [name,t,pic,body]=notes[i];$('#cardText').innerHTML='<p>'+body+'</p><button data-movie="card" data-title="卡 · 本地版对应段落" data-start="'+t+'">▶　'+clock(t)+'　看对应段落</button>';
 if($('#cardTabs').dataset.seen){$('#cardMain img').src='media/'+pic+'.jpg';$('#cardMain img').alt='《卡》'+name}
 $('#cardTabs').dataset.seen='1';
});
// 学员可以先尝试判断，再展开讲师的处理方式。
const teaching=[
 ['改剧本','20','learn','技能卡 · 拆镜头','她学会了，观众看见了吗？','从“拍不好”直接跳到“提案通过”，中间少了什么？试着只用道具和动作，补出人物的变化。','我给每个老行当设计了一张技能卡。她一边跟着前辈改分镜，一边把卡收进手里。最后五张卡合成 B 版，观众能看出她从谁身上学到了什么。','card',113,'回看《卡》　01:53'],
 ['定人物','11','cast','角色设定 · 从不同角度认出同一个人','镜头换了，怎么认出她？','把六个人物放在同一页，遮住角色名。换了衣服和景别，主角还有哪些特征能被认出来？','我在定脸时就写下她的内双、浓眉、眉尾小痣和场记板发卡。先拿这些细节对齐近景、侧脸和全身设定，再把同一组参考图交给后续镜头。','card',0,'从片头看人物　00:00'],
 ['试模型','13','screen-test','同一首帧 · 五个模型与原始参考','摘眼镜，应该从哪一帧开始？','如果首帧里眼镜已经在手上，模型还能完整演出“摘”这个动作吗？先选动作起点，再比较五个模型的表演。','把首帧退到手抬起来之前，逐一核对眼镜离开脸的过程、表情和对白起点。需要表演的镜头先看动作是否完整，交代信息的镜头更看重构图稳定。','compare',0,'查看云端与本地对照　00:20'],
 ['审成片','19','edit','修片 · 提案板上的五条要求','剪到三分多钟，哪场戏不能删？','静帧初版长 8 分 03 秒。假如删掉夜宵，只留下五个同事在会议室给意见，观众还能分清他们各自坚持什么吗？','我把夜宵和第一次出场的职业名条留下来，压缩重复台词和来不及读的屏幕字。这样，导演、摄影、制片、剪辑和编剧的不同判断都有了来由。','card',56,'回看夜宵戏　00:56']
];
tabs('#classTabs',teaching.map(v=>v[0]),i=>{
 const [label,page,key,caption,title,task,answer,film,tm,action]=teaching[i];
 const still=$('#classPicture'),pic=still.querySelector('img');
 pic.src='media/teaching/'+key+'.jpg';pic.alt='《卡》 · '+caption;
 still.dataset.img='teaching/'+key;still.dataset.title=pic.alt;
 $('#coursePage').textContent='P. '+page+'　/　28';$('#coursePicNote').textContent=caption;
 $('#lessonNotes').innerHTML='<h3>'+title+'</h3><p>'+task+'</p><details class="classAnswer"><summary>我的处理方式</summary><p>'+answer+'</p></details><button class="lessonWatch" data-movie="'+film+'" data-start="'+tm+'" data-title="'+(film==='compare'?'《卡》 · 云端与本地对照':'《卡》 · '+label)+'">'+icon('play')+action+'</button>';
});

const films=[
 ['青衣行','武侠 MV','全画布复测','green',['qyx1'],'8 镜　/　Seedance 2.5 → Siltok 16G · H3 Ref2VA','先看人物的手。约 01:30，左边给出伞面，右边停在眼神特写。人物风格接近，镜头的落点却变了。','对照'],
 ['异种纪元 · 第四集','科幻灾难','全画布复测','sea',['yzjy1','yzjy2'],'17 镜　/　Seedance 2.5 → Siltok 16G / 32G · H3 Ref2VA','看海滩上的人从哪里逃开、怪物从哪里出现。多人场景需要同时检查人物的运动方向和空间关系。','对照'],
 ['二郎神 杨戬','神话特效','首尾帧复测','storm',['yj1'],'33 镜　/　可灵 3.0 Omni → Siltok 32G · H3 FL2VA · FlashVSR 2K','首帧和尾帧确定了两个位置。中间的人物轮廓、视线与镜头运动，仍要逐段验收。','对照'],
 ['火烧黑风山','神话','原提示词复测','fire',['hfs1','hfs2'],'29 镜　/　Seedance 2.5 → Siltok 32G · H3 Ref2VA','保留原提示词，分别看衣料、珠饰和火焰。材质、光线与表演能否保持，是三个不同的问题。','对照'],
 ['紫河车','二维动画','分段复测','zhc',['zhc'],'10 镜　/　原片 · LTX 2.5 · H3 标准 · H3 全能参考','把四路画面放到同一个时间点。先看角色轮廓，再检查动作节点与画面风格。','对照'],
 ['非妖哉 · 哑女小荷','国风志怪','整集复测','fyz',['fyz'],'6 段　/　Seedance 2.5 → Siltok 16G','把检查范围拉长到整集。片段单看成立，连起来还要看人物、场景和节奏是否连贯。','对照'],
 ['黑松城 · 复刻版 V1','电影感短片','宽银幕','hsc',['hsc'],'2.35:1　/　共创站复刻样片','看冷色空间里光源和人物的比例。不同场景切换后，画面能否保持同一部片子的气质？','样片'],
 ['测试黑帮 1','竖屏短剧','竖屏构图','hb',['hb'],'9:16　/　共创站测试样片','画面变窄后，两个人的站位和视线比横屏更紧张。注意正反打切换时的人物关系。','样片'],
 ['千禧年风格','风格测试','年代感','qxn',['qxn'],'00:10　/　共创站风格样片','十秒钟的风格试验，重点看色彩、服装和质感能否共同指向一个年代。','样片'],
 ['端侧复刻混剪','多题材','16 个片段','mix',['mix'],'16 段　/　MiniMax H3','一次看多种题材与画幅。它适合快速浏览表现范围，具体的测试判断仍要回到单条对照。','样片']
];
let activeFilm=0;
function setFilm(i,part=0,chosen=false){
 const f=films[i];activeFilm=i;screenVideo.pause();
 screenVideo.poster='media/'+(i<3?['qyx','yzjy','yj'][i]:f[4][part])+'.jpg';
 screenVideo.src='media/'+f[4][part]+'.mp4';screenVideo.setAttribute('aria-label',f[0]+' 第'+(part+1)+'段');screenVideo.preload='metadata';
 $('#movieName').textContent=f[0];$('#movieSpec').textContent=f[5];$('#movieRead').textContent=f[6];
 $('#parts').innerHTML=f[4].length<2?'':f[4].map((s,j)=>'<button aria-pressed="'+(j===part)+'">第 '+(j+1)+' 段</button>').join('');
 $$('#parts button').forEach((b,j)=>b.onclick=()=>setFilm(i,j,true));
 $$('#movies button').forEach(b=>{b.classList.toggle('on',+b.dataset.index===i);b.setAttribute('aria-pressed',+b.dataset.index===i)});
 const compare=$('#compareTools');compare.replaceChildren();
 if(i<4 && part===0){
  const secs=[90.1,20.5,96,89][i];
  const text=['伞面与眼神给出的信息不一样。若下个镜头需要接视线，我会先确认人物朝哪边看。','同一时间点，远处小小的身影已经占满近景。先对照景别，再判断恐惧感是从哪一拍开始的。','原画布里牛角占了大半画面，本机结果多出了地面和纵深。把两边叠起来看，主体的尺度变化很明显。','原画布已经切到室内，右边仍在火堆。这个差异提醒我，复测时要先核对切点，才能比较同一镜的材质。'][i];
  compare.innerHTML='<button id="wipe">拖动对比同一时刻 ↗</button><button id="goShot">▶　从 '+clock(secs-3)+' 看上下文</button>';
  $('#goShot').onclick=()=>{screenVideo.currentTime=secs-3;play(screenVideo);$('.monitor').scrollIntoView({block:'center'})};
  $('#wipe').onclick=()=>{
   show(f[0]+'　/　'+clock(secs)+'　·　左右拖动分界线','<div class="wipe" style="--still:url(media/'+f[4][0]+'-ab.jpg)"><div class="sideA"></div><div class="sideB"></div><span class="divider"></span><input id="compareRange" aria-label="对照帧分界线" type="range" min="0" max="100" value="50"><b>原画布</b><b>Siltok 端侧</b></div><p class="wipeNote">'+text+'</p>');
   $('#compareRange').oninput=e=>$('.wipe').style.setProperty('--split',e.target.value+'%');
  }
 }
 if(chosen){const b=$('#movies .on');if(b){const list=$('#movies');list.scrollTop=b.offsetTop-list.firstChild.offsetTop;list.scrollLeft=b.offsetLeft-list.firstChild.offsetLeft}}
}
screenVideo.addEventListener('play',()=>stopOthers(screenVideo));
const selectFilter=tabs('#filters',['全部 10','对照 6','样片 4'],i=>{
 const valid=films.map((f,j)=>j).filter(j=>!i||films[j][7]===(i===1?'对照':'样片'));
 $('#movies').innerHTML=valid.map(j=>'<button data-index="'+j+'"><img src="media/'+films[j][3]+'.jpg" alt="" loading="lazy"><span>'+films[j][0]+'<small>'+films[j][1]+' · '+films[j][2]+'</small></span></button>').join('');
 $$('#movies button').forEach(b=>b.onclick=()=>{setFilm(+b.dataset.index);play(screenVideo);if(matchMedia('(max-width:850px)').matches)$('.monitor').scrollIntoView({block:'center'})});
 setFilm(valid.includes(activeFilm)?activeFilm:valid[0]);
});
// 产品测试：只展示同轮次的实测值，不把单次排队写成常态。
const timing=[['Turbo 4 步',0,61.4],['Turbo 8 步',141,133.7],['BF16 · 25 步',352,125.6],['FP8 · 25 步',576,93.7]];
tabs('#speedTabs',['提交到完成','只看生成'],i=>{
 const peak=Math.max(...timing.map(r=>r[2]+(i?0:r[1])));
 $('#bench').innerHTML=timing.map(([key,w,g])=>'<div class="benchRow"><span>'+key+'</span><div class="speedTrack" aria-label="排队 '+w+' 秒，生成 '+g+' 秒" title="排队 '+w+' 秒，生成 '+g+' 秒"><div style="width:'+(i?0:w/peak*100)+'%"></div><i style="width:'+g/peak*100+'%"></i></div><b>'+((i?0:w)+g).toFixed(1)+' s</b></div>').join('');
 $('.testPlate .key .ash').hidden=!!i;$('.testPlate .key .ash').style.display=i?'none':'flex';
 $('#benchTitle').textContent=i?'FP8 生成比 BF16 快了 31.9 秒。':'93.7 秒的生成，等了 11 分多钟。';
 $('#benchNote').textContent=i?'这一次，FP8 生成用了 93.7 秒，BF16 用了 125.6 秒。两者步数相同，排队时间却不同。切回总耗时，就能看到用户体验为什么会倒过来。':'这次 FP8 排队 576 秒，直到约 670 秒才拿到结果。我会把排队与生成分开显示，让创作者知道任务正在等资源，还是已经在跑。';
});
$('#people').innerHTML=Array.from({length:18},(_,i)=>'<i class="'+(i<11?'signed':i<14?'pending':'internal')+'"></i>').join('');
// 原交接表的三个版本只作脱敏文案示范，不引用消耗及效果。
const ads=[
 ['朋友圈','横版图文','像朋友分享牌局','首屏先让人认出游戏。只写画面里能看到的牌，把评论留给大家讨论。',['爱打斗地主？来看看这手牌','爱琢磨牌路的，来看看这局斗地主怎么接','这局牌不复杂，换成你坐牌桌会先出哪张？点开小程序试试。']],
 ['小程序激励','竖版视频','先讲玩法，再讲活动','前 3 秒说清楚玩法。奖励要核对当期规则，避免画面与落地页不一致。',['爱打斗地主？来看水果玩法','边玩牌边看水果活动，看看这局怎么打','这是斗地主里的水果活动，先打牌，具体条件看页面规则。']],
 ['视频号','竖版视频','用实机留住人','跟着牌局做解说，给观众一个继续看的理由。剧情开场要尽快回到实机。',['斗地主实机对局，看看这手牌','这局斗地主看着简单，关键在出牌顺序','喜欢看斗地主实机的牌友，这一局可以从出牌顺序慢慢看。']]
];
let placement=0,version=0;
function renderAd(){
 const a=ads[placement];$('#placementName').textContent=a[0]+'  /  '+a[1];$('#adCopy').textContent=a[4][version];$('#adReason').textContent=a[3];
 $$('#placements button').forEach((el,i)=>{el.classList.toggle('on',i===placement);el.setAttribute('aria-pressed',i===placement)});
 $$('#adStrip i').forEach(e=>e.classList.toggle('on',+e.dataset.p===placement));
}
$('#adStrip').innerHTML=snapshot.adScale.map((n,i)=>('<i data-p="'+i+'"></i>').repeat(n)).join('');
$('#placements').innerHTML=ads.map((a,i)=>'<button><span>'+a[0]+'<small>'+a[2]+'</small></span><span><b>'+snapshot.adScale[i]+'</b> '+(i?'条':'张')+'　↗</span></button>').join('');
$$('#placements button').forEach((el,i)=>el.onclick=()=>{placement=i;renderAd()});
tabs('#lengths',['短','中','长'],i=>{version=i;renderAd()});
const steps=[
 ['01　账户与预算','先按业务目标、版位和素材方向区分计划。把测试预算与稳定投放的预算分开，先约定什么情况下继续、暂停或增加预算。'],
 ['02　素材与出价','比较文案时固定素材和投放条件。需要判断出价影响时，保留已经验证的素材和人群。这样复盘时能说清是哪一项调整带来的变化。'],
 ['03　优化与复测','从曝光、点击和后续行为逐层定位问题。点击偏弱，回看首屏和开场；有人点进来却没继续，检查广告承诺和实际体验能否接上。再结合首日和七日回报决定预算调整。'],
 ['04　视频号投放对账','在另一组商业投放里，我先按订单编号去重，统一统计月份，再把标题映射到达人和业务。把明细汇总与消耗总表交叉核对，单独处理标题改名、零消耗和未匹配项。']
];
$('#adSteps').innerHTML=steps.map(([h,p],i)=>'<details name="adMethod" '+(!i?'open':'')+'><summary>'+h+'</summary><p>'+p+'</p></details>').join('');
// 可修正的自我模型。仅演示，不持久化访问者操作。
const nodes=[
 ['自我模型',50,50,'工作假设 · 从细节追到流程','我常从某一帧、某一次等待开始，追问前后的流程。比如《卡》少了一个学习过程，H3 的耗时里少算了一段排队。这个判断仍允许例外。'],
 ['原始样本',19,21,'01　原始样本','日记、项目决定和个人记录分开保存。保留日期和原始语境。这里仅用公开作品里的选择举例。'],
 ['每日观察',50,11,'02　每日观察','一次改片，先记“我要求补回实习生的学习过程”。当天的感受和事后解释分开记。'],
 ['阶段证据',81,23,'03　阶段证据','按月、按年寻找重复出现的选择，也找反例。不同项目里反复出现的行为，才值得形成假设。'],
 ['使用说明',81,77,'05　自我说明书','把可复用的工作偏好写成协作要求。例如给出两个镜头版本时，说明各自牺牲了什么。'],
 ['本人修订',50,90,'06　本人修订','我能反驳系统。一次选择也可能只是在赶交付，不能自动推导成长期偏好。本人补充的语境优先。'],
 ['私人工作台',18,75,'07　私人工作台','把观察、出处、反例和还不知道的部分放到一处。原始日记只留在私人库，展示页使用独立的脱敏示意。']
];
const graph=$('#network');
let seed=71;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
const clusters=nodes.map(([n,x,y],i)=>Array.from({length:i?12:19},()=>{const a=rand()*Math.PI*2,r=35+rand()*74;return [10*x+Math.cos(a)*r,8*y-12+Math.sin(a)*r*.7,1+rand()*3]}));
const graphLine=(a,b,c,w)=>'<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+c+'" stroke-width="'+w+'"/>';
const central=nodes.map(n=>[n[1]*10,n[2]*8-12]);
function nodeMap(i){
 let lines='';
 central.forEach((v,j)=>{
  if(j){lines+=graphLine(v,central[0],j===i||!i?'#dd775e':'#647368',1.5);lines+=graphLine(v,central[j===6?1:j+1],'#4c584e',1)}
  clusters[j].forEach((p,k)=>{lines+=graphLine(v,p,i===j?'#bd6c52':'#526755',.9)+(k?graphLine(clusters[j][k-1],p,'#415143',.7):'')+'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+p[2]+'" fill="'+(j===i?'#fa846c':'#94ad96')+'" stroke="none"/>'});
 });
 $('#netArt').innerHTML=lines;
 $$('#network button').forEach((b,j)=>{b.classList.toggle('on',j===i);b.setAttribute('aria-pressed',i===j)});
 $('#nodeText').innerHTML='<h4>'+nodes[i][3]+'</h4><p>'+nodes[i][4]+'</p>';
}
graph.innerHTML='<svg id="netArt" aria-hidden="true" viewBox="0 0 1000 800" preserveAspectRatio="none"></svg>'+nodes.map(([n,x,y],i)=>'<button class="'+(i?'':'core')+'" style="left:'+x+'%;top:'+y+'%">'+n+'</button>').join('');
$$('#network button').forEach((b,i)=>b.onclick=()=>nodeMap(i));
nodeMap(0);
const revisions=['示意 · 暂时保留“从细节追到流程”，下一轮继续核对新项目。','示意 · 加入反例“赶时间时我先交样片”，判断改为有条件成立。','示意 · 暂不写入长期画像，等待不同情境下的证据。'];
tabs('#revisions',['保留假设','补充反例','证据不足'],i=>{nodeMap(0);$('#revisionText').textContent=revisions[i]});
// 164 条快照仅包含分区、收藏、中位数和是否未满一天。
const gate=$('#gate'),groups=['知识','财经','电影','AI教程','文学','软件'];
const ratio=row=>row[2]?row[1]/row[2]:null;
let selectedDot=scatter.findIndex(r=>ratio(r)>=1.5&&ratio(r)<2.05);
$('#dotBoard').innerHTML=groups.map(cat=>'<div class="dotRow"><span>'+cat+'</span><div>'+scatter.map((r,j)=>r[0]===cat?'<button data-j="'+j+'" aria-label="'+cat+'样本 '+(j+1)+'，收藏 '+r[1]+'"></button>':'').join('')+'</div><small></small></div>').join('');
const dots=$$('.dotRow button');
function showDot(j){
 selectedDot=j;const row=scatter[j],m=ratio(row);
 const text=m===null?'暂无基线，先保留记录。':('÷ '+num(row[2])+' = '+m.toFixed(2)+' 倍，'+(m>=+gate.value?'进入精读。':'继续观察。'));
 $('#dotInfo').textContent=row[0]+'　·　收藏 '+num(row[1])+' '+text+(row[3]?' 发布未满 24 小时，稍后复查。':'');
 dots.forEach(b=>{b.classList.toggle('chosen',+b.dataset.j===j);b.setAttribute('aria-pressed',+b.dataset.j===j);b.tabIndex=+b.dataset.j===j?0:-1});
}
dots.forEach((b,k)=>{
 b.onclick=()=>showDot(+b.dataset.j);
 b.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return;e.preventDefault();const n=dots[(k+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)+dots.length)%dots.length];n.focus();n.click()};
});
function updateGate(){
 const v=+gate.value;$('#gateValue').value=v.toFixed(1)+'×';
 let total=0;
 $$('.dotRow').forEach(el=>{
  const bs=[...el.querySelectorAll('button')];let count=0;
  bs.forEach(b=>{const m=ratio(scatter[+b.dataset.j]),hit=m!==null&&m>=v;b.classList.toggle('hit',hit);b.classList.toggle('missing',m===null);if(hit)count++});
  total+=count;el.querySelector('small').textContent=count+'/'+bs.length;
 });
 $('#hitCount').innerHTML='<b>'+total+'</b> / '+scatter.length+' 条入选';showDot(selectedDot)
}
gate.oninput=updateGate;$('#resetGate').onclick=()=>{gate.value=1.5;updateGate()};updateGate();
let day=snapshot.radar.length-1,mode=2;
function dayInfo(n){
 day=n;const [d,a,r,w,h]=snapshot.radar[n];
 $('#dayNumbers').innerHTML=d+'　新作 <b>'+r+'</b>　近 7 天 <b>'+w+'</b>　入选 <b>'+h+'</b>';
 $$('#dailyBars button').forEach((b,i)=>{b.classList.toggle('on',n===i);b.setAttribute('aria-pressed',i===n)});
}
$('#dailyBars').innerHTML=snapshot.radar.map((r,i)=>'<button aria-label="'+r[0]+' 日报"></button>').join('');
$$('#dailyBars button').forEach((b,i)=>{b.onclick=()=>dayInfo(i);b.onmouseenter=()=>dayInfo(i);b.onfocus=()=>dayInfo(i)});
tabs('#radarMode',['24 小时新作','7 天内入选'],i=>{
 mode=i?4:2;const max=Math.max(...snapshot.radar.map(r=>r[mode]));
 $$('#dailyBars button').forEach((b,j)=>{let r=snapshot.radar[j];b.style.height=(r[mode]/max*96)+'%';b.title=r[0]+' · '+r[mode]+' 条'});dayInfo(day)
});
const signals=[[12000,1800,600,900],[160,50,24,16]];
function rankDemo(){
 const h=+$('#matches').value,pre=$('#preferred').checked;
 $('#matchOut').value=h+' 个';
 const rows=signals.map(([l,f,c,s],i)=>{
  const base=+Math.log1p(l+2*f+2*c+3*s).toFixed(2),hit=i?h:1,extra=i&&pre?8:0;
  return {label:i?'B　垂直主题':'A　大众热点',score:base+5*hit+extra,why:'互动 '+base.toFixed(2)+' ＋ 主题 '+hit*5+(extra?' ＋ 偏好 8':''),evidence:'赞 '+num(l)+' · 藏 '+num(f)+' · 评 '+num(c)+' · 转 '+num(s)}
 }).sort((a,b)=>b.score-a.score);
 $('#ranking').innerHTML=rows.map((r,i)=>'<div><span>'+r.label+'<b>'+r.score.toFixed(2)+'</b></span><div class="scoreTrack"><i class="'+(i?'':'best')+'" style="width:'+r.score/40*100+'%"></i></div><small>'+r.evidence+'</small><small>'+r.why+'</small></div>').join('')+'<strong>优先阅读 '+rows[0].label[0]+'，再查证据与反例。</strong>';
}
$('#matches').oninput=rankDemo;$('#preferred').onchange=rankDemo;rankDemo();
const pitches=[
 ['同样提前两小时交稿，为什么有人能早点下班，有人却多接了三条需求？','我的工作时间账本：把省下的时间分成自己能支配的、被追加任务拿走的两栏。'],
 ['换一家公司，你还能带走什么？试着把手里的工作拆成三种资产。','离开一个岗位之后，哪些能力还能带走？用一张表盘点作品、方法和协作经验。'],
 ['演示只要十秒，我为什么等了十一分钟？把排队、重试和找文件的时间都算进去。','我测 AI 工具的五个问题：输入怎么准备、要等多久、失败能否恢复、能否修改、最终怎样交付？'],
 ['一个人加了好友，却一直没试产品。第一次体验里，到底要他做几件事？','从招募到第一次出片：把用户需要完成的步骤画出来，标出每一步能删掉什么。'],
 ['同一个分镜，在云端和本地各跑一次，先看哪条能直接剪进片子。','本地 AI 主机适合谁？列出任务频率、排队时间和返工次数，再做选择。'],
 ['技术变便宜之后，谁拿到了多出来的价值？从一条短片的交付过程讲起。','从模型到成片，沿着制作环节画一张成本流向图，逐项核对变化。'],
 ['一个按钮替人剪好了片，谁来承担剩下的审核工作？','当剪辑自动化之后，记录那些更难被看见的核对与沟通。'],
 ['如果 AI 模拟的是容易被记录的人，那些没被记录的选择去了哪里？','给一个流行判断找三个反例：缺失样本、失效条件，以及值得再问的人。']
];
let topic=2,platform=0,origin=-1;
const sum=arr=>arr.reduce((a,b)=>a+b,0);
function diagram(){
 const Y=400,step=.78,xLeft=paths.map(([,row],i)=>(i+.5)*Y/paths.length-step*sum(row)/2),xRight=snapshot.topics.map((row,i)=>(i+.5)*Y/8-step*row[1]/2);
 let svgText='';
 for(const [a,[source,values]] of paths.entries()){
  for(const [b,z] of values.entries()){
   if(!z)continue;
   const y=xLeft[a],v=xRight[b],w=z*step;
   const focus=origin===-1?b===topic:a===origin;
   svgText+='<path d="M0 '+y+' C145 '+y+',155 '+v+',300 '+v+' v'+w+' C155 '+(v+w)+',145 '+(y+w)+',0 '+(y+w)+'Z" fill="'+(focus?'#eb4c34':'#586657')+'" fill-opacity="'+(focus?.87:.18)+'" stroke="none"/>';
   xLeft[a]+=w;xRight[b]+=w;
  }
 }
 $('#flows').innerHTML=svgText;
 $$('#origins button').forEach((btn,i)=>btn.setAttribute('aria-pressed',origin===i));
 $$('#topicList button').forEach((btn,i)=>{
  btn.setAttribute('aria-pressed',i===topic&&origin===-1);
  btn.querySelector('small').textContent=origin===-1?snapshot.topics[i][1]:paths[origin][1][i];
 });
 if(origin===-1){
  const labels=paths.filter(([,a])=>a[topic]>0).map(([label,a])=>label+' '+a[topic]);
  $('#flowReadout').textContent=snapshot.topics[topic][0]+'　/　'+labels.join(' · ');
 }else{
  const a=paths[origin];$('#flowReadout').textContent=a[0]+'　/　'+sum(a[1])+' 条，覆盖 '+a[1].filter(n=>n>0).length+' 个主题。右侧数字显示该平台的分布，再次点击恢复。';
 }
}
function selectTopic(j,reset=true){
 if(reset)origin=-1;topic=j;const [name,n,q]=snapshot.topics[j];
 diagram();
 $('#topicPrompt').innerHTML='<small>'+name+'　/　全部平台 '+n+' 条候选</small><blockquote>'+q+'</blockquote>';
 $('#topicPitch').textContent=pitches[j][platform];
}
$('#origins').innerHTML=paths.map(([label,arr])=>'<button><span>'+label+'</span><small>'+sum(arr)+'</small></button>').join('');
$$('#origins button').forEach((b,i)=>b.onclick=()=>{origin=origin===i?-1:i;diagram()});
$('#topicList').innerHTML=snapshot.topics.map(([name,n])=>'<button><span>'+name+'</span><small>'+n+'</small></button>').join('');
$$('#topicList button').forEach((b,j)=>b.onclick=()=>selectTopic(j));
tabs('#platforms',['抖音开场','小红书切口'],i=>{platform=i;selectTopic(topic,false)});
const themes=[['导演与剪辑','#originals'],['模型与复测','#cinema'],['用户与运营','#product'],['产品与工具','#lab']];
tabs('#sources',['合并','Codex','Claude'],(i,s)=>{
 $('#heat').innerHTML='<span></span>'+Array.from({length:8},(_,k)=>'<span>'+(k+5)+'月</span>').join('')+snapshot.months[s].map((row,k)=>'<a href="'+themes[k][1]+'">'+themes[k][0]+' ↗</a>'+row.map((n,m)=>'<b title="'+themes[k][0]+' '+(m+5)+' 月 · '+n+' 天" style="background:'+(n?'rgba(246,76,45,'+(.11+n/18)+')':'var(--fog)')+'">'+(n||'')+'</b>').join('')).join('');
});
const jobs=[
 ['2026.09 至今','北京硅基词元科技','产品经理 × AI 导演','为端侧 AI 视频创作工具设计生成流程和交互原型，组织创作者试用，和研发复现生成问题。创作短片时负责剧本拆解、分镜和审片，再用剪辑中遇到的难题设计下一轮评测。作为 AIGC 创作讲师，主讲《从灵感到成片》。','prototype','创作端原型'],
 ['2025.06 – 2026.06','北京梧桐花开科技','内容增长与商业化运营','把机构投研观点转成达人可以自选、团队能够验收的内容任务。用 Claude Code 组织策略、文案和审核分工，人工把关最终脚本。另负责视频号投放数据核对与复盘。','project-5','财经共创'],
 ['2024.09 – 2025.06','北京世哆睿安科技','AIGC 创作者生态运营','参与北美短剧产品冷启动，累计联系 1,000 多位创作者，按作品方向与工具熟练度提供创作指导。参与角色交互评测，用分镜案例和品控清单降低投稿门槛。','project-3','北美短剧'],
 ['2023.05 – 2024.08','陕西中秦星洋文化传媒','短视频内容创作与博主运营','为国风文旅等不同赛道的博主规划人物定位与连续选题，负责脚本、拍摄执行和发布复盘。直播时根据数据和评论调整活动与内容节奏。','project-4','导演镜表'],
 ['独立项目','小游戏广告投放','账户与素材优化','管理账户、拆分预算、调整出价，围绕朋友圈、激励视频和视频号优化素材。分版位管理创意、文案和发布前核查，跟踪投后表现。','optimization','账户与优化']
];
$('#jobs').innerHTML=jobs.map(([date,co,role,body,link,label],i)=>'<details class="job" '+(i===0?'open':'')+'><summary><time>'+date+'</time><span>'+co+'</span><small>'+role+'</small></summary><p>'+body+'<a href="#'+link+'">'+label+' ↗</a></p></details>').join('');
