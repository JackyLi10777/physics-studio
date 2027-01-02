// Drafts last only in this tab. The previous localStorage keys had no owner,
// so they cannot safely be restored on a shared school computer.
const key = (uid, saveKey) => `physics:${uid}:${saveKey}`;

// If tab storage fills up, keep only the latest edit to each open quiz
// across in-app navigation. Never write it to persistent or shared storage.
const temporary = new Map();
export function clearTemporaryDrafts() {
  temporary.clear();
}

export function quizDraft(uid, saveKey) {
  const slot = key(uid, saveKey);
  if (temporary.has(slot)) return { ...JSON.parse(temporary.get(slot)), temporary: true };
  try {
    const data = uid && JSON.parse(sessionStorage.getItem(slot));
    if (data?.responses && Array.isArray(data.flagged)) return data;
  } catch { /* Private browsing or a damaged draft. */ }
  return { responses: {}, flagged: [] };
}

// An assignment can be submitted again under the same receipt ID. Earlier
// tabs may still have unversioned flags, so compare only known times.
const submissionTime = receipt => receipt.submittedAt?.toMillis?.() ?? receipt.submittedAt;
export function reviewFlags(uid, attemptId, receipt) {
  const draft = quizDraft(uid, "review-" + attemptId);
  return draft.submittedAt != null && draft.submittedAt !== submissionTime(receipt) ? [] : draft.flagged;
}

export function saveReviewFlags(uid, attemptId, receipt, flagged) {
  return saveQuizDraft(uid, "review-" + attemptId, {}, flagged, {
    submittedAt: receipt.sessionId || receipt.mode === "practice" ? undefined : submissionTime(receipt),
  });
}

// A reload can interrupt the response after the server has accepted the work.
// Only carry private flags over if this tab answered the same way. A different
// device's receipt closes the draft too, but owns none of its flags.
export function reconcileDraft(uid, attemptId, receipt) {
  const slot = receipt.sessionId ? "resp-practice-" + receipt.sessionId
    : receipt.assignmentId ? "resp-asg-" + receipt.assignmentId : null;
  if (!slot) return;
  const draft = quizDraft(uid, slot);
  if (!draft.resumeId && !draft.flagged.length && !Object.keys(draft.responses).length) return;
  const ids = receipt.questionIds || [];
  const matches = ids.every(id => (receipt.responses?.[id] || "") === (draft.responses[id] || ""));
  const flags = new Set(draft.flagged.filter(id => ids.includes(id)));
  saveQuizDraft(uid, slot, {}, new Set());
  if (matches && flags.size && !reviewFlags(uid, attemptId, receipt).length)
    saveReviewFlags(uid, attemptId, receipt, flags);
}

// Derive the resume list from actual drafts. No separate index to go stale
// after a submission, or server read just to paint the student's home page.
export function practiceDrafts(uid) {
  const prefix = key(uid, "resp-practice-");
  let slots = [];
  try { slots = Object.keys(sessionStorage); } catch { /* Only temporary drafts are available. */ }
  return [...new Set([...slots, ...temporary.keys()])].filter(k => k.startsWith(prefix)).map(k => {
    const id = k.slice(prefix.length);
    const draft = quizDraft(uid, "resp-practice-" + id);
    const path = draft.origin?.learningPath;
    return { id, count: Object.keys(draft.responses).length, total: draft.total,
      pathChapter: path?.uid === uid && path.sessionId === id ? path.chapter : undefined,
      title: draft.title || "Practice", saved: draft.saved, review: draft.review, revisit: draft.revisit, mixFrom: draft.mixFrom,
      untouched: draft.untouched, position: draft.position, flagged: draft.flagged.length, temporary: draft.temporary,
      readingId: draft.origin?.reading?.uid === uid ? draft.origin.reading.id : undefined,
      lab: draft.origin?.experiment?.uid === uid ? draft.origin.experiment.slug : undefined,
      checkTopic: draft.origin?.redoPicker?.checkTopic,
      followUpSource: draft.origin?.fromQuestion,
      retrySource: draft.origin?.retryReturn?.reviewPosition, retryIds: draft.retryIds };
  }).filter(d => d.total && /^[\w-]+$/.test(d.id)).sort((a, b) => b.saved - a.saved);
}

export function saveQuizDraft(uid, saveKey, responses, flagged, set, resumeId) {
  // Keep just the latest untouched draw. An answer, jump, layout change or
  // flag turns it into an ordinary draft that another draw cannot replace.
  if (set?.untouched) {
    for (const prior of practiceDrafts(uid)) {
      if (prior.untouched && !prior.count && !prior.flagged)
        saveQuizDraft(uid, "resp-practice-" + prior.id, {}, new Set());
    }
  }
  const slot = key(uid, saveKey);
  let data;
  try {
    if (resumeId || flagged.size || Object.keys(responses).length) {
      data = JSON.stringify({ responses, flagged: [...flagged], resumeId,
        submittedAt: set?.submittedAt, allQuestions: set?.allQuestions,
        ...(set?.practice && { title: set.title, total: set.questionIds.length, saved: Date.now(),
          position: set.questionIds.indexOf(resumeId) + 1,
          untouched: set.untouched, review: set.review, revisit: set.revisit, origin: set.origin, mixFrom: set.mixFrom,
          retryIds: set.origin?.retryReturn?.reviewPosition && set.questionIds }) });
      sessionStorage.setItem(slot, data);
    } else {
      sessionStorage.removeItem(slot);
    }
    temporary.delete(slot);
    return true;
  } catch {
    if (data && saveKey.startsWith("resp-")) temporary.set(slot, data);
    else temporary.delete(slot);
    return false;
  }
}
