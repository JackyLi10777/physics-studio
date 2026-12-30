// Only the loopback demo receives this notice. Teaching material stays untouched.
export function labelTrial(site) {
  site["index.html"] = site["index.html"]
    .replace("<title>SYSS Physics Practice</title>", "<title>Physics Studio · Local demo</title>")
    .replace("<span>SYSS Physics</span>", "<span>Physics Studio</span>")
    .replace("</body>", `<style>
  .try { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:0 .7rem;
    padding:0 .5rem; font-size:.86rem; background:var(--accent-soft); }
  .try a, .try .current-role, .try .sample-origin { display:flex; align-items:center; justify-content:center;
    min-height:44px; min-width:44px; font:inherit; color:var(--accent); background:none; border:0;
    font-weight:750; text-decoration:none; text-underline-offset:.2em; padding:0 .25rem; cursor:pointer; }
  .try .sample-origin { color:var(--muted); margin-right:.65rem; }
  .try .current-role { cursor:default; color:var(--fg); font-weight:900; box-shadow:inset 0 -3px var(--accent); }
  .try .account-name { margin-inline-start:.3em; }
  .try .same-work { font-weight:900; }
  .try .same-work::after { content:"→"; margin-left:.35em; }
  @media (hover:hover){.try a:hover,.try .sample-origin:hover{text-decoration:underline}}
  body:has(.projector) .try { display:none }
  @media(max-width:760px){body.menu-open #nav{max-height:calc(100dvh - 10rem - env(safe-area-inset-bottom))}}
  @media(max-width:540px){
    .try { gap:0 .35rem; font-size:.82rem; padding-inline:.25rem }
    .try .account-name {display:none}
    .try .sample-origin {margin-right:auto}
  }
  @media(max-width:365px){.try{gap:0 .15rem; font-size:.76rem}}
  #trial-origin { width:min(26rem,92vw); padding:1.3rem; color:var(--fg); background:var(--card);
    border:1px solid var(--line); border-radius:1rem; }
  #trial-origin h2 { margin:0; font-size:1.3rem; }
  #trial-origin::backdrop { background:#07142899; }
  #trial-origin form { text-align:right; }
  @media print { .try,#trial-origin {display:none} }
  </style>
  <dialog id="trial-origin" aria-labelledby="trial-origin-title">
    <h2 id="trial-origin-title">Where did these questions come from?</h2>
    <p>This trial is based on <a href="https://github.com/syssch/physics" target="_blank" rel="noreferrer">SYSS Physics Practice</a>, a project by my physics teacher.</p>
    <p>I couldn’t access my teacher’s question bank. I used AI to create the sample questions, choices, solutions and diagrams, including the two-ball example.</p>
    <p>The class and results here are fictional. Use the school platform for your actual assignments.</p>
    <form method="dialog"><button type="submit" class="btn primary" autofocus>Close</button></form>
  </dialog>
  <script>
  {
    const label = document.querySelector('.try span');
    if (label) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'sample-origin';
      button.textContent = 'AI samples';
      button.setAttribute('aria-label', 'AI samples · Where did these questions come from?');
      button.setAttribute('aria-haspopup', 'dialog');
      const details = document.getElementById('trial-origin');
      button.onclick = () => details.showModal();
      details.onclose = () => button.focus({preventScroll:true});
      label.replaceWith(button);
    }
  }
  </script></body>`);
  for (const file of ["js/teacher.js", "js/docx.js"]) {
    if (site[file]) site[file] = site[file]
      .replaceAll("Sing Yin Secondary School · Physics", "Physics demo · AI sample questions")
      .replaceAll("SYSS Physics · ", "AI sample · ");
  }
}
