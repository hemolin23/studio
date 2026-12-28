const sheets = [
 [
  "01-ai-opening.jpg",
  "AI 全年无休片头",
  "开场钩子 / 视觉符号 / 叙事收束"
 ],
 [
  "02-brand-frame-02.jpg",
  "首尾帧案例 02",
  "品牌包装 / 首尾呼应 / 商业视觉"
 ],
 [
  "03-brand-frame-01.jpg",
  "首尾帧案例 01",
  "动效系统 / 信息递进 / 品牌记忆点"
 ],
 [
  "04-ai-awakening.jpg",
  "AI 觉醒：元界面出逃",
  "人物调度 / 冷色影调 / 情绪递进"
 ],
 [
  "05-xunfei-earbuds.jpg",
  "讯飞智能体耳机品牌视频",
  "产品场景 / 用户视角 / 功能转译"
 ],
 [
  "06-smart-finance.jpg",
  "聪明人财经内容",
  "财经 IP / 人物叙事 / 观点节奏"
 ],
 [
  "07-simaqian-finance.jpg",
  "司马迁赚钱公式",
  "历史概念 / 财经转译 / 镜头推进"
 ],
 [
  "08-brain-short-video.jpg",
  "大脑被短视频重新编程",
  "知识短片 / 概念可视化 / 强节奏"
 ],
 [
  "09-biology-visual.jpg",
  "生物视觉短片",
  "科学视觉 / 画面隐喻 / 氛围控制"
 ],
 [
  "10-knowledge-time-travel.jpg",
  "知识穿越短片",
  "时间叙事 / 场景转换 / 信息密度"
 ],
 [
  "11-beyond-letters.jpg",
  "字母之外",
  "抽象主题 / 视觉诗性 / 风格探索"
 ],
 [
  "12-ink-style-test.jpg",
  "山水风格样片",
  "风格测试 / 东方视觉 / 镜头留白"
 ],
 [
  "13-product-concept-01.jpg",
  "产品概念成片 01",
  "产品概念 / 场景表达 / 用户想象"
 ],
 [
  "14-product-concept-02.jpg",
  "产品概念成片 02",
  "AI 工作流 / 交互想象 / 叙事包装"
 ],
 [
  "15-mothers-day.jpg",
  "母亲节快乐",
  "情绪短片 / 节日节点 / 生活质感"
 ],
 [
  "16-mothers-day-02.jpg",
  "母亲节快乐 02",
  "移动端叙事 / 情感递进 / 真实感"
 ],
 [
  "17-luoxiang-portrait.jpg",
  "罗翔：向上的路人物短片",
  "人物短片 / 情绪弧线 / 访谈质感"
 ],
 [
  "18-daily-footage.jpg",
  "日常影像素材",
  "生活观察 / 镜头练习 / 素材判断"
 ]
];
// 档案沿用原项目素材，展示、交互和文案在此重新组织。
const ar='media/archive/', village='village/assets/';
const liveFifth='https://the-fifth-voice.qingyu-lu-ai.chatgpt.site/';
const projects=[
 ['fifth','新生·第五声','悬疑解谜','fifth/public-desktop-start.jpg','四个人出发，五个声音请求返航。你坐在接应站，该相信谁？','短片改编 · 交互叙事 · 网页游戏'],
 ['brand','加伍磅健身','品牌全案','cyberpunk.jpg','把一次训练里多加的五磅，变成四支片子共同的记忆点。','品牌策略 · 分镜 · AI 生成与后期'],
 ['series','北美 AI 短剧','选角与连载','ep-trailer-2.jpg','先定角色，再定角色可以怎么变。用同一把尺子验收第 85 集和第 100 集。','选角 · 分镜 · 连载品控'],
 ['storyboard','导演九宫格','18 组镜表','jt-3.jpg','压缩成九帧之后，还能不能读懂开场、转折和结尾？','导演选片 · 叙事节奏 · 商业内容'],
 ['finance','财经内容共创','运营机制','sb-10.jpg','把机构的观点整理成达人愿意接、内容团队能够验收的选题。','达人运营 · 任务设计 · 人工终审'],
 ['village','出生点：村落','互动叙事',village+'village-hero.png','把成长经历变成一张能走进去的地图。试着只用角色当时知道的信息做决定。','交互设计 · 叙事 · 网页原型'],
 ['mirror','MirrorPath 灵镜','AI 产品原型','echoes-showcase-web.gif','一段日记经过哪些步骤，才会变成下次对话里有用的记忆？','用户路径 · 长期记忆 · 前端原型']
];
const menuGroups=[
 ['#productTabs',[['prototype','交互原型'],['testing','生成评测'],['beta','用户内测'],['handoff','共创反馈']]],
 ['#adTabs',[['creative','三版位素材'],['optimization','账户与优化']]],
 ['#labTabs',[['vibe','创作者工具'],['mind','人格画像'],['radar','博主雷达'],['topics','选题库']]],
 ['#aboutTabs',[['experience','工作经历'],['history','Codex × Claude']]]
];
const switches={};
for(const [id,items] of menuGroups){
 const change=tabs(id,items.map(([,label],i)=>'<small>0'+(i+1)+'</small>'+label),i=>{
  items.forEach(([which],j)=>{const area=$('#'+which);area.hidden=i!==j;area.classList.add('tabPanel')});
 });
 items.forEach(([key],j)=>{switches[key]=()=>change(j)});
}
function localTabs(){
 const id=location.hash.substring(1);
 const first={product:'prototype',ads:'creative',lab:'vibe',about:'experience'};
 const key=first[id]||id;
 if(Object.hasOwn(switches,key)){
  switches[key]();
  $('#'+key).closest('section').scrollIntoView({block:'start',behavior:'instant'})
 }
}
addEventListener('hashchange',localTabs);
if(location.hash){localTabs();addEventListener('load',()=>requestAnimationFrame(localTabs),{once:true})}
$('#backReel').onclick=resetFilm;
const book=$('#casebook'),bookBody=$('#bookBody');
let fileIndex=0;
function cover(i){
 fileIndex=(i+projects.length)%projects.length;
 const [slug,name,cat,pic,intro]=projects[fileIndex];
 $('#sheetCount').textContent='0'+(fileIndex+1)+' / 07';
 $('#introCase').textContent=intro;
 $('#coverCase').classList.toggle('gameThumb',slug==='fifth');
 $('#caseGame').hidden=slug!=='fifth';
 const chosenImages=slug==='series'?['ep-trailer-2.jpg','ep-s5.jpg','ep-shot11.jpg']:[pic];
 $('#coverCase').innerHTML=chosenImages.map(img=>'<img alt="" src="'+ar+img+'">').join('')+'<span class="caseTitle"><small>0'+(fileIndex+1)+'　/　'+cat+'</small>'+name+'</span>';
 $('#coverCase').setAttribute('aria-label','查看'+name);
 $$('#archiveList button').forEach((el,k)=>el.classList.toggle('on',k===fileIndex));
}
$('#archiveList').innerHTML=projects.map((p,i)=>'<button id="project-'+(i+1)+'"><small>0'+(i+1)+'</small><b>'+p[1]+'</b><span>'+p[2]+'</span>'+icon('arrow')+'</button>').join('');
$$('#archiveList button').forEach((el,i)=>{
 el.onmouseenter=()=>{if(matchMedia('(min-width:851px) and (hover:hover)').matches)cover(i)};el.onfocus=()=>{if(el.matches(':focus-visible'))cover(i)};el.onclick=()=>openBook(i)
});
$('#prevSheet').onclick=()=>cover(fileIndex-1);$('#nextSheet').onclick=()=>cover(fileIndex+1);
$('#coverCase').onclick=$('#readCase').onclick=()=>openBook(fileIndex);
cover(0);
const pic=(f,desc='',fit='')=>'<button class="print '+fit+'" data-print="'+f+'" data-title="'+desc+'"><img loading="lazy" src="'+ar+f+'" alt="'+desc+'">'+(desc?'<span>'+desc+'</span>':'')+'</button>';
const group=(pairs,css='')=>'<div class="stills '+css+'">'+pairs.map(row=>pic(...row)).join('')+'</div>';
const titleBlock=(label,heading,detail)=>'<div class="caseHeading"><small>'+label+'</small><h3>'+heading+'</h3><p>'+detail+'</p></div>';
const preview=(key,caption,text)=>'<button class="poster" data-movie="archive/'+key+'" data-title="'+caption+'"><span class="imageBox"><img src="'+ar+key+'.jpg" alt="'+caption+'"><i>'+icon('play')+'</i></span><b>'+caption+'</b><small>'+text+'</small></button>';
const marks=arr=>'<div class="caseSteps">'+arr.map(([k,v],i)=>'<div><small>0'+(i+1)+'</small><h4>'+k+'</h4><p>'+v+'</p></div>').join('')+'</div>';
const tagIntro=(t,body)=>'<div class="featureIntro"><h3>'+t+'</h3><p>'+body+'</p></div>';
function brandCase(){
 return '<div class="brandGrid">'+preview('cyberpunk','赛博朋克风格片','00:47　/　把训练目标做成升级任务')+preview('subtract-world','减掉世界，加回自己','00:59　/　从城市噪声切到呼吸')+preview('day-start','在加伍磅的一天','01:00　/　签到、选择、挑战、结算')+preview('comic-opening','漫画片头','00:06　/　让教练和动作成为开场符号')+'</div>'+
 titleBlock('01　/　CREATIVE STRATEGY','多加五磅，少一点外界的声音。','对忙了一天的人来说，训练也许是一天里少有的、不必立刻回消息的时间。我用一支写实主片讲这个感受，再用游戏化体验、风格片和漫画片头，把同一句品牌主张放进不同的观看场景。')+
 marks([['视觉记忆','把 +5LBS 放进器械重量、升级提示与训练结算，让它随动作出现。'],['制作取舍','先统一人物、教练和场地，再逐镜生成。中文界面、遮挡转场、重量声效和标识放到后期。'],['下一轮验证','开头看三秒留存，中段看完播，结尾看咨询与预约。到店信息单独规划 15 秒短版。']])+
 titleBlock('02　/　PROCESS','三个制作现场','我会在生成前写清运动方向、角色参考和字幕留白。下面是旧项目保留的制作片段。')+
 group([['prompt-city-scene.png','城市气氛'],['prompt-gym-space.png','场馆与角色'],['prompt-shot-brief.png','镜头时长与动作']],'contain');
}
const seriesGroups=[
 ['北美首集','14 组镜头，先定一张脸。','首集从 S1E01 剧本开始，先用 15 秒亮相分镜确认人物，再拆情绪、景别与视线。选角时看脸和气质，剪到一起再检查动作方向和光线。',[
 ['ep-trailer-2','人物亮相'],['ep-trailer-1','夜场气氛'],['ep-shot4','夜戏'],['ep-shot11','情绪推进'],['ep-s2','场景定调'],['ep-s5','对话'],['ep-s7','主观视角'],['ep-s9','反应'],['ep-s13','舞台'],['ep-shot1','城市夜景'],['ep-j2','运动'],['ep-letter','片头'],['cast-ethan','Ethan 定版'],['cast-ethan2','空间参考'],['cast-liam','Liam 定版'],['cast-liam2','造型变体']]],
 ['16 集连载','一位角色，跨过第 85 到 100 集。','每集先拆剧情，分场景出图，再转为视频。回看片段时，先查这场戏里的人物关系，再和前一集的角色、服装、场景核对。',[['mumu-1','EP85'],['mumu-2','EP89'],['mumu-5','EP87'],['mumu-6','EP91'],['mumu-7','EP92'],['mumu-3','EP93'],['mumu-8','EP97'],['mumu-4','EP100']]],
 ['类型探索','同一种悬念，不同的视觉语言。','《灵探》用动态漫、音效与字幕组织节奏，《诡梦空间》用先导片验证悬疑气氛。《桃花》和其他类型测试则看服化道、场景与特效能否保持统一。',[['lt-ep1','灵探 01'],['lt-ep2','灵探 02'],['lt-ep4','灵探 04'],['lt-ep5','灵探 05'],['gm-1','诡梦空间'],['gm-2','诡梦空间 · 气氛'],['th-1','桃花 01'],['th-2','桃花 02'],['th-3','桃花 03'],['th-4','桃花 04'],['fx-1','法相出场'],['xx-1','动作调度'],['ss-1','兽世'],['trad-manga','动态漫'],['x749','749 类型测试'],['cmp-1','朝代视觉']]],
 ['品控记录','把主观判断写进审片表。','同一人物换了衣服，还能不能认出来？如果人物不动，镜头的景别和光线能不能讲清转折？我把这些问题写进提示词结构和短剧品控流程，也用它们指导创作者投稿。',[['xx-eng','剪辑轨道'],['gen-p1','角色迭代 01'],['gen-p2','角色迭代 02'],['gen-p3','生成记录'],['gen-r1','造型 A'],['gen-r2','造型 B'],['gen-simon','Simon'],['gen-emerson','Emerson'],['gen-leonardo','Leonardo'],['jt-2','室内光比'],['jt-7','情绪转折'],['jt-3','人物肖像'],['jt-5','人物状态'],['jt-9','职场调度'],['jt-15','镜面构图'],['jt-21','外景'],['jt-18','群像']]],
 ['实拍基础','学会在现场决定，回来才知道怎么选。','早期的品牌拍剪和剧情短片经验，后来也变成了我判断 AI 画面的依据。先看这个镜头在整条片子里承担什么，再判断它本身够不够好看。',[['trad-wly-1','五粮液全球行 · 西班牙'],['trad-wly-2','EFQM 全球大会'],['xuan-1','品牌宣传'],['duan-1','剧情短片']]]
];
function storyGrid(){
 return '<div class="sheetDesk"><div id="lightTable"></div><div class="sheetIndex"><p>先看开头有没有抓住人，再看中段如何推进，最后一帧能不能收住。点选一组，放大查看九个关键画面。</p><div id="sheetList"></div></div></div>';
}
const related={4:'xunfei-preview',5:'smart-preview',6:'simaqian-preview',7:'brain-preview',9:'knowledge-preview',10:'letters-preview'};
function initSheets(){
 const showSheet=i=>{
  const [f,n,m]=sheets[i];
  $('#lightTable').innerHTML=pic(f,n)+'<div class="actionrow"><span>'+m+'</span>'+(related[i]?'<button data-movie="archive/'+related[i]+'" data-title="'+n+' · 静音预览">▶　播放片段</button>':'')+'</div>';
  $$('#sheetList button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 };
 $('#sheetList').innerHTML=sheets.map(([,n],i)=>'<button><small>'+String(i+1).padStart(2,'0')+'</small>'+n+'</button>').join('');
 $$('#sheetList button').forEach((b,i)=>b.onclick=()=>showSheet(i));showSheet(4);
}
function financeCase(){
 return tagIntro('同一个观点，十种讲法。','在财经达人矩阵中，我参与热点共创和内容任务设计。机构提供观点，达人需要的是一个读者真正在问的问题。我把选题、创作框架和验收要求放到同一份任务里，给不同账号留下各自的讲法。')+
 group([['sb-1.jpg','品牌开场'],['sb-10.jpg','选题与奖励'],['sb-14.jpg','脚本制作流程'],['sb-19.jpg','内容团队'],['sb-3.1.jpg','价值主张'],['sb-6.jpg','行业痛点']],'wide')+
 titleBlock('01　/　EDITORIAL WORKFLOW','从一个热点到一份任务','例如，拿 AI 算力需求作起点，拆到存储芯片与产业链，再区分哪些是可核对的事实，哪些只是观点。创作者拿到的是问题、依据和表达边界。')+
 marks([['选题与分派','交叉看平台热榜、机构观点和外部样本。按账号人设、受众和平台选择角度。'],['脚本与验收','AI 协助提取信息和起草口播。我核对观点一致性、品牌元素、风险表达与达人语气。'],['分发与复盘','分开处理视频号、抖音和小红书。回看评论、社群承接和达人反馈，更新风格卡和选题库。']])+
 '<div class="actionrow"><button data-movie="archive/smart-preview" data-title="财经内容 · 静音样片">▶　财经 IP 样片</button><button data-movie="archive/simaqian-preview" data-title="司马迁 · 静音样片">▶　司马迁财经短片</button><button data-jump="optimization">查看投放复盘 ↗</button></div>';
}
function villageCase(){
 return '<div class="gameTop"><img src="'+ar+village+'village-hero.png" alt="出生点：村落"><div><small>8 个节点　/　16 段影像　/　5 个变量</small><h3>当时的她，能看到哪几条路？</h3><p>我把真实经历改编成可探索的网页档案。角色、时间和地点经过调整。玩家先看到当时能得到的信息，再读选择的代价，最后打开原始存档。</p><a target="_blank" rel="noopener" href="'+ar+'village/index.html">进入可玩原型　↗</a><small>建议用横屏或电脑浏览器</small></div></div>'+
 marks([['可见地图','家庭资源、地理位置和信息差决定起点。未被看见的路线，不能直接选择。'],['风险预览','在考虑路线时，显示时间、金钱、关系、信息差和心理耗损。'],['原始存档','呈现她当时的犹豫与实际选择，保留得到的能力，也保留付出的代价。']])+
 group([['01-education.png','教育之门'],['02-safehouse.png','支持网络'],['03-family-risk.png','家庭风险'],['04-shared-map.png','共享地图'],['05-window.png','机会窗口'],['06-organization.png','进入组织'],['07-creator.png','创作者档案']].map(([f,d])=>[village+f,d]),'wide');
}
function mirrorCase(){
 return tagIntro('这一次的理解，能留下来吗？','如果每次打开对话都得从头讲起，陪伴很难持续。我把用户路径拆成输入、记忆、对话和行动。系统可以提出一种解释，也要让人有机会说“这不是我的意思”。')+
 '<div class="phones">'+[['../mirrorpath-app-home.png','01　进入灵镜'],['mirrorpath-app-diary-screen.png','02　记录当天的事'],['../mirrorpath-app-mentor.png','03　向导师提问'],['../mirrorpath-app-path.png','04　探索下一步']].map(a=>pic(...a)).join('')+'</div>'+
 '<div class="actionrow"><button data-jump="mind">进入我实际使用的 Obsidian 自我模型 ↗</button></div>'+
 titleBlock('02　/　VIBE CODING','让原型能被人试用','MirrorPath 是交互方案。另一边，我用 Codex 与 Claude Code 把产品概念、页面和个人工作流做成能实际点开的演示。下方保留旧站收录的两段网页演示。')+
 group([['echoes-showcase-web.gif','Echoes · 网页演示'],['vibe-coding-parallel-demo.gif','Parallel · 网页动效示例']],'double');
}
function fifthCase(){
 return '<div class="gameTop fifthTop"><button class="keyArt" data-movie="archive/fifth/preview" data-title="新生·第五声 · 实机预览"><img src="'+ar+'fifth/public-desktop-start.jpg" alt="新生·第五声主界面"><span class="watch">'+icon('play')+'实机预览　00:30</span></button><div><small>THE FIFTH VOICE　/　单人 · 六种结局</small><h3>把观众放到接应站。</h3><p>我把短片《新生》改编成一场调查。玩家先听见求救，再从声音、现场和队员档案里找证据。最后一次选择要由玩家做。</p><div class="playLinks"><a href="'+liveFifth+'" target="_blank" rel="noopener">在线试玩　↗</a><a href="'+ar+'fifth/index.html" target="_blank" rel="noopener">离线试玩　↗</a></div><small>建议戴耳机。两种版本各自保存进度。</small></div></div>'+
 marks([['听出差异','拖动频谱，把两次呼叫放在一起听。静音时也能查看波形和敲击标记。'],['从场景取证','切换车内视角，查看物品与坐标。再把一路收集的证据和队员的说法相互核对。'],['保留分歧','接通地下站点后，玩家要决定相信谁。收集结局后可以回到分歧点，试另一种判断。']])+
 group([['fifth/public-desktop-radio.jpg','01　调频与声纹'],['fifth/search.jpg','02　现场调查'],['fifth/power.jpg','03　地下站点']],'wide')+
 titleBlock('04　/　FROM FILM TO GAME','同一个人，换一种观看方式。','从原片中提取四名队员的形象和部分台词，对 118 帧人物做抠像处理，再与游戏背景合成。调查故事、线索和分支结局为游戏重新编写。点击队员档案，玩家可以回听她们的原声。')+
 '<div class="fifthDevices">'+pic('fifth/journal.jpg','调查记录')+pic('fifth/public-phone-start.jpg','移动端 · 标题页')+pic('fifth/public-phone-radio.jpg','移动端 · 调频')+'</div>';
}
const renders=[fifthCase,brandCase,()=>'<div id="seriesFilters" class="tabs"></div><div id="seriesContent"></div>',()=>'<div class="actionrow sheetButtons"><button data-movie="archive/aigc-highlight-reel" data-title="历年选映 · 47 秒静音混剪">▶　历年混剪　00:47</button><button data-movie="archive/flova-preview" data-title="人物短片 · 静音预览">▶　人物短片</button></div>'+storyGrid(),financeCase,villageCase,mirrorCase];
function openBook(i){
 stopOthers(null);cover(i);const [slug,name,cat,picname,intro,role]=projects[fileIndex];
 $('#bookName').textContent='0'+(fileIndex+1)+' / 07　'+cat;
 bookBody.innerHTML='<div class="bookHead"><div><small>SHI GENJIE　/　'+role+'</small><h2>'+name+'</h2></div><p>'+intro+'</p></div>'+renders[fileIndex]()+'<button class="endNext">下一项　/　'+projects[(fileIndex+1)%projects.length][1]+'　→</button>';
 if(slug==='series')tabs('#seriesFilters',seriesGroups.map(a=>a[0]),j=>{const [key,h,p,photos]=seriesGroups[j];$('#seriesContent').innerHTML=tagIntro(h,p)+group(photos.map(([src,desc])=>[src+'.jpg',desc]),'seriesGrid series'+j)});
 if(slug==='storyboard')initSheets();
 $('.endNext').onclick=()=>openBook(fileIndex+1);
 if(!book.open)book.showModal();
 if(location.hash.startsWith('#project-')&&location.hash!=='#project-'+(fileIndex+1))history.replaceState(null,'','#project-'+(fileIndex+1));
 book.scrollTop=0;$('#bookClose').focus({preventScroll:true});
}
$('#bookClose').onclick=$('#bookX').onclick=()=>book.close();
$('#bookPrev').onclick=()=>openBook(fileIndex-1);
$('#bookNext').onclick=()=>openBook(fileIndex+1);
book.addEventListener('click',e=>{
 const item=e.target.closest('[data-print]'),jump=e.target.closest('[data-jump]');
 if(item){show(item.dataset.title,'<img alt="'+item.dataset.title+'" src="'+ar+item.dataset.print+'">');viewBody.firstChild.onclick=()=>viewBody.firstChild.classList.toggle('zoom')}
 if(jump){book.close();let key=jump.dataset.jump;switches[key]();location.hash=key;$('#'+key).closest('section').scrollIntoView()}
});
$('#mirror').onclick=()=>openBook(projects.findIndex(row=>row[0]==='mirror'));
function projectLink(){
 const m=location.hash.match(/^#project-([1-7])$/);
 if(m){$('#projects').scrollIntoView();openBook(Number(m[1])-1)}
 else if(location.hash==='#fifth'){$('#projects').scrollIntoView();openBook(0)}
 else if(book.open&&location.hash!=='#projects'){book.close()}
}
addEventListener('hashchange',projectLink);
book.addEventListener('close',()=>{if(location.hash.startsWith('#project-')||location.hash==='#fifth')history.replaceState(null,'','#projects')});
projectLink();
for(const [id,items] of menuGroups){
 const buttons=$$(id+' button');
 buttons.forEach((b,j)=>{
  b.setAttribute('aria-controls',items[j][0]);
  b.addEventListener('click',()=>{history.replaceState(null,'','#'+items[j][0])});
 });
}


// 使用创作端原型的标准服务数据，按原型规则显示到半分钟。
(()=>{
 const ranges = [
   [ [[1.1,3.6],[2.5,5.4],[3.7,11.3]], [[2.7,6.0],[5.7,14.8],[9.5,36.7]] ],
   [ [[3.2,8.5],[6.3,6.5],[12.3,14.1]], [[8.1,29.6],[23.3,24.3],[45.4,48.5]] ]
 ];
 const options = [['genInput','输入',['图生视频','文生视频']],['genSize','画质',['480p 预览','768p 高清']],['genMode','模式',['快速生成','精细生成']],['genLength','片长',['5 秒','10 秒','15 秒']]];
 const preset=[0,1,0,0];let state=[...preset];
 const update=(adjusted=false)=>{
  options.forEach(([id,label,opts],j)=>{
   $$('#'+id+' button').forEach((el,k)=>{
    el.setAttribute('aria-pressed',String(state[j]===k));
    el.disabled=(j===3 && k===2 && state[0]===0);
    el.title=el.disabled?'图片参考最长 10 秒':'';
   })
  });
  const [input,size,mode,length]=state;
  const [lo,hi]=ranges[size][mode][length].map(x=>Math.round(x*2)/2);
  $('#etaMinutes').innerHTML=(lo===hi?lo:lo+'–'+hi)+' <small>分钟</small>';
  const why=adjusted?'已切换为图生视频，片长从 15 秒调至 10 秒。':input?'文生视频可选到 15 秒。':'有图片参考时最长 10 秒。';
  const advice=hi>15?'建议先用快速模式确认动作，再出精细版。':hi>7?'如果只想试动作，可以缩短片长或降低画质。':'适合连续试稿，先看人物动作和视线。';
  $('#etaAction').textContent=why+advice;
 };
 options.forEach(([id,label,opts],j)=>{
   const el=$('#'+id);
   el.innerHTML='<span>'+label+'</span>'+opts.map(s=>'<button type="button">'+s+'</button>').join('');
   el.querySelectorAll('button').forEach((b,k)=>b.onclick=()=>{
    state[j]=k;const adjusted=state[0]===0&&state[3]===2;
    if(adjusted)state[3]=1;
    update(adjusted)
   });
 });
 $('#studioReset').onclick=()=>{state=[...preset];update()};
 update()
})();


// 仅用虚构回复展示工作台的判断规则，演示不采集信息，也不外发消息。
(()=>{
 const lines=[
 ['短剧','接一段对手戏，上一条里两个人都看向同一边了。','带来一组正反打，同一张人物参考分两次生成。验收时先对视线，再看造型。','有哪些镜头经常要重做？正反打时，人物视线容易跑偏吗？'],
 ['电商','拍一条商品展示，推近以后瓶身上的图案会变。','拿同一张商品图做一段推近。把首帧和最后一帧并排，核对轮廓、标签和材质。','有商品图或成片可以对照吗？最需要保留的是包装、材质还是文字？'],
 ['动画','角色一转身，发型和衣服的颜色就变了。','选一张角色设定和一条转身参考，先做五秒。逐帧看轮廓、发色和衣料是否稳定。','最近最难控制的是角色造型还是动作？能带一个出错的片段来吗？']
 ];
 let who=0,reply=0;
 function display(){
  const item=lines[who];
  const options=[
    ['这周可以试。我想'+(who===2?'解决一个问题。':'')+item[1],'安排体验',item[2],2],
    ['有兴趣。最近还没定项目，可以先看看怎么用吗？','补充需求',item[3],1],
    ['目前的工具够用，这次先不用了，谢谢。','暂停跟进','记录本次意愿，停止邀约。以后有新任务并且对方主动提出需要时再继续。',-1]
  ];
  const [msg,label,next,idx]=options[reply];
  $('#sigQuote').textContent='“'+msg+'”';$('#sigState').textContent=label;$('#sigNext').textContent=next;
  $('#sigNodes').innerHTML=['已回复','确认需求','预约体验','返回反馈'].map((l,i)=>'<span class="'+(i===idx?'active':i<idx||i===0?'past':'')+'">'+l+'</span>').join('');
 }
 tabs('#sigWho',lines.map(l=>l[0]),i=>{who=i;display()});
 tabs('#sigReply',['有项目','想了解','暂无需求'],i=>{reply=i;display()});
 $('#vibeLab').onclick=()=>$('#labDemo').click();
 $('#vibeGame').onclick=()=>openBook(0);
 $('#vibeFlow').onclick=()=>show('网页动效示例　/　Parallel','<img alt="旧版作品集收录的 Parallel 网页动效示例" src="media/archive/vibe-coding-parallel-demo.gif">');
})();
