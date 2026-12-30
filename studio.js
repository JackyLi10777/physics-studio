"use strict";

// This demo has no API. Every answer, file and setting belongs to this tab.
function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value == null || value === false) continue;
    if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? "" : value);
  }
  for (const item of [children].flat()) if (item != null && item !== false) node.append(item);
  return node;
}
function svg(tag, attrs, text) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (text != null) node.textContent = text;
  return node;
}
const $ = selector => document.querySelector(selector);
const main = $("main");
const btn = (text, run, cls = "btn", attrs = {}) => el("button", { class: cls, onclick: run, ...attrs }, text);
const link = (label, page, cls = "linkbtn") => el("a", { href: "#" + page, class: cls }, label);
const guide = () => el("img", { class: "guide", alt: "", src: "assets/physics-guide" +
  (document.documentElement.dataset.theme === "dark" ? "-dark" : "") + ".png" });
const pages = {
  learn: ["Learn", "M3 5q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1zM12 6v15"],
  practise: ["Practise", "M3 21l5-1L21 7q1-1 0-2l-2-2q-1-1-2 0L4 16zM15 5l4 4M4 16l4 4"],
  review: ["Review", "M20 11a8 8 0 1 0-2 6M20 4v7h-6M9 12l2 2 4-5"],
  lab: ["Lab", "M9 3h6M10 3v6l-7 11q0 1 2 1h14q2 0 2-1L14 9V3M7 14h10"],
  teacher: ["Teacher", "M3 4h18v13H3zM12 17v4M8 21h8M7 13v-2M12 13V7M17 13V9"]
};
function icon(d) {
  const node = svg("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 2,
    "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true", width: 26, height: 26 });
  node.append(svg("path", { d }));
  return node;
}
for (const [key, [label, path]] of Object.entries(pages))
  $("nav").append(link([icon(path), label], key, key));

