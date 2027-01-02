// Render the corresponding pinned page against the same local sample class.
// The read-only bridge skips writes, including the original daily card save.
import { getAuth } from '/bridge.mjs';
import { drawChrome, setChip, setDue } from './js/chrome.js';
import { studentHome, practisePage, practiceView, doAssignment, historyView } from './js/student.js';
import { teacherHome, assignmentBuilder, resultsView } from './js/teacher.js';
import { refreshFeedbackBadge } from './js/feedback.js';
import { applyTheme } from './js/theme.js';
import { store } from './js/ui.js';

const { uid, email, displayName } = getAuth().currentUser;
const user = { uid, email, name: displayName, isTeacher: new URLSearchParams(location.search).get('as') === 'teacher' };
const dialog = window.frameElement?.closest('dialog');
const studio = dialog?.ownerDocument;
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') dialog?.close();
});
document.addEventListener('click', e => { e.preventDefault(); e.stopImmediatePropagation(); }, true);

async function render() {
  const route = dialog ? location.hash : '';
  if (user.isTeacher) {
    const report = route.match(/^#\/t\/results\/demo\/([\w-]+)$/);
    if (report) return resultsView(user, 'demo', report[1]);
    if (route.startsWith('#/t/assign')) return assignmentBuilder(user, 'demo');
    return teacherHome(user);
  }
  // Reuse the student's displayed points and due count without spending
  // another leaderboard request on the comparison.
  setChip(studio?.querySelector('#user .chip-pts')?.textContent || '');
  setDue(Number(studio?.querySelector('.navbadge[data-key=due]')?.textContent) || 0);
  if (route === '#/history') return historyView(user);
  const practice = route.match(/^#\/practice\/([\w-]+)$/);
  const assignment = route.match(/^#\/do\/demo\/([\w-]+)$/);
  if (practice || assignment) {
    // Only mirror selected choices from this tab, including unsaved ones.
    // Reading the original localStorage keys could pick up another draft.
    const responses = {};
    for (const key of studio.querySelectorAll('.quiz-list > .qcard .opt.selected .optkey')) {
      responses[key.closest('.qcard').id.slice(2)] = key.textContent;
    }
    store.get = key => key.startsWith('resp-') ? responses : null;
    if (practice) await practiceView(user, practice[1]);
    else await doAssignment(user, 'demo', assignment[1]);
    const current = document.getElementById(window.frameElement.questionId);
    if (current?.previousElementSibling) return current;
  } else if (/^#\/practi[cs]e/.test(route)) {
    await practisePage(user);
    if (route.includes('/mistakes')) return document.querySelector('.mistakes');
  } else {
    await studentHome(user);
    // In DSE Practice the assignment list is a section of Home.
    if (route.startsWith('#/assignments')) return document.querySelector('#app .panel');
  }
}

// Match Studio even on a dark device with no saved preference.
if (studio) applyTheme(studio.documentElement.dataset.theme);
drawChrome(user, () => {});
try {
  if (!window.DOMPurify?.isSupported) throw new Error('Question formatting unavailable');
  const [target] = await Promise.all([render(), user.isTeacher && refreshFeedbackBadge()]);
  for (const control of document.querySelectorAll('button, a, input, select, textarea, [tabindex]')) {
    control.setAttribute('aria-disabled', 'true');
    control.tabIndex = -1;
    control.removeAttribute('href');
  }
  // A closed constants panel is scrollable even offscreen. Keep Tab and
  // Page Down on the original paper instead of inside that drawer.
  document.querySelector('.cst-panel')?.setAttribute('inert', '');
  await document.fonts.ready;
  // Keep wide tables reachable with arrow keys while the original buttons
  // and links stay out of the read-only preview's tab order.
  for (const panel of document.querySelectorAll('#app .scroll:has(table)')) {
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-label', 'Results by ' + panel.querySelector('th').textContent.toLowerCase());
    new ResizeObserver(() => {
      panel.tabIndex = panel.scrollWidth > panel.clientWidth ? 0 : -1;
    }).observe(panel);
  }
  window.frameElement?.onReferenceReady?.();
  if (target) {
    target.style.scrollMarginTop = document.querySelector('.topbar').getBoundingClientRect().bottom + 12 + 'px';
    target.scrollIntoView({block:'start'});
  }
} catch {
  document.getElementById('app').textContent = 'Could not load the comparison. Close this view and try again.';
}
