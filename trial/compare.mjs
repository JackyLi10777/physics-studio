const app = document.getElementById('app');
const role = document.querySelector('.try').dataset.account;
const dialog = document.getElementById('compare-home');
const open = document.querySelector('.compare-home');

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
  const page = document.body.dataset.view === role && pages.find(([selector]) => app.firstElementChild?.matches(selector));
  open.hidden = !page;
  if (!page) return dialog.close();
  const [, name, label] = page;
  open.querySelector('.long').textContent = ' ' + name;
  open.setAttribute('aria-label', 'Compare ' + name + ' with DSE Practice');
  document.getElementById('compare-label').textContent = label + ' · View only';
}
new MutationObserver(update).observe(app, {childList:true});
update();

open.onclick = () => {
  const frame = document.createElement('iframe');
  frame.title = 'DSE Practice ' + open.querySelector('.long').textContent.trim() + ' with sample data';
  frame.src = '/reference/?as=' + role + location.hash;
  if (app.querySelector('.practice-page, .results-page')) frame.summary = app.compareSummary;
  dialog.append(frame);
  dialog.showModal();
};
dialog.onclose = () => {
  dialog.querySelector('iframe')?.remove();
  if (!open.hidden) open.focus({preventScroll:true});
};
window.addEventListener('hashchange', () => dialog.close());
