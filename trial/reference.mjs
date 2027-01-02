// The pinned home views run in their own document and share only the demo's
// synthetic reads. No school sign-in, application router or live cloud SDK.
import { getAuth } from '/bridge.mjs';
import { drawChrome, setChip } from './js/chrome.js';
import { studentHome } from './js/student.js';
import { teacherHome } from './js/teacher.js';
import { refreshFeedbackBadge } from './js/feedback.js';

const { uid, email, displayName } = getAuth().currentUser;
const user = { uid, email, name: displayName, isTeacher: new URLSearchParams(location.search).get('as') === 'teacher' };
const dialog = window.frameElement?.closest('dialog');
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') dialog?.close();
});
document.addEventListener('click', e => { e.preventDefault(); e.stopImmediatePropagation(); }, true);
drawChrome(user, () => {});
try {
  if (user.isTeacher) {
    await Promise.all([teacherHome(user), refreshFeedbackBadge()]);
  } else {
    // Reuse the class and points already shown. Asking for the leaderboard
    // a second time would consume another request from Alex's allowance.
    setChip(dialog?.ownerDocument.querySelector('#user .chip-pts')?.textContent || '');
    await studentHome(user);
  }
  for (const control of document.querySelectorAll('button, a, input, select')) {
    control.setAttribute('aria-disabled', 'true');
    control.tabIndex = -1;
    control.removeAttribute('href');
  }
} catch {
  document.getElementById('app').textContent = 'Could not load the comparison. Close this view and try again.';
}
