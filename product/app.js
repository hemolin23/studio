'use strict';
(()=>{
const first=(s,root=document)=>root.querySelector(s);
const many=(s,root=document)=>[...root.querySelectorAll(s)];
const menu=first('#menu');
if(location.protocol==='file:'){
 const download=first('.download');
 download.removeAttribute('download');download.setAttribute('aria-label','打开产品作品集 PDF');download.querySelector('span').textContent='↗';
}
function openMenu(on){
 menu.setAttribute('aria-expanded',String(on));first('#navigation').classList.toggle('open',on);
}
menu.onclick=()=>openMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))openMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){openMenu(false);menu.focus()}});
const navLinks=many('nav a[data-section]');
function active(){
 let current=navLinks.filter(a=>a.hash&&document.getElementById(a.hash.slice(1))?.getBoundingClientRect().top<innerHeight*.36).at(-1);
 navLinks.forEach(a=>{if(a===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
window.addEventListener('scroll',active,{passive:true});active();
function group(buttons,change,initial=0){
 function show(i){
  buttons.forEach((el,j)=>el.setAttribute('aria-pressed',String(j===i)));
  change(i);
 }
 buttons.forEach((el,i)=>{
  el.onclick=()=>show(i);
  el.addEventListener('keydown',e=>{
   let next=({ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:buttons.length-1})[e.key];if(next===undefined)return;
   e.preventDefault();next=(next+buttons.length)%buttons.length;buttons[next].focus({preventScroll:true});show(next);
  });
 });
 show(initial);return show;
}
many('[data-switch]').forEach(el=>{
 const panels=many('[data-panel]',el),buttons=many('button[data-view]',el);
 const choose=group(buttons,i=>panels.forEach((panel,j)=>panel.hidden=j!==i));
 const hash=()=>{const i=buttons.findIndex(b=>b.dataset.view===location.hash.slice(1));if(i>=0){choose(i);el.scrollIntoView({block:'center'})}};
 hash();addEventListener('hashchange',hash);
});
const setups={
 station(el,q,a){
  let stage=0,mode=0;
  function render(){
   const description=[
    ['本地试镜 · 固定参数，多次调整','素材留在本机。先看回头的时机，再决定是否精修。'],
    ['云端精修 · 先确认素材授权','确认授权后才模拟转交。保留原始素材和本地版本。']
   ];
   const [heading,copy]=[
    description[mode],
    ['07 · 已排队',mode?'云端队列已登记，可按编号查询。':'本机队列已登记，等待空闲算力。'],
    ['07 · 正在生成','首帧、时长和上一轮配置都保留在这条任务里。'],
    ['07 · 等待验收','请核对人物、视线和落点，再判断能否接到下一镜。']
   ][stage];
   q('[data-h]').textContent=heading;q('[data-p]').textContent=copy;
   q('[data-run]').textContent=[mode?'模拟授权 →':'模拟提交 →','开始生成 →','取回结果 →','重置任务 ↺'][stage];
   a('.shot-step span').forEach((span,i)=>{span.classList.toggle('reached',i<=stage);span.classList.toggle('now',i===stage)});
   q('.shot-step i').style.setProperty('--progress',stage/3*100+'%');
   q('.shot-tag').innerHTML='<i></i> '+(mode?'CLOUD':'LOCAL')+'　/　SHOT 07';
  }
  q('[data-run]').onclick=()=>{stage=(stage+1)%4;render()};
  group(a('.switch button'),i=>{mode=i;stage=0;render()});
 },
 agent(el,q,a){
  const examples=[
   ['最近总在想，智能体真的让我少做了事吗？','先保留为疑问','这是一段思考，没给出执行意图或时间。','可以研究什么？','比较两种推荐频率下，我需要手动复核多少次。','保留为问题','已存入待研究的问题。没有创建任务。'],
   ['收藏了一篇文章，讨论多个智能体如何交换信息。','关联到已有问题','收藏说明可能相关，还不能确定你准备采取行动。','建议补一条证据','先查有没有重复资料，再判断它能否解释人工复核的负担。','关联资料','已关联到研究问题。没有创建任务。'],
   ['明天下午，我要复查上周十条推荐，标出无关的内容。','识别到明确计划','有时间、动作和对象。先生成候选，等待你确认。','建议下一步','整理十条推荐，逐条标记相关性。原始日记不会交给执行角色。','确认任务','已加入模拟任务池。没有调用外部服务。']
  ];
  let index=0;
  const ack=q('[data-receipt]'),yes=q('[data-ok]'),no=q('[data-no]');
  function render(i){
   index=i;
   ['input','class','reason','action','why'].forEach((k,j)=>q('[data-'+k+']').textContent=examples[i][j]);
   yes.textContent=examples[i][5];yes.disabled=no.disabled=false;
   ack.textContent='演示文本为虚构示例，选择只在本页生效。';
  }
  function decide(accept){
   ack.textContent=accept?examples[index][6]:'已忽略这条建议。保留原文，不追加待办或追问。';
   yes.disabled=no.disabled=true;
  }
  yes.onclick=()=>decide(true);no.onclick=()=>decide(false);q('[data-reset]').onclick=()=>render(index);
  group(a('.switch button'),render);
 },
 frame(el,q){
  const goal=q('[data-goal]'),input=q('[data-first]'),fix=q('[data-fix]');
  const notes=[
   [['起点冲突','“摘下”已经完成。换成眼镜仍在脸上的一帧，或从举起眼镜开始。','保留首帧，改动作 →',1,0],['可以试镜','动作起点成立。再看手从哪侧靠近，眼镜落在哪只手里。','恢复原始冲突 ↺',0,0],['缺少开头','若要看到完整过程，让第一帧回到手尚未接触镜腿时。','假设眼镜仍戴着 →',0,1]],
   [['可以试镜','首帧与接续动作匹配。对照上一镜的握法与视线，确认动作连续。','恢复原始冲突 ↺',0,0],['衔接冲突','上一镜已经摘下眼镜。换成手握镜腿的首帧再继续。','假设眼镜在手中 →',1,0],['衔接未完成','先接完取下眼镜的动作，再举起。也可换到动作结束的帧。','假设眼镜在手中 →',1,0]]
  ];
  function draw(){
   const [flag,copy,label,g,f]=notes[goal.selectedIndex][input.selectedIndex];
   q('[data-status]').textContent=flag;q('[data-advice]').textContent=copy;fix.textContent=label;
   q('.frame-output').classList.toggle('pass',flag==='可以试镜');
   fix.onclick=()=>{goal.selectedIndex=g;input.selectedIndex=f;draw()};
  }
  input.onchange=goal.onchange=draw;draw();
 },
 timer(el,q,a){
  group(a('.switch button'),i=>{
   const values=[['BF16',352,125.6],['FP8',576,93.7]];
   const totals=values.map(([name,wait,run])=>run+(i?0:wait)),max=Math.max(...totals);
   const diff=totals[1]-totals[0];
   q('[data-value]').textContent=(diff>0?'+':'−')+Math.abs(diff).toFixed(1);
   q('.graph-key span').hidden=!!i;
   q('.timebars').innerHTML=values.map(([name,wait,run],n)=>'<div><b>'+name+'</b><span>'+(i?'':wait+' + '+run+' = ')+'</span><strong>'+totals[n].toFixed(1)+' s</strong></div><div class="total-track" aria-hidden="true"><i style="width:'+(i?0:100*wait/max)+'%"></i><i style="width:'+100*run/max+'%"></i></div>').join('');
   q('[data-explain]').textContent=i?'只看生成，FP8 这次快了 31.9 秒。切回含排队，看创作者实际等了多久。':'FP8 生成快了 31.9 秒，排队却多花 224 秒。两段相加，晚了 192.1 秒。';
  });
 },
 radar(el,q){
  const [data,missing]=[{"AI教程":[0.009,0.0099,0.0174,0.0274,0.0858,0.1529,0.2055,0.2366,0.2692,0.5558,0.9176,0.9348,1.2947,1.9441,4.5961],"文学":[0.0125,0.219,0.2801,0.326,0.3441,0.4735,0.5511,0.7436,0.863,1.8124],"电影":[0.005,0.0376,0.0778,0.1022,0.1115,0.1309,0.2231,0.2314,0.2519,0.2871,0.3196,0.335,0.4368,0.4705,0.9318,1.0755,1.1824,1.325,1.4533,1.7584,2.9652],"知识":[0.0045,0.0083,0.0094,0.0095,0.011,0.0152,0.0234,0.0292,0.0459,0.0521,0.0743,0.0831,0.0859,0.0965,0.11,0.1172,0.1382,0.1467,0.1482,0.1793,0.201,0.2134,0.2282,0.2564,0.2672,0.2718,0.3243,0.3597,0.3886,0.4553,0.5059,0.5133,0.5517,0.5688,0.6042,0.6299,0.7027,0.738,0.8074,0.8177,0.9217,1.1192,1.1219,1.159,1.2757,1.5412,1.5791,1.5981,1.68,1.7889,1.9082,2.9989,3.3085,7.4425,7.6146,9.0487,18.0825],"财经":[0.0306,0.0412,0.067,0.0698,0.0959,0.126,0.1282,0.1993,0.2121,0.221,0.2613,0.2798,0.2947,0.3182,0.3971,0.422,0.4448,0.445,0.459,0.48,0.5317,0.5343,0.5383,0.5595,0.5972,0.6009,0.6114,0.6477,0.6965,0.7144,0.8765,0.8818,0.9576,1.0231,1.161,1.1923,1.2459,1.3028,1.4048,1.4821,2.0493,2.1775,2.3004,2.398,2.6477,3.8413,4.0354],"软件":[0.016,0.15,0.35,0.35,0.55,0.65,0.7,1.15,6.0418]},{"知识":5}];
  const rows=Object.entries(data).map(([topic,values])=>{
   const row=document.createElement('div'),skip=missing[topic]||0;
   row.innerHTML='<span>'+topic+'</span><div aria-hidden="true">'+'<i></i>'.repeat(values.length)+'<i class="empty"></i>'.repeat(skip)+'</div><small></small>';
   q('.dot-data').append(row);
   return {values,skip,dots:many('i',row),caption:first('small',row)};
  });
  const slider=q('input');
  function draw(){
   const gate=Number(slider.value);let total=0;
   q('output').textContent=gate.toFixed(1)+'×';slider.setAttribute('aria-valuetext',gate.toFixed(1)+' 倍');
   rows.forEach(({values,skip,dots,caption})=>{
    let passed=0;
    values.forEach((v,i)=>{const hit=v>=gate;dots[i].classList.toggle('include',hit);passed+=Number(hit)});
    caption.textContent=passed+' / '+(values.length+skip);total+=passed;
   });
   q('[data-total]').textContent=total;
  }
  slider.oninput=draw;draw();
 },
 recovery(el,q){
  const parts=[
   ['07 · 状态未知','刷新后看不到第 07 镜。保留输入和编号，先查它是否仍在运行。','查原任务 →'],
   ['07 · 已确认超时','确认原任务失败。只重试这一条，其他分镜保持原状。','原参数重试 →'],
   ['07-R1 · 排队中','保留首帧、提示词和时长。新任务可以追溯到 07。','模拟取回 →'],
   ['07-R1 · 待验收','结果已取回。请创作者独立打开、播放并确认这一镜可用。','重看演示 ↺']
  ];
  let i=0;
  function draw(){const [job,copy,button]=parts[i];q('[data-job]').textContent=job;q('[data-result]').textContent=copy;q('[data-next]').textContent=button}
  q('.reset').onclick=()=>{i=0;draw()};q('[data-next]').onclick=()=>{i=(i+1)%parts.length;draw()};draw();
 },
 priority(el,q,a){
  const info=[
 ['成片可交付',8,'先定验收线','字错一处，整条商品片就要重做。','画面够漂亮，包装上的字却变了。我先把标签、产品结构、人物外形列为逐镜核对项。','固定同一套素材复测，分别记录能直接交付、能局部修正、必须重做的镜头。'],
 ['稳定与恢复',5,'优先保障生产','刷新页面，上一条还在吗？','中断后看不到结果，创作者无法判断是否还要等。先保住原任务和已有产物，再允许单镜重试。','分别模拟断线与超时。检查刷新后能否找回、重试是否只生成一个新任务。'],
 ['等待可预期',5,'先分清当前阶段','还来得及再试一条吗？','相同的生成耗时，排队可能完全不同。分开展示队列和生成，避免给出失真的精确倒计时。','在不同负载下记录排队和生成耗时，观察误判失败、重复提交和主动放弃。'],
 ['提示词遵循',5,'先分开验证变量','没做对动作，还是第一帧就错了？','先看首帧是否给了动作发生的空间。固定人物、景别和模型，每轮只换一句动作要求。','按起点、执行和落点逐项核对。对照失败镜头，确定要改提示、首帧还是模型。'],
 ['失败说明',4,'先让用户知道怎么继续','一句“生成失败”，还不够。','输入冲突、运行超时和结果取回失败，下一步各不相同。提示里给出可执行的操作。','请创作者不借助客服，判断该改输入、查状态，还是重新取回已有文件。'],
 ['批量队列',2,'先小规模试用','一组分镜，能少守多久？','把重复提交多的团队单独找出来。先做一组分镜的队列与单镜重试，再决定是否扩展无人值守。','同一批素材对比手动和队列操作，记录人工介入次数、漏片与返工。'],
 ['角色素材库',1,'先查复用频率','重复上传，值得单做一个库吗？','先观察同一角色在几个项目中出现，试着把最近用过的素材放在手边。','记录重复上传和误选版本的次数。只有跨项目复用稳定出现，再讨论独立资产库。']
];
  q('.issue-rows').innerHTML=info.map(([label,num])=>'<button><span>'+label+'</span><span aria-hidden="true">'+'<i class="hit"></i>'.repeat(num)+'<i></i>'.repeat(10-num)+'</span><b>'+num+'/10</b></button>').join('');
  group(a('.issue-rows button'),i=>{
   const [label,n,tag,h,p,k]=info[i];
   q('.issue-notes').innerHTML='<small>'+tag+'</small><h4>'+h+'</h4><p>'+p+'</p><b>验证方法</b><p>'+k+'</p>';
  });
 },
 copy(el,q,a){
  const scripts=[
 ['今天还能再试一镜吗？','从导演等结果的空档切入，拆开排队和生成。','我只想让她慢一点回头。再试一次，今晚还能交片吗？',['“本地生成不用等”','改为比较同一镜从提交到取回的完整时间。']],
 ['这台工作站值不值得买？','把比较单位从一次生成换成一条可交付镜头。','同一条商品片，出了十版只用了两版。你会把成本除以几？',['“本地一定更便宜”','补上使用频率、设备分摊和返工条件，再由人复核。']]
];
  group(a('.switch button'),i=>{
   const s=scripts[i];q('.script').innerHTML=['选题','策略','文案','审核','人工终审'].map((t,j)=>'<div><b>0'+(j+1)+'　'+t+'</b><p>'+(j===4?'核对证据、表达边界与账号语气，确认后才交付。':j===3?'<del>'+s[j][0]+'</del> '+s[j][1]:s[j])+'</p></div>').join('');
  });
 },
 architecture(el,q,a){
 const nodes=[
 ['资料保留在来源里','日记、项目文档、收藏和明确指令有不同用途。','为每条材料保留来源类型和时间。对外研究只使用确认过的问题，不转发整段日记。'],
 ['让相同信息只出现一次','相同的收藏和资料可能从几个入口重复进来。','用来源标识和链接合并重复证据。保留历史版本，刷新时不覆盖用户的手动修改。'],
 ['把观察和解释分开','某次行为可以解释当时的选择，未必能预测下一次。','保留观察、推断、适用条件和反例。允许撤回推断，回到原始观察。'],
 ['疑问、资料、计划分别处理','“是不是该研究一下”带有动词，却没有确定的执行时间。','识别意图和不确定性。问题留在研究候选，计划待人确认，情绪不自动进入待办。'],
 ['带着问题找材料','给研究角色一个已确认的问题、相关关键词和允许使用的来源。','去重后保留支持与反对的材料。标记证据缺口，先判断资料能否回答问题。'],
 ['收下和开始做是两件事','可以先把临时建议存住，即使来源窗口发生变化也能找回。','认领、暂缓、执行各有状态。重复确认不重复派发，手动标记优先。'],
 ['画像需要能被反驳','把跨时间出现的行为和当下情境区分开。','把推断作为候选交还给本人。保留反例和修正理由，不把情绪直接当成长期偏好。'],
 ['下一步由人决定','把待研究问题、行动候选和证据放在同一处。','人可以保留、忽略、暂缓或接管。新资料到达时，已确认的决定仍有效。'],
 ['共享必要上下文','把同一问题拆给不同角色，可能节约搜索时间，也可能造成重复。','已有任务匹配和认领机制。下一步比较多角色与单角色的重复检索和人工复核时间。'],
 ['用反馈改变下一次建议','跳过一条材料，可能是暂时没空，不能直接推断为讨厌这个方向。','区分暂缓、无关和撤回。再次形成候选时检查历史，避免把已拒绝的内容重新推回去。']
 ];
 group(a('.tier button'),i=>{
  const [h,p,k]=nodes[i];q('.flow-details').innerHTML='<small>'+String(i+1).padStart(2,'0')+' / 10　·　'+(i===8?'验证中':'已用于个人流程')+'</small><h3>'+h+'</h3><p>'+p+'</p><b>处理方式</b><p>'+k+'</p>';
 },3);
},
signal(el,q,a){
 const plans=['带两句连续对白，对照两版视线和停顿，看看下一镜能不能接。','带一张可使用的商品图，试两种机位，先核对包装字样和结构。','带一套可复跑的配置，试着换台设备生成，记录首次遇到障碍的位置。'];
 const follow=[['等待反馈','只保留邀请草稿，由人确认是否发出。未回复不标成有意愿。'],['预约试镜','确认素材授权、可用时间和验收目标，单独登记试用进度。'],['暂缓','记录对方方便的时间，暂停本轮跟进。'],['停止跟进','不再生成后续邀约，保留拒绝状态。']];
 function update(){
  const [h,p]=follow[q('select').selectedIndex];q('.output').innerHTML='<b>'+h+'</b><p>'+p+'</p>';
 }
 group(a('.switch button'),i=>{q('[data-note]').textContent='建议场景　/　'+plans[i];update()});q('select').onchange=update;
},
issue(el,q,a){
 const boxes=a('input');
 function draw(){
  const n=boxes.filter(b=>b.checked).length;
  q('.output').innerHTML='<b>'+n+' / 4　'+(n===4?'资料齐全，等待复现':'补充缺少的信息')+'</b><p>'+(n===4?'请按同一条件刷新，核对任务是否可找回，再请用户播放验收。':'勾选已确认的信息。单凭“失败了”还无法区分生成、列表和文件取回问题。')+'</p>';
 }
 q('.reset').onclick=()=>{boxes.forEach(b=>b.checked=false);draw()};boxes.forEach(b=>b.onchange=draw);draw();
},
mirror(el,q,a){
 const memories=[['待确认　/　可能习惯先检查细节','下一次试镜前，可以提醒我快速看一眼第一帧。还需要更多场景验证。'],['反例　/　赶时间时我先交样片','修订为“时间允许时倾向先复核关键帧”。下次先问交付时间，再决定是否推荐完整检查。'],['已撤回　/　只保留原始观察','不再根据这一次经历主动推荐检查流程，等待新的证据。']];
 group(a('.switch button'),i=>{const [h,p]=memories[i];q('.output').innerHTML='<b>'+h+'</b><p>'+p+'</p>'});
},
cost(el,q,a){
 const inputs=a('input');
 function calc(){
  const [budget,count,used]=inputs.map(i=>i.valueAsNumber);
  let h,p;
  if(inputs.some(i=>!i.validity.valid||!Number.isFinite(i.valueAsNumber))||used>count){
   h='请检查输入';p='填写非负整数，生成条数至少为 1，可交付条数不能超过生成条数。';
  }else if(!used){
   h='还没有可交付镜头';p='没有可交付的结果，暂时不能计算每条可用镜头的成本。';
  }else{
   h=(budget/used).toFixed(2)+' 点 / 可交付镜头';p='按每次生成分摊为 '+(budget/count).toFixed(2)+' 点。当前可交付比例为 '+(used/count*100).toFixed(1)+'%。';
  }
  q('.output').innerHTML='<b>'+h+'</b><p>'+p+'</p>';
 }
 inputs.forEach(i=>i.oninput=calc);q('.reset').onclick=()=>{inputs.forEach(i=>i.value=i.defaultValue);calc()};calc();
},
trial(el,q){
 const data=[],form=q('form'),undo=q('[data-undo]'),save=q('[data-export]');
 function update(){
  undo.disabled=save.disabled=!data.length;
  const stats=['文字提醒','首帧预检'].map(key=>{
   const g=data.filter(x=>x.arm===key);
   return key+'　'+(g.length?g.length+' 条，首次可用 '+g.filter(x=>x.first==='可用').length+' 条，重跑 '+g.reduce((n,x)=>n+Number(x.runs),0)+' 次':'暂无记录');
  });
  q('[role="status"]').textContent=stats.join('　 /　 ');
 }
 form.onsubmit=e=>{
  e.preventDefault();
  const item=Object.fromEntries(new FormData(form));item.shot=item.shot.trim();
  if(!item.shot){form.elements.shot.focus();return}
  data.push(item);update();form.elements.shot.value='';form.elements.shot.focus();
 };
 undo.onclick=()=>{data.pop();update()};
 save.onclick=()=>{
  const labels=['条件','镜号','首次生成','误报','重跑次数','标记用时（秒）'];
  const str=[labels,...data.map(x=>[x.arm,x.shot,x.first,x.flag,x.runs,x.seconds])].map(row=>row.map(x=>{
   const cell=String(x).replace(/[\r\n\t]/g,' ').replace(/"/g,'""');
   return '"'+(/^[\s]*[=@+\-]/.test(cell)?"'":'')+cell+'"';
  }).join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob(['\uFEFF'+str],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');link.download='FrameCheck-试镜记录.csv';link.href=url;link.click();setTimeout(()=>URL.revokeObjectURL(url),1200);
 };
}
};
many('[data-unit]').forEach(el=>{
 const name=el.dataset.unit;
 if(!setups[name])throw Error('Unknown prototype: '+name);
 setups[name](el,s=>first(s,el),s=>many(s,el));
});
})();
