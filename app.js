const $=id=>document.getElementById(id);
const names=[["SIM-A","示例資產 A",124.8],["SIM-B","示例資產 B",68.35],["SIM-C","示例資產 C",212.4],["SIM-D","示例資產 D",35.72]];
let series=Array.from({length:60},(_,i)=>100+Math.sin(i/5)*5+i*.16+Math.sin(i*1.7)*1.8);
let state=JSON.parse(localStorage.getItem("qv3")||'{"cash":10000,"notes":[]}');
function fmt(n){return Number(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})}
function render(){ $("cash").textContent=fmt(state.cash);$("equity").textContent=fmt(state.cash);$("pnl").textContent=fmt(state.cash-10000);$("markets").innerHTML=names.map((x,i)=>{let v=x[2]*(1+Math.sin(Date.now()/90000+i)*.006);return `<div class="market"><small>${x[0]}</small><b>${x[1]}</b><strong>${fmt(v)}</strong><small>合成示例 · 非即時行情</small></div>`}).join("");draw();renderNotes()}
function draw(){let c=$("chart"),ctx=c.getContext("2d"),w=c.width=c.clientWidth*devicePixelRatio,h=c.height=180*devicePixelRatio;ctx.clearRect(0,0,w,h);let min=Math.min(...series),max=Math.max(...series);ctx.strokeStyle="#68a7ff";ctx.lineWidth=2*devicePixelRatio;ctx.beginPath();series.forEach((v,i)=>{let x=i/(series.length-1)*w,y=h-((v-min)/(max-min))*(h*.78)-h*.1;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke();ctx.strokeStyle="#30435f";ctx.lineWidth=devicePixelRatio;for(let j=1;j<4;j++){ctx.beginPath();ctx.moveTo(0,h*j/4);ctx.lineTo(w,h*j/4);ctx.stroke()}}
function save(){localStorage.setItem("qv3",JSON.stringify(state));render()}
function renderNotes(){$("notes").innerHTML=state.notes.map(n=>`<div class="note">${escapeHtml(n)}</div>`).join("")}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));b.classList.add("active");document.querySelectorAll(".panel").forEach(p=>p.classList.add("hidden"));$(b.dataset.tab).classList.remove("hidden")});
$("refresh").onclick=()=>{series=series.map((v,i)=>v+Math.sin(Date.now()/10000+i)*.2);render()};
["fast","slow","vol"].forEach(id=>$(id).oninput=()=>{$(id+"Out").textContent=id==="vol"?["低","中","高"][Number($(id).value)-1]:$(id).value});
$("analyze").onclick=()=>{let f=+$("fast").value,s=+$("slow").value,v=+$("vol").value;let mean=a=>a.reduce((x,y)=>x+y,0)/a.length;let a=mean(series.slice(-f)),b=mean(series.slice(-s));let label=a>b?"短期平均高於長期平均":a<b?"短期平均低於長期平均":"兩條平均接近";$("analysis").innerHTML=`<b>觀察結果：</b>${label}。<br>短週期平均：${a.toFixed(2)}；長週期平均：${b.toFixed(2)}。<br>波動設定：${["低","中","高"][v-1]}。<br><b>如何理解：</b>短週期較敏感，長週期較平滑。這只是對合成資料的描述，不代表方向預測或交易建議。`};
$("saveNote").onclick=()=>{let n=$("note").value.trim();if(!n)return;state.notes.unshift(n);$("note").value="";save()};
$("clear").onclick=()=>{if(confirm("確定清除所有本機學習筆記？")){state.notes=[];save()}};
render();window.addEventListener("resize",draw);