const units = [
  ["Force and Motion", "Projectile motion", "Kinematics", "Momentum & collisions", "Work & energy", "Gravitation"],
  ["Heat and Gases", "Temperature", "Heat capacity", "Change of state", "Gas laws"],
  ["Waves and Light", "Wave motion", "Interference", "Reflection", "Refraction", "Periscopes"],
  ["Electricity", "Electric fields", "Circuits", "Electromagnetism"]
];
const topics = units.flatMap(u => u.slice(1));
function art(topic) {
  const variant = {"Projectile motion":"launch", Kinematics:"velocity", Periscopes:"periscope",
    Circuits:"battery", Interference:"fringes", Refraction:"critical-angle"}[topic];
  return subjectIcon(topic, variant);
}
const blank = topic => ({ topic, choice: "", flag: false, key: "", image: "", solution: "" });
let unit = 0, index = 0, submitted = false, revealed = false, started = false, labState;
let sheet = ["Projectile motion", "Momentum & collisions", "Heat capacity"].map(blank);
let dispose = () => {};
const answered = () => sheet.filter(q => q.choice).length;
const flagged = () => sheet.filter(q => q.flag).length;
const label = () => submitted ? "Submitted" : started ? "In progress" : "Ready";
function theme(dark) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  const logo = dark ? "assets/orbit-dark.svg" : "assets/orbit.svg";
  $(".brand img").src = logo;
  $('link[rel="icon"]').href = logo;
  $("#theme").replaceChildren(icon(dark ? "M12 7a5 5 0 1 1 0 10 5 5 0 1 1 0-10M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2" : "M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12z"),el("span",{},dark ? "Light mode" : "Dark mode"));
  $("#theme").setAttribute("aria-label",dark ? "Light mode" : "Dark mode");
  document.querySelectorAll(".guide").forEach(image => image.replaceWith(guide()));
}
theme(matchMedia("(prefers-color-scheme:dark)").matches);
$("#theme").onclick = () => theme(document.documentElement.dataset.theme !== "dark");
function modal(title, content) {
  const dialog = el("dialog", { "aria-labelledby": "dialog-title" });
  const close = btn("Close", () => dialog.close(), "linkbtn");
  dialog.append(el("header", {}, [el("h2", { id:"dialog-title" }, title), close]), ...content);
  dialog.onclose = () => dialog.remove();
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}
function originCredit() {
  return el("p", {class:"source-credit"}, ["Based on my physics teacher’s project ",
    el("a", {href:"https://github.com/syssch/physics", target:"_blank", rel:"noreferrer"}, "syssch/physics ↗"),
    el("span", {}, "Student project by JackyLi10777")]);
}
$("#info").onclick = () => modal("About Physics Studio", [
  originCredit(),
  el("p", {}, "I wanted a way to find the questions I guessed right. Mark them Unsure and they’ll appear in Review."),
  el("p", {}, "I couldn’t access the school question bank. Earlier trials used AI-written examples and diagrams, including the two-ball question."),
  el("p", {}, "This demo starts with a blank sheet. The flight lab is a separate simulation."),
  el("p", {}, "Both roles share this tab. Refresh to clear your work."),
  el("a", {href:"https://github.com/JackyLi10777/physics-studio", target:"_blank", rel:"noreferrer"}, "Project and teacher guide ↗")
]);
function header(title, steps) {
  const tour = tourButton(steps.map(([selector,title,text]) => ({target:() => $(selector),title,text})));
  return el("header", {class:"page-title"}, [el("h1",{},title),tour]);
}
let destination;
function go(page, focus) {
  if (location.hash === "#" + page) return draw(focus);
  destination = focus;
  location.hash = page;
}
function home() {
  const [name,...list] = units[unit];
  const select = el("select", { "aria-label":"Choose a unit", onchange:e => {
    unit = e.target.selectedIndex;
    draw(".unit select");
  } }, units.map(([title],i) => el("option",{selected:i===unit},title)));
  const banner = el("section",{class:"unit"},[
    el("div",{},[el("label",{},["Unit " + (unit+1) + "  ⌄",select]),el("h2",{},name),
      submitted ? link("Review sheet","review","light") : btn("Mix topics  +",()=>mix(),"light")]),guide()
  ]);
  const path = el("ol",{class:"path"},list.map(topic => {
    const question = sheet.findIndex(q => q.topic===topic);
    const ready = question !== -1;
    const hint = !ready ? (submitted ? "Start new sheet" : "Add to sheet") : submitted ? "Review" : sheet[question].choice ? "Answered" : "Practise";
    const entry = btn([el("span",{class:"coin"},art(topic)),el("span",{},[
      topic,el("small",{},hint + "  ›")
    ])],()=>{
      if (!ready && submitted) return newSheet(topic);
      if (!ready) return mix(topic);
      index=question;
      if(!submitted) return go("practise");
      const row = ".rows > :nth-child("+(index+1)+")";
      go("review",row+(sheet[index].image || (revealed && sheet[index].solution)?" summary":""));
    },"step");
    return el("li",{},entry);
  }));
  const desk = el("section",{class:"desk"},[
    el("h2",{},"Your answer sheet"),
    !started && !sheet.some(q=>q.image) && el("p",{},"Use a paper worksheet or add images in Teacher."),
    el("div",{class:"between"},[label(),el("strong",{},answered()+" / "+sheet.length)]),
    el("progress",{max:sheet.length,value:answered(),"aria-label":"Answered"}),
    link(submitted?"Review answers":started?"Continue":"Start practice",submitted?"review":"practise","btn primary wide"),
    link("Set up a worksheet","teacher","wide linkbtn")
  ]);
  const preview = el("section",{class:"peek"},[
    el("h2",{},"Time of flight"), el("p",{},"Compare two launch speeds."),
    link([art("Projectile motion"),el("span",{},"Open lab  →")],"lab","lab-link")
  ]);
  main.append(header("Learn",[
    [".unit label","Choose a unit","Switch units without losing your answers."],
    submitted ? [".light","Review your sheet","See your choices and any released answers."] :
      [".light","Mix topics","Choose topics from several units for one answer sheet."],
    [".desk","Use your own paper","Mark A–D for each question. In Teacher, you can attach original images."],
    [".peek","Try the lab","Move the time slider to compare the balls at the same instant."]
  ]),el("div",{class:"columns"},[el("div",{},[banner,path]),el("div",{class:"side"},[desk,preview])]),originCredit());
}
function newSheet(topic) {
  const dialog=modal("Start a new sheet?",[
    el("p",{},"This clears all images, answer keys and responses in this tab."),
    btn("Start new sheet",()=>{
      sheet.forEach(releaseImage);
      sheet=[blank(topic)];
      submitted=revealed=started=false;
      index=0;
      dialog.close();
      go("teacher");
    },"btn primary")
  ]);
}
function mix(extra) {
  if(submitted)return go("review");
  const selection = new Set(sheet.map(q=>q.topic));
  if (extra) selection.add(extra);
  const list = el("div",{class:"mix-list"});
  const total = el("span",{role:"status"});
  const apply = btn("Apply",()=>{
    const next = sheet.filter(q=>selection.has(q.topic));
    for (const topic of selection) if(!next.some(q=>q.topic===topic)) next.push(blank(topic));
    const loss = sheet.some(q=>!next.includes(q) && (q.choice || q.flag || q.image || q.solution || q.key));
    if (loss && !confirm("Remove the deselected rows and their answers, keys and images?")) return;
    const current = sheet[index];
    sheet.filter(q=>!next.includes(q)).forEach(releaseImage);
    sheet=next;
    index=started ? Math.max(0,sheet.indexOf(current)) : 0;
    dialog.close();
    draw();
  },"btn primary");
  function count() {
    total.textContent=selection.size+(selection.size===1?" topic":" topics");
    apply.disabled = !selection.size;
  }
  for(const [name,...listTopics] of units){
    list.append(el("h3",{},name));
    for(const topic of listTopics){
      const input = el("input",{type:"checkbox",checked:selection.has(topic),onchange:()=>{
        if(input.checked)selection.add(topic);else selection.delete(topic);
        count();
      }});
      list.append(el("label",{},[input,topic]));
    }
  }
  const dialog = modal("Mix topics",[list,el("footer",{},[total,apply])]);
  count();
  if(extra)list.querySelectorAll("input")[topics.indexOf(extra)].scrollIntoView({block:"center"});
}
function jump(i) {
  index=i;
  draw(".working h2");
}
function navigatorGrid() {
  const grid = el("div",{class:"grid"});
  sheet.forEach((q,i)=>{
    const label = "Q"+(i+1)+(q.choice?" · "+q.choice:"")+(q.flag?" · Unsure":"");
    grid.append(btn([String(i+1),el("small",{},q.choice || "–"),q.flag && el("b",{},"?")],()=>jump(i),
      "cell",{"aria-label":label,"aria-current":index===i?"step":null}));
  });
  return el("section",{class:"desk"},[el("h2",{},"Answer sheet"),grid,
    el("p",{},answered()+" of "+sheet.length+" answered · "+flagged()+" unsure")]);
}
function photo(q,i,field="image") {
  const label=(field==="image"?"Question ":"Solution to Q")+(i+1);
  const image = () => el("img",{src:q[field],alt:label});
  const viewer = btn(image(),()=>{
    const dlg=modal(label,[btn(image(),e=>e.currentTarget.classList.toggle("full"),"zoom")]);
    dlg.className="viewer";
  },"photo",{"aria-label":"Enlarge "+label.toLowerCase()});
  return viewer;
}
function practise() {
  started = true;
  const q=sheet[index];
  const heading=el("h2",{tabindex:-1},q.topic);
  const answers=el("div",{class:"choices",role:"group","aria-label":"Answer"},
    [..."ABCD"].map(k=>btn(k,()=>{
      q.choice=k;
      draw('[data-choice="'+k+'"]');
    },"btn",{"data-choice":k,"aria-pressed":String(q.choice===k)})));
  const flag=btn(q.flag?"?  Marked unsure":"?  Unsure",()=>{
    q.flag=!q.flag; draw(".flag");
  },"btn flag",{"aria-pressed":String(q.flag)});
  const summary=btn("Check sheet",()=>{
    const blanks = sheet.filter(x=>!x.choice).length;
    const pending = el("div",{class:"pending"});
    for (const [label, matches] of [["Unanswered", q=>!q.choice], ["Answered but unsure", q=>q.flag && q.choice]]) {
      const group = el("div",{role:"group","aria-label":label});
      sheet.forEach((item,i)=>{
        if(!matches(item))return;
        const text="Q"+(i+1)+(item.choice?" · "+item.choice:item.flag?" ?":"");
        group.append(btn(text,()=>{dialog.close();jump(i);},"btn",{
          "aria-label":"Question "+(i+1)+", "+item.topic+", "+(item.choice || "blank")+(item.flag?", unsure":"")
        }));
      });
      if(group.childElementCount)pending.append(el("h3",{},label+" ("+group.childElementCount+")"),group);
    }
    if(!pending.childElementCount)pending.append(el("p",{},sheet.length===1?"Question answered.":"All "+sheet.length+" answered."));
    const dialog=modal("Submit this sheet?",[pending,
      el("footer",{},[btn(blanks?"Go to first blank":"Keep editing",()=>{
        dialog.close(); if(blanks)jump(sheet.findIndex(x=>!x.choice));
      },"linkbtn"),btn("Submit",()=>{
        submitted=true;
        dialog.close();
        go("review");
      },"btn primary")])]);
  },"btn primary");
  const work=el("section",{class:"working"},[
    el("div",{class:"between"},["Question "+(index+1)+" of "+sheet.length,flag]),
    heading,q.image ? photo(q,index) : el("p",{},["Use a printed worksheet or ",
      btn("add an image in Teacher",()=>go("teacher",".editor li:nth-child("+(index+1)+") .attachment button"),"inline"),"."]),
    answers,btn("Clear choice",()=>{q.choice="";draw(".choices button");},"linkbtn",{disabled:!q.choice}),
    el("footer",{},[btn("Back",()=>jump(index-1),"btn",{disabled:!index}),
      index<sheet.length-1 ? btn(q.choice?"Next  →":"Skip  →",()=>jump(index+1),"btn primary") : summary])
  ]);
  const grid=navigatorGrid();
  if(index<sheet.length-1)grid.append(btn("Check sheet",()=>summary.click(),"btn wide"));
  main.append(header("Practise",[
    [".choices","Record your answer","Choose one letter. You can change it before submitting."],
    [".flag","Come back to this one","Mark a question even if you have already answered it."],
    [".grid","Jump to any number","A question mark means unsure. A dash is a blank."]
  ]),el("div",{class:"columns"},[work,el("div",{class:"side"},[grid,btn("Mix topics",()=>mix(),"linkbtn")])]));
}
function review() {
  const marked = sheet.filter(q=>q.key);
  const showKey = revealed && marked.length>0;
  const misses = q => revealed && q.key && q.choice!==q.key;
  const revisit = q => !q.choice || q.flag || misses(q);
  const headline = !submitted ? (started ? "Your draft" : "Ready to start") : !revealed ? "Submitted" :
    marked.length ? marked.filter(q=>!misses(q)).length+" / "+marked.length+" correct" : "Solutions released";
  const note = !submitted ? (started ? "Answers are still editable." : "Choose a row to begin.") : !revealed ?
    "Open Teacher to release answers." : !marked.length ? "Open a row to see the working." :
    marked.length===sheet.length ? "All questions marked." : (sheet.length-marked.length)+" without a key";
  const control=el("input",{type:"checkbox",onchange:render});
  const rows=el("div",{class:"rows"});
  function render(){
    rows.replaceChildren();
    sheet.forEach((q,i)=>{
      if(control.checked && !revisit(q))return;
      const outcome = !q.choice ? "Blank" : !showKey ? "" : !q.key ? "Unmarked" : misses(q) ? "Incorrect" : "Correct";
      const title=el("span",{class:"record"},[el("strong",{},"Q"+(i+1)),el("span",{},[q.topic,
        el("small",{},[outcome,q.flag?"Unsure":"",revealed && q.solution?"Solution":""].filter(Boolean).join(" · "))]),
        el("b",{},q.choice||"–"),showKey && el("b",{},q.key||"–")]);
      if (!submitted) rows.append(btn(title,()=>{index=i;go("practise");},"row"));
      else if(q.image || (revealed && q.solution)) rows.append(el("details",{},[
        el("summary",{},title),q.image && photo(q,i),
        revealed && q.solution && el("section",{class:"working-image"},[el("h3",{},"Worked solution"),photo(q,i,"solution")])
      ]));
      else {title.tabIndex=-1;rows.append(title);}
    });
    if(!rows.childElementCount)rows.append(el("p",{},
      !showKey ? "No blanks or answers marked unsure." : "No blanks, unsure answers or marked mistakes."));
  }
  render();
  const table=el("section",{class:"results"},[
    el("label",{class:"toggle"},[control,"Needs another look"]),
    el("div",{class:"record legend"+(showKey?" with-key":"")},[el("span",{},"No."),el("span",{},"Topic"),el("b",{},"Yours"),showKey && el("b",{},"Key")]),
    rows
  ]);
  const next=el("section",{class:"side"},[el("h2",{},headline),el("p",{},note),
    submitted ? btn("Practise again",()=>{
      const dialog=modal("Start another attempt?",[el("p",{},"Keep the topics, images and keys. Clear your choices and flags."),
        btn("Start again",()=>{
          sheet.forEach(q=>{q.flag=false;q.choice="";});
          submitted=revealed=false;index=0;
          dialog.close();go("practise");
        },"btn primary")]);
    },"btn wide") : link(started?"Continue":"Start practice","practise","btn primary wide"),
    link("Teacher view","teacher","linkbtn wide")]);
  main.append(header("Review",[
    [".toggle","Focus your review","See blanks, unsure answers and any mistakes with a released key."],
    [".side","Next step","Continue a draft or start another attempt with the same worksheet."]
  ]),el("div",{class:"columns"},[table,next]));
}
function releaseImage(q) {
  if(q.image) URL.revokeObjectURL(q.image);
  if(q.solution) URL.revokeObjectURL(q.solution);
}
function attachment(q,i,field) {
  const label=field==="image"?"image":"solution";
  const selector=".editor li:nth-child("+(i+1)+") ."+field+" button";
  const input=el("input",{type:"file",accept:"image/png,image/jpeg,image/webp",hidden:true,onchange:()=>{
    const file=input.files[0];
    if(!file)return;
    input.value="";
    if(!["image/png","image/jpeg","image/webp"].includes(file.type))return notice("Choose a PNG, JPEG or WebP image.");
    const url=URL.createObjectURL(file);
    const image=new Image();
    image.onload=()=>{
      if(!input.isConnected){URL.revokeObjectURL(url);return;}
      q[field]=url;
      draw(selector);
    };
    image.onerror=()=>{URL.revokeObjectURL(url);notice("This image could not be opened.");};
    image.src=url;
  }});
  const editable=field==="image"?!submitted:!revealed;
  const action=(q[field]?"Remove ":"Add ")+label;
  return el("div",{class:"attachment "+field},[
    q[field] && photo(q,i,field),
    editable && btn(action,()=>{
      if(!q[field])return input.click();
      URL.revokeObjectURL(q[field]);
      q[field]="";
      draw(selector);
    },"linkbtn",{"aria-label":action+" for Q"+(i+1)}),input
  ]);
}
function teacher() {
  const list=el("ol",{class:"editor"});
  const count=()=>sheet.filter(q=>q.key).length;
  const publish=btn("Release answers",()=>{revealed=true;go("review");},"btn primary wide");
  const tally=el("p");
  function update(){
    tally.textContent=count()+" of "+sheet.length+" keys set";
    const solutions=sheet.filter(q=>q.solution).length;
    if(solutions)tally.textContent+=" · "+solutions+(solutions===1?" solution":" solutions");
    publish.disabled=!count() && !solutions;
  }
  sheet.forEach((q,i)=>{
    const move=el("select",{"aria-label":"Position of question "+(i+1),disabled:submitted,onchange:()=>{
      const current=sheet[index];
      const to=move.selectedIndex;
      if(to===i)return;
      sheet.splice(i,1);
      sheet.splice(to,0,q);
      index=started ? sheet.indexOf(current) : 0;
      draw(".editor li:nth-child("+(to+1)+") select");
    }}, sheet.map((_,j)=>el("option",{selected:i===j},"Q"+(j+1))));
    const key=el("select",{"aria-label":"Key for question "+(i+1),disabled:revealed,onchange:()=>{
      q.key=key.value;update();
    }},["",..."ABCD"].map(k=>el("option",{value:k,selected:q.key===k},k || "–")));
    list.append(el("li",{},[move,el("div",{},[el("strong",{},q.topic),
      el("div",{class:"attachments"},[attachment(q,i,"image"),attachment(q,i,"solution")])]),el("label",{},["Key ",key])]));
  });
  update();
  main.append(header("Teacher",[
    [".editor","Prepare a paper","Use a printed worksheet or attach the original question images. Add worked solutions separately for review."],
    [".editor label","Optional answer key","You can add a key after submission, before releasing answers."],
    [".side","Walk through both roles","This demo uses the same tab for teacher and student."]
  ]),el("div",{class:"columns"},[
    el("section",{},[el("div",{class:"between"},[el("h2",{},"Worksheet"),!submitted && btn("Mix topics  +",()=>mix(),"linkbtn")]),list]),
    el("section",{class:"side"},[el("h2",{},label()),tally,
      !submitted ? link("Try as student","practise","btn primary wide") :
      revealed ? link("See released answers","review","btn primary wide") : publish,
      el("p",{},"Anyone can open Teacher and see the answer key. Refresh to clear this sheet."),
      btn("New sheet",()=>newSheet(sheet[0].topic),"linkbtn")])]));
}
function lab() {
  const panel=el("section");
  const back = started && !submitted ? link("← Back to Q"+(index+1),"practise","linkbtn lab-return") : null;
  if(back) main.append(back);
  main.append(header("Time of flight",[
    [".flight-pair label","Change the speed","Drag the slider to compare launch speeds."],
    [".flight-playback","Freeze a moment","Scrub the timeline or use the arrow keys."],
    [".flight-working","Check the calculation","The working follows the instant you selected."]
  ]),el("div",{class:"columns"},[panel,
    el("section",{class:"side"},[el("h2",{},"Horizontal launch"),el("p",{},"Both balls start at the same height. Change the speed of B and watch the time column."),
      !back && link(submitted?"Back to review":"Open answer sheet",submitted?"review":"practise","btn wide")])]));
  dispose=pairLab(panel,labState);
}
let timeout;
function notice(text) {
  clearTimeout(timeout);
  $("#status").textContent=text;
  timeout=setTimeout(()=>$("#status").textContent="",3500);
}
function draw(focus) {
  if(location.hash==="#content" && main.childElementCount){main.focus();return;}
  const id=location.hash.slice(1);
  const current=submitted && id==="practise" ? "review" : Object.hasOwn(pages,id)?id:"learn";
  if(submitted && id==="practise") history.replaceState(null,"","#review");
  document.querySelectorAll("nav a").forEach(a=>{
    if(a.classList.contains(current))a.setAttribute("aria-current","page");
    else a.removeAttribute("aria-current");
  });
  if(main.querySelector(".flight-pair"))labState=dispose();
  main.replaceChildren();
  ({learn:home,practise,teacher,review,lab})[current]();
  document.title=pages[current][0]+" · Physics Studio";
  const target=focus && main.querySelector(focus);
  if(!target){window.scrollTo(0,0);main.focus({preventScroll:true});return;}
  target.focus({preventScroll:true});
  if(target.matches(".working h2")){
    const work=target.closest(".working");
    if(work.getBoundingClientRect().top<0) work.scrollIntoView({block:"start"});
  }else if(destination) target.scrollIntoView({block:"center"});
  else (target.closest(".editor li")||target).scrollIntoView({block:"nearest"});
}
$(".skip").onclick=event=>{event.preventDefault();main.focus();};
window.addEventListener("hashchange",()=>{
  document.querySelectorAll("dialog:not(.tour-layer)").forEach(dialog=>dialog.close());
  draw(destination);
  destination=undefined;
});
draw();
