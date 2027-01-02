import { outsideHKTime } from '/js/ui.js';

const app = document.getElementById('app');
const role = document.querySelector('.try').dataset.account;
const dialog = document.getElementById('compare-home');
const open = document.querySelector('.compare-home');
const viewport = dialog.querySelector('.compare-viewport');
const fit = dialog.querySelector('#compare-fit');
let sourcePage, sourceHash, question;

function trackQuestion(event) {
  // In full-paper mode every question is visible, even after a jump.
  const card = event.target.closest('.quiz-list > .qcard');
  if (card) question = card;
}
app.addEventListener('focusin', trackQuestion);
app.addEventListener('click', trackQuestion);

// Offer a comparison only after the matching Studio page has mounted.
// The teacher's personal practice view doesn't belong to Alex.
const pages = role === 'teacher' ? [
  ['.teacher-home', 'home', 'Same class'],
  ['.assignment-editor', 'builder', 'New assignment'],
  ['.teacher-results', 'results', 'Same assignment'],
] : [
  ['.student-home', 'home', 'Same class'],
  ['.work-page', 'assignments', 'Assignments on Home'],
  ['.practice-page', 'practice', 'Practice & mistakes'],
  ['.quiz-active', 'questions', 'Same questions'],
  ['.results-page', 'results', 'My results'],
];
function update() {
  if (question && !question.isConnected) question = null;
  if (sourcePage && sourcePage !== app.firstElementChild) dialog.close();
  const page = document.body.dataset.view === role && pages.find(([selector]) => app.firstElementChild?.matches(selector));
  open.hidden = !page;
  if (!page) return dialog.close();
  const [, name, label] = page;
  open.querySelector('.long').textContent = ' ' + name;
  open.setAttribute('aria-label', 'Compare ' + name + ' with DSE Practice');
  open.dataset.label = label;
}
new MutationObserver(update).observe(app, {childList:true});
update();

// The original editor grid can be wider than the phone. Scale its whole
// viewport on request, leaving the source layout and controls intact.
function resize() {
  const frame = viewport.firstElementChild;
  if (!frame?.contentDocument || !dialog.open) return;
  const grid = frame.contentDocument.querySelector('.builder');
  if (!grid) return;
  // Changes to the phone's address bar affect height only. Preserve zoom
  // there, but restore the natural layout on rotation before measuring.
  const width = viewport.clientWidth;
  if (frame.style.transform) {
    if (width === frame.fittedAt) return;
    frame.removeAttribute('style');
    requestAnimationFrame(resize);
    return;
  }
  // WebKit can include clipped select options in the document width.
  const overflow = grid.scrollWidth - grid.clientWidth;
  fit.hidden = overflow <= 0;
  fit.textContent = 'Fit width';
  fit.onclick = () => {
    if (frame.style.transform) {
      frame.removeAttribute('style');
      fit.textContent = 'Fit width';
      return;
    }
    frame.fittedAt = width;
    const scale = width / (width + overflow);
    frame.style.width = 100 / scale + '%';
    frame.style.height = 100 / scale + '%';
    frame.style.transform = 'scale(' + scale + ')';
    fit.textContent = 'Actual size';
  };
}
new ResizeObserver(resize).observe(dialog);

open.onclick = () => {
  sourcePage = app.firstElementChild;
  sourceHash = location.hash;
  const frame = document.createElement('iframe');
  frame.title = 'DSE Practice ' + open.querySelector('.long').textContent.trim() + ' with sample data';
  frame.src = '/reference/?as=' + role + sourceHash;
  if (app.querySelector('.practice-page, .results-page')) frame.summary = app.compareSummary;
  const current = question?.isConnected && !question.hidden ? question : app.querySelector('.quiz-list > .qcard:not([hidden])');
  frame.questionId = current?.id;
  const label = current ? 'From Q' + (1 + [...current.parentElement.children].indexOf(current)) : open.dataset.label;
  // DSE Practice formats dates in the browser's timezone. The same due date
  // can cross midnight when a teacher compares the two views while abroad.
  const localTime = outsideHKTime && sourcePage.matches('.student-home,.work-page,.teacher-home,.teacher-results,.results-page,.assignment-quiz');
  const note = document.getElementById('compare-label');
  note.textContent = label + ' · View only';
  if (localTime) {
    const context = document.createElement('span');
    context.textContent = label;
    note.replaceChildren(context, 'View only · Device time');
  }
  fit.hidden = true;
  frame.onReferenceReady = resize;
  viewport.replaceChildren(frame);
  dialog.showModal();
};
dialog.onclose = () => {
  if (dialog.open) return;
  viewport.replaceChildren();
  fit.onclick = null;
  if (!open.hidden && sourcePage === app.firstElementChild && sourceHash === location.hash) open.focus({preventScroll:true});
  sourcePage = null;
};
window.addEventListener('hashchange', () => dialog.close());
