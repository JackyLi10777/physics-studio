// Keep the active role and other side of the same assignment together.
export function trialBar(role) {
  function roleLink(key, label, route, name) {
    const title = label + '<span class="account-name"> · '+name+'</span>';
    return key === role ? '<span class="current-role" aria-current="true">'+title+'</span>'
      : '<a href="/?as='+key+route+'">'+title+'</a>';
  }
  return '<nav class="try syss-bar" data-account="'+role+'" aria-label="Local demo">' +
    '<a href="/" class="syss-bar-brand" aria-label="Demo home"><span class="syss-bar-dot"></span>Home</a>' +
    '<button class="compare-home" aria-haspopup="dialog" aria-label="Compare home with DSE Practice"><i class="ti ti-layout-columns" aria-hidden="true"></i>Compare<span class="long"> home</span></button>' +
    '<button class="sample-origin" aria-haspopup="dialog" aria-label="About this demo, AI samples and school sites">About<span class="long"> this demo</span></button>' +
    '<div class="roles">'+roleLink('student','Student','#/','Alex')+roleLink('teacher','Teacher','#/t','Ms Lam')+'</div></nav>';
}

export function labelTrial(site, sourceShell) {
  const sites = sourceShell.match(/<nav class="syss-bar-links"[^>]*>[\s\S]*?<\/nav>/)[0]
    .replace(' is-active" aria-current="page"', '"')
    .replaceAll(' href=', ' target="_blank" rel="noopener noreferrer" href=')
    .replace('>Home<', '>SYSS Physics<');
  site["index.html"] = site["index.html"]
    .replace("<title>DSE Practice</title>", "<title>Physics Studio · Local demo</title>")
    .replace("<span>SYSS Physics</span>", "<span>Physics Studio</span>")
    .replace("</head>", '<link rel="stylesheet" href="/trial.css"></head>')
    .replace("</body>", `
  <dialog id="trial-origin" aria-labelledby="trial-origin-title">
    <form method="dialog"><h2 id="trial-origin-title">About this demo</h2><button aria-label="Close" autofocus>×</button></form>
    <p>I built Physics Studio on my teacher’s <a href="https://github.com/syssch/physics" target="_blank" rel="noreferrer">DSE Practice</a> project. The class and results here are fictional.</p>
    <h3>AI sample questions</h3>
    <p>I couldn’t access the school question bank. I used AI to create the 104 sample questions, choices, solutions and six diagrams, including the two-ball example.</p>
    <h3>School sites</h3>
    <p>These open in a new tab. Use DSE Practice for your actual assignments.</p>
    ${sites}
  </dialog>
  <dialog id="compare-home" aria-labelledby="compare-title">
    <form method="dialog">
      <div><h2 id="compare-title">DSE Practice</h2><span>Same class · View only</span></div>
      <button class="btn" autofocus>Back to Studio</button>
    </form>
  </dialog>
  <script>
  {
    const info = document.getElementById('trial-origin');
    const about = document.querySelector('.sample-origin');
    about.onclick = () => info.showModal();
    info.onclose = () => about.focus({preventScroll:true});
    const compare = document.getElementById('compare-home');
    const open = document.querySelector('.compare-home');
    open.onclick = () => {
      const frame = document.createElement('iframe');
      frame.title = 'DSE Practice home with sample data';
      frame.src = '/reference/?as=' + document.body.dataset.view;
      compare.append(frame);
      compare.showModal();
    };
    compare.onclose = () => {
      compare.querySelector('iframe')?.remove();
      open.focus({preventScroll:true});
    };
    window.addEventListener('hashchange', () => { compare.close(); info.close(); });
  }
  </script></body>`);
  for (const file of ["js/teacher.js", "js/docx.js"]) {
    if (site[file]) site[file] = site[file]
      .replaceAll("Sing Yin Secondary School · Physics", "Physics demo · AI sample questions")
      .replaceAll("SYSS Physics · ", "AI sample · ");
  }
}
