"use strict";
const $ = q => document.querySelector(q);
const $$ = q => [...document.querySelectorAll(q)];
const menu = $(".menu");
function toggleNav(open){
  $("nav").classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "关闭导航" : "打开导航");
}
menu.onclick = () => toggleNav(!$("nav").classList.contains("open"));
document.addEventListener("click", e => { if(!menu.contains(e.target)) toggleNav(false) });
document.addEventListener("keydown", e => {
  if(e.key==="Escape" && $("nav").classList.contains("open")){toggleNav(false);menu.focus()}
});
const links = $$("nav a");
function scrollSpy(){
  const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5;
  const active=bottom?links.at(-1):links.filter(link=>$(link.hash).getBoundingClientRect().top<=window.innerHeight*.33).pop() || links[0];
  for(const a of links) if(a===active)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current");
}
addEventListener("scroll", scrollSpy, {passive:true});
addEventListener("resize", scrollSpy);
scrollSpy();

const notes = [
  "南门出发，经剑阁牌坊和姜维神像到关楼，原路返回。",
  "返程车 14:28 开，预留 45 分钟进站，13:43 前到站。",
  "预留接驳和步行时间，10:36 起步，建议最晚 11:26 往回走。",
  "按轻装往返准备防滑鞋、饮水、路餐和防风外层，逐项勾选。"
];
const steps = $$(".step");
let index=0;
function setStep(n){
  index=(n+steps.length)%steps.length;
  steps.forEach((el,i)=>{
    el.setAttribute("aria-pressed",String(i===index));
    el.classList.toggle("chosen",i===index);
  });
  const img=$("#screen");
  img.src="assets/step-"+index+".png";
  img.alt="剑门关 · "+steps[index].querySelector("b").textContent;
  $("#page-no").textContent="0"+(index+1)+" / 04";
  $("#explain").textContent=notes[index];
}
steps.forEach((el,i)=>el.onclick=()=>{
  setStep(i);
  if (matchMedia("(max-width:760px)").matches && $(".preview").getBoundingClientRect().bottom>innerHeight) {
    $(".preview").scrollIntoView({block:"center"});
  }
});
$(".back").onclick=()=>setStep(index-1);
$(".forward").onclick=()=>setStep(index+1);
const box=$("dialog"),movie=$("video"),zoom=$("#zoom");
const info=$("#play-status");
function videoHint(msg) {
  info.textContent=msg;
  info.hidden=!msg;
}
movie.onplaying=()=>videoHint("");
movie.oncanplay=()=>videoHint("");
movie.onseeked=()=>videoHint("");
movie.onwaiting=()=>{if(box.open && !movie.hidden)videoHint("正在缓冲…")};
movie.onseeking=()=>{if(box.open && !movie.hidden)videoHint("正在加载画面…")};
movie.onerror=()=>{if(box.open && !movie.hidden && movie.hasAttribute("src"))videoHint("播放中断，请关闭后重试。")};
const movies={hike:"山行记 · 剑门关案例回放",dms:"驾驶员状态监测与预警 · 功能导览",junction:"重庆黄桷湾立交 · 仿真实录"};
$$("[data-movie]").forEach(el=>el.onclick=e=>{
  if(!box.showModal || e.ctrlKey || e.metaKey || e.shiftKey)return;
  e.preventDefault();
  $("#media-title").textContent=movies[el.dataset.movie];
  movie.hidden=false;
  videoHint("正在加载演示…");
  movie.poster=el.dataset.movie==="hike"?"assets/hero.webp":"assets/"+el.dataset.movie+".webp";
  movie.src=el.href;
  movie.setAttribute("aria-label",movies[el.dataset.movie]);
  box.showModal();
  movie.play().catch(()=>{});
});
$(".phone").onclick=()=>{
  zoom.src=$("#screen").src;
  zoom.alt=$("#screen").alt;
  $("#media-title").textContent=zoom.alt;
  zoom.hidden=false;box.showModal();
};
box.addEventListener("click",e=>{
  if(e.target!==box)return;
  const rect=box.getBoundingClientRect();
  if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)box.close();
});
$(".close").onclick=()=>box.close();
box.addEventListener("close",()=>{
  videoHint("");movie.pause();movie.removeAttribute("src");movie.load();movie.hidden=true;
  zoom.hidden=true;zoom.removeAttribute("src");
});
const original="从南门出发，经剑阁牌坊、姜维神像，抵达关楼。";
function inOrder(labels,text){
  let cursor=0;
  for(const s of labels){
    const pos=text.indexOf(s,cursor);
    if(pos<0)return false;
    cursor=pos+s.length;
  }
  return true;
}
$(".swap").onclick=()=>{
  const points=$("#points");
  points.insertBefore(points.children[2],points.children[1]);
  const ok=inOrder($$("#points span").map(el=>el.textContent),original);
  $("#outcome").classList.toggle("invalid",!ok);
  $("#outcome").textContent=ok?"通过 · 4 个路标依次出现在原文里":"未通过 · 姜维神像之后找不到剑阁牌坊";
  $(".swap span").textContent=ok?"交换中间两站":"恢复原顺序";
};
let startPoint, moved = false;
const phone=$(".phone");
phone.addEventListener("touchstart", e=>{
  moved=false;
  startPoint=e.touches.length===1 ? e.touches[0] : null;
},{passive:true});
phone.addEventListener("touchend", e=>{
  if(!startPoint || e.touches.length)return;
  const dx=e.changedTouches[0].clientX-startPoint.clientX;
  const dy=e.changedTouches[0].clientY-startPoint.clientY;
  startPoint=null;
  if(Math.abs(dx)>42 && Math.abs(dx)>1.4*Math.abs(dy)){
    moved=true;
    setStep(index+(dx<0?1:-1));
    setTimeout(()=>{moved=false},400);
  }
},{passive:true});
phone.addEventListener("click",e=>{if(moved)e.stopImmediatePropagation()},true);
