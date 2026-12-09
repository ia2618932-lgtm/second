const $=id=>document.getElementById(id);
const login=$("login"), loginForm=$("loginForm"), error=$("loginError");
const messagesEl=$("messages"), sendForm=$("sendForm"), messageInput=$("messageInput");
const imageInput=$("imageInput"), sideImageInput=$("sideImageInput");
let unlocked=false, selectedFile=null;
function timeOf(iso){return new Date(iso).toLocaleTimeString("ja-JP",{hour:"2-digit",minute:"2-digit"});}
function renderMessage(m){
 const row=document.createElement("div");row.className="message";
 const avatar=document.createElement("span");avatar.className="avatar";avatar.textContent=m.type==="image"?"⭐":"🐱";row.append(avatar);
 const bubble=document.createElement("div");bubble.className="bubble";
 if(m.type==="image"){const img=document.createElement("img");img.src=m.image;img.alt=m.name||"添付画像";img.loading="lazy";bubble.append(img);}
 else bubble.textContent=m.text;
 const time=document.createElement("span");time.className="time";time.textContent=timeOf(m.time);
 row.append(bubble,time);messagesEl.append(row);messagesEl.scrollTop=messagesEl.scrollHeight;
}
async function api(url,options={}){const r=await fetch(url,{...options,headers:{...(options.body instanceof FormData?{}:{"Content-Type":"application/json"}),...(options.headers||{})}});const data=await r.json().catch(()=>({}));if(!r.ok)throw Error(data.error||"通信エラー");return data;}
loginForm.addEventListener("submit",async e=>{e.preventDefault();error.textContent="";try{await api("/api/unlock",{method:"POST",body:JSON.stringify({password:$("password").value})});unlocked=true;login.hidden=true;await loadMessages();}catch(err){error.textContent=err.message;}});
async function loadMessages(){try{const data=await api("/api/messages");messagesEl.innerHTML="";data.forEach(renderMessage);}catch(e){if(e.message.includes("unlock")){login.hidden=false;}}}
sendForm.addEventListener("submit",async e=>{e.preventDefault();const text=messageInput.value.trim();if(!text)return;try{const m=await api("/api/messages",{method:"POST",body:JSON.stringify({text})});renderMessage(m);messageInput.value="";}catch(e){alert(e.message);}});
$("emojiBtn").addEventListener("click",()=>{messageInput.value+=" ♡";messageInput.focus();});
function setFile(file){selectedFile=file;$("fileName").textContent=file?file.name:"選択されていません";}
sideImageInput.addEventListener("change",()=>setFile(sideImageInput.files[0]));imageInput.addEventListener("change",()=>{setFile(imageInput.files[0]);sideImageInput.files=imageInput.files;});
$("uploadBtn").addEventListener("click",async()=>{if(!selectedFile){sideImageInput.click();return;}const fd=new FormData();fd.append("image",selectedFile);try{renderMessage(await api("/api/upload",{method:"POST",body:fd}));setFile(null);sideImageInput.value="";imageInput.value="";}catch(e){alert(e.message);}});
fetch("/api/status").then(r=>r.json()).then(s=>{if(s.unlocked){login.hidden=true;unlocked=true;loadMessages();}});
setInterval(()=>{$("clock").textContent=new Date().toLocaleTimeString("ja-JP",{hour:"2-digit",minute:"2-digit"});},15000);

// Canvas drawing mini-game, with touch and mouse support.
const canvas=$("canvas"),ctx=canvas.getContext("2d");ctx.lineCap="round";ctx.lineJoin="round";ctx.lineWidth=5;ctx.strokeStyle="#087cff";
let drawing=false,last=null,eraser=false;
function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height};}
canvas.addEventListener("pointerdown",e=>{drawing=true;last=point(e);canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener("pointermove",e=>{if(!drawing)return;const p=point(e);ctx.strokeStyle=eraser?"#ffffff":ctx.strokeStyle;ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.stroke();last=p;});
canvas.addEventListener("pointerup",()=>drawing=false);canvas.addEventListener("pointercancel",()=>drawing=false);
document.querySelectorAll(".color").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".color").forEach(x=>x.classList.remove("active"));b.classList.add("active");eraser=false;ctx.strokeStyle=b.dataset.color;ctx.lineWidth=5;}));
$("eraser").addEventListener("click",()=>{eraser=true;ctx.lineWidth=18;});$("clear").addEventListener("click",()=>ctx.clearRect(0,0,canvas.width,canvas.height));
const prompts=["お星さま","ねこちゃん","宇宙のおともだち","好きな食べ物","夢のパソコン"];
$("drawPrompt").addEventListener("click",()=>{$("prompt").textContent="お題："+prompts[Math.floor(Math.random()*prompts.length)]+" ✧";});
$("saveDrawing").addEventListener("click",()=>{canvas.toBlob(blob=>{const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="my-pixel-doodle.png";a.click();URL.revokeObjectURL(a.href);});});
