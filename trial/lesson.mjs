// Optional walkthrough. The assignment editor, quiz, results and release button
// own the work. The guide follows a confirmed assignment ID and links the roles.
import { el } from '/js/ui.js';
import { readPreparation, writePreparation, defaultDue } from '/js/preparation.js';

const query = new URLSearchParams(location.search);
const teacher = query.get('as') === 'teacher';
let id = query.get('lesson');
if (teacher && id === 'paper' && location.hash === '#/t/paper') {
  // Open in a separate tab and use the existing editor, including its print
  // and Word exports. The same samples cover a diagram, table and equation.
  if (!readPreparation('t1','paper')) writePreparation('t1','paper',{
    fields:{title:'Physics · Reading data', pages:'both'},
    ids:['lab1','lab33','lab77'], summary:'Choose Preview & print, then compare both copies',
  });
  history.replaceState(history.state, '', '/?as=teacher#/t/paper');
} else if ((id === 'start' && teacher) || /^id\w+$/.test(id)) guide();

function guide() {
  const app = document.getElementById('app');
  const bar = document.querySelector('.try');
  const region = el('aside', {id:'lesson-guide', 'aria-label':'Guided lesson', hidden:true});
  const bookmark = 'studio:lesson';
  const setup = '#/t/assign/demo';
  const draft = readPreparation('t1', 'class:demo');
  const peers = el('input', {id:'lesson-peers', type:'checkbox', checked:!draft});
  const options = el('label', {}, [peers, 'Include 11 sample submissions']);
  const preference = bookmark + ':classmates';
  let added, failed, assigned, screen, saved, handedIn;
  try {
    saved = sessionStorage.getItem(bookmark);
    // Going back to an old assignment must not replace a newer lesson.
    if (performance.getEntriesByType('navigation')[0]?.type === 'back_forward' &&
        !saved?.includes('lesson=' + id + '#') && !saved?.includes('lesson=' + id + '&')) {
      clearRoute();
      return;
    }
    if (draft && saved?.includes('lesson=start')) peers.checked = sessionStorage.getItem(preference) === 'yes';
  } catch { /* An existing draft always starts with sample submissions off. */ }
  bar.after(region);
  const prior = draft && !saved?.includes('lesson=start');
  function saveChoice() {
    try { sessionStorage.setItem(preference, peers.checked ? 'yes' : 'no'); } catch {}
  }
  peers.addEventListener('change', saveChoice);
  if (id === 'start' && location.hash === setup && !draft) {
    saveChoice();
    added = writePreparation('t1', 'class:demo', {
      ids:['lab103','lab5','lab14'],
      fields:{title:'Time in the air', due:defaultDue(), reveal:'manual'},
      summary:'Sample lesson',
    });
  }
  const route = (asTeacher, answers = false) => '/?as=' + (asTeacher ? 'teacher' : 'student') + '&lesson=' + id + (answers ? '&view=answers' : '') +
    (id === 'start' ? setup : (asTeacher ? '#/t/results/demo/' : '#/do/demo/') + id);
  function remember(next) {
    saved = next;
    try {
      if (next) sessionStorage.setItem(bookmark, next);
      else sessionStorage.removeItem(bookmark);
    } catch { /* The in-page guide also works without a saved shortcut. */ }
  }
  function clearRoute() {
    query.delete('lesson');
    query.delete('view');
    history.replaceState(history.state, '', '?' + query + location.hash);
  }
  function finish() {
    remember(null);
    observer.disconnect();
    window.removeEventListener('lesson-assigned', onAssigned);
    window.removeEventListener('lesson-report', onReport);
    bar.removeEventListener('click', switchRole);
    region.remove();
    clearRoute();
    app.focus({preventScroll:true});
  }
  function switchRole(event) {
    if (id === 'start' || screen === 'away' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        !event.target.closest('.roles a')) return;
    event.preventDefault();
    location.href = route(!teacher, screen === 'answers');
  }
  bar.addEventListener('click', switchRole);
  function onAssigned({detail}) {
    if (id !== 'start' || (detail.receipt && readPreparation('t1','class:demo')?.pending !== detail.id)) return;
    id = detail.id;
    assigned = true;
    failed = detail.failed;
    query.set('lesson', id);
    history.replaceState(history.state, '', '?' + query + location.hash);
    remember(route(false));
  }
  function onReport({detail}) {
    if (detail.id === id) handedIn = detail.handedIn;
  }
  window.addEventListener('lesson-assigned', onAssigned);
  window.addEventListener('lesson-report', onReport);

  function step(key, number, title, hint, action, extra) {
    if (screen === key) return;
    screen = key;
    region.dataset.step = key;
    const progress = el('span', {class:'lesson-progress', 'aria-label':'Lesson step ' + number + ' of 4'}, [
      number + ' / 4', el('span', {'aria-hidden':true}, [1,2,3,4].map(n => el('i', {class:n <= number ? 'lit' : ''})))
    ]);
    const close = el('button', {type:'button', class:'lesson-close', 'aria-label':'Exit lesson guide',
      title:'Exit lesson guide', onclick:finish}, '×');
    region.hidden = false;
    region.replaceChildren(el('div', {}, [progress, el('div', {class:'lesson-copy'}, [
      el('strong', {}, title), hint ? el('span', {}, hint) : null, extra,
    ]), action, key !== 'done' && key !== 'unavailable' && close]));
  }
  const link = (text, href) => el('a', {class:'lesson-go', href}, text);
  const button = (text, onclick) => el('button', {type:'button', class:'lesson-go', onclick}, text);
  const present = el('button', {type:'button', class:'lesson-present',
    onclick:() => app.querySelector('.present-one')?.click()});
  function follow() {
    const hash = location.hash;
    if (id === 'start' && hash === setup && app.querySelector('.assignment-editor')) {
      remember(route(true));
      const hint = added === false ? 'Choose questions and a title to begin.' :
        prior ? 'Use your draft or start in a new tab.' : '';
      const fresh = prior && el('a', {href:route(true), target:'_blank', rel:'noopener'}, 'Open a fresh lesson');
      step('set',1,'Set work for 4A', hint, fresh, options);
    } else if (teacher && id !== 'start' && saved === route(false) &&
        ((hash === '#/t' && app.querySelector('.teacher-home')) ||
         (hash === setup && app.querySelector('p > a')?.hash === '#/t/results/demo/' + id))) {
      const pair = el('a', {class:'lesson-pair', target:'_blank', rel:'noopener',
        href:'/?as=student#/do/demo/' + id,
        title:'Open Alex’s paper in a new tab and keep Ms Lam’s results here',
        onclick:() => { location.hash = '#/t/results/demo/' + id; },
      }, 'Open Alex in a new tab ↗');
      step('assigned',2,'Assignment created', failed ? 'Some sample submissions could not be added.' : '',
        link('Open as Alex', route(false)), pair);
      if (assigned) {
        assigned = false;
        region.querySelector('.lesson-go').focus({preventScroll:true});
        window.scrollTo(0,0);
      }
    } else if (!teacher && hash === '#/do/demo/' + id && app.querySelector('.assignment-quiz')) {
      remember(route(false));
      step('quiz',2,'Answer as Alex');
    } else if (!teacher && hash === '#/review/' + id + '_p0' && app.querySelector('.assignment-receipt')) {
      const waiting = app.querySelector('.assignment-receipt .release-status');
      const final = !waiting && (query.get('view') === 'answers' || screen === 'submitted' || screen === 'done');
      remember(final ? null : route(true));
      if (final) {
        step('done',4,'See the working', '', button('Finish guide',finish));
      } else {
        step('submitted',3,'Alex has handed in', '', link('Review as Ms Lam', route(true)));
      }
    } else if (teacher && hash === '#/t/results/demo/' + id && app.querySelector('.teacher-results')) {
      if (app.querySelector('.submission-update:not([hidden])')) {
        remember(route(true));
        if (app.querySelector('.editbox:not([hidden])')) {
          step('editing',3,'Class results changed','Save or cancel your edit first.');
        } else step('updates',3,'Review as Ms Lam','Reload results to continue.');
        return;
      }
      if (handedIn === false) {
        remember(route(false));
        step('unfinished',2,'Alex hasn’t handed in yet','',link('Open as Alex', route(false)));
        return;
      }
      const released = app.querySelector('.release-row [data-ready]')?.dataset.ready === 'true';
      const answers = route(false, true);
      remember(released ? answers : route(true));
      if (released) {
        // Use the same selected question and release checks as the results page.
        const selected = app.querySelector('.question-index [aria-pressed="true"] span');
        present.hidden = !selected || !!selected.closest('[hidden]');
        const restricted = app.querySelector('.discussion-restriction');
        if (!present.hidden) present.textContent = 'Present ' + selected.textContent + (restricted ? '' : ' & take a vote');
        step('answers',4,'Alex can see the answers', '',link('View as Alex', answers), present);
      } else step('release',3,'Review as Ms Lam','Check the class results, then release the answers.');
    } else if (app.firstElementChild?.matches('.error,p:not([role="status"],.muted)')) {
      step('unavailable',1,'Lesson unavailable','',button('Exit guide', finish));
    } else if (app.querySelector('section')) {
      const next = [route(false), route(true), route(false,true)].includes(saved) ? saved : route(teacher);
      step('away', id === 'start' ? 1 : next === route(false) ? 2 : next === route(true) ? 3 : 4,
        'Lesson in progress','',link('Return to lesson', next));
    }
  }
  const observer = new MutationObserver(records => {
    if (records.some(r => r.target === app || r.attributeName === 'data-ready' ||
        (r.attributeName === 'hidden' && r.target.matches('.submission-update, .editbox')) ||
        (screen === 'answers' && (r.target.matches('.question-analysis') ||
          (r.attributeName === 'hidden' && r.target.parentElement?.matches('.teacher-results')))))) follow();
  });
  observer.observe(app, {childList:true, subtree:true, attributes:true, attributeFilter:['data-ready','hidden']});
  follow();
}
