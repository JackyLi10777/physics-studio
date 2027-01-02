# How Physics Studio fits together

[Run the local trial](TRY-LOCALLY.md) first. Use **Compare home** on **Learn** or **Classes** to compare the same class from either role.

## Where to read the code

The starting point is my teacher’s [DSE Practice at b8b5e62](https://github.com/syssch/physics/tree/b8b5e623a8a712528f33d9542f62152248d2dc81). The launcher builds a working copy in `.studio/` inside the downloaded folder. It leaves any other checkout on your computer alone.

| Location | Contents |
| --- | --- |
| `studio/js/`, `studio/css/` | New screens, experiments, shared interaction code and styles. |
| `changes/` | Edits to existing files, including the student, teacher and quiz code, functions, database rules, indexes and tests. |
| `tools/base.mjs`, `tools/prepare.mjs` | Source revision, file checks and assembly. The first launch downloads the archive from GitHub. Later launches can reuse verified inputs. |
| `.studio/base/` | Local reference files. Compare these with the assembled files in `.studio/` to read the changes in context. |
| `trial/` | Role selector, fictional class, AI sample content, local browser connection and server. |

The launcher normalises line endings, substitutes example email domains and updates asset versions before applying edits. Each `.edit` block starts with `@@ start removed added @@` followed by the new lines. Line numbers start at 1 and refer to the original file. The launcher checks the assembled file against a second SHA-256 digest. Changes made directly to generated files can disappear on the next start.

## Compare both versions

[compare.mjs](../trial/compare.mjs) matches the current screen to a view in the pinned source. [reference.mjs](../trial/reference.mjs) renders it in a separate document with local fonts and the same sample class. The comparison skips sign-in and the live router. Its [bridge](../trial/bridge.mjs) forwards document reads and counts, reuses the current practice or results summary and suppresses writes. Closing it removes the document and returns focus to the comparison button.

The original assignment list is on Home. The original assignment editor starts blank and leaves the Studio draft alone. During a quiz, the preview reads the selections on the current screen, including unsaved choices. Teacher results use the same assignment ID. A released student receipt stays in Studio.

Both quiz layouts follow the question the student last used or jumped to. On narrow screens, **Fit width** scales the reference editor only. The original time labels use the device clock. Studio shows school deadlines in Hong Kong time.

In Studio, **Learn** links the counters to the corresponding work and results. A hand-in or reset in another tab invalidates the earlier progress request. **Classes** uses the submission count already loaded for each assignment. Changing the selected title updates the deadline and actions without opening a report. When another teacher tab publishes or edits an assignment, the dashboard reloads just that class, keeping the current selection where possible. The teacher tour skips actions that are unavailable, such as a discussion before anyone submits.

## Follow one assignment

The optional [lesson guide](../trial/lesson.mjs) starts with an editable draft and follows the ID of the assignment actually created. [submitClassmates](../trial/seed.mjs) uses the sample submission handler for the other 11 students if requested. Alex submits through the normal quiz. The role links, classmates and same-tab guide bookmark belong to the demo. Leave them out of a school integration.

**Open Alex in a new tab** keeps the guide on Ms Lam’s results. The [trial bridge](../trial/bridge.mjs) uses `BroadcastChannel` on one local origin. A notice prompts a fresh read. The guide checks for Alex’s own submission, even if other students have submitted. An open editor keeps its draft, and a presentation waits for a private screen before refreshing the report. A teacher update supersedes a student’s pending check for answers. The review API decides which solutions can be shown.

1. In `.studio/js/student.js`, `loadAssignments` reads the student’s assignments and submissions separately from the recent practice feed. A long run of practice should never make a submitted assignment look unfinished.
2. [assignments.js](../studio/js/assignments.js) groups the rows by status and due date. The seven-day strip uses Hong Kong dates. A timer updates the list at the next deadline or midnight. **Missing** means the deadline has passed and there is no submission. The class filter appears when there are multiple classes. Returning to the list restores the relevant row or offers a link to its new section.
3. [drafts.js](../studio/js/drafts.js) and `.studio/js/quiz.js` keep work in progress separate from a submission. A checked practice answer locks that choice. Assignment solutions follow the teacher’s release setting. The review request checks that decision again.
4. In `.studio/js/teacher.js`, start with `assignmentBuilder`, `assignmentRows` and `resultsView`. The title opens the question breakdown. The submission count opens the student list. [classroom.js](../studio/js/classroom.js) supports a discussion and a follow-up using selected questions.
5. The local [bridge](../trial/bridge.mjs) links the student's receipt to the teacher's results for that assignment. It tells other tabs when a submission, reset or assignment change needs attention. It sends no answers. A new submission waits for the teacher to finish an edit before offering to reload the results.
6. The [server](../trial/server.mjs) runs the handlers with test doubles and keeps the class in memory. The browser can reuse versioned static files and vendor assets for five minutes. Pages, responses to classroom requests and question figures stay out of the HTTP cache.

Before showing responses, answers or working, the presentation calls `checkDiscussion` again. The teacher enters a show of hands for the current slide only. `comparison` uses separate denominators for submissions and votes. Blank submissions count towards the class total. Empty voting fields mean zero. The vote stays in the slide and is discarded on exit.

## From a result to the next question

- **Learn** uses the existing progress read to suggest a small set. A corrected mistake becomes eligible for recall after three days. Otherwise the suggestion favours the topic with the most current mistakes. A draft takes priority.
- **Marked unsure** is private to the browser tab. [Test myself](../studio/js/recall.js) checks the receipt before opening a set and checks assignment access again before showing a solution. This self-test creates no new submission.
- **Try a different question** uses `afterCorrections` in [the functions changes](../changes/functions/index.js.edit). It pairs a correction with the first later eligible practice attempt at a previously untried question in the same book and subtopic. The student can also encounter that question through ordinary practice. `showTransfer` in [the student changes](../changes/js/student.js.edit) links directly to both questions. An old tab refreshes its suggestion if another tab has already completed it. A reserved question can hide a pair without promoting a later attempt to first place.
- [Inquiry](../studio/js/inquiry.js) keeps a linked question and its experiment together. On a small screen the view switches between them, so the student keeps the same readings.

## Check a paper

Open **Check diagrams, tables & equations → Preview & print** in a fresh trial. This opens a separate tab with three existing samples. Keep their order for this check.

| Item | Compare the preview with the printed page |
| --- | --- |
| Q1 · diagram | The arrows read 4 m/s and 8 m/s. Both heights are labelled h. |
| Q2 · table | The two rows stay aligned. P has 0.50 kg and 12 K. Q has 1.50 kg and 8 K. |
| Q3 · equation | The mass reads 2.0 × 10⁻²⁹ kg. Look for the minus sign, superscript and units. |

Compare **Student copy** with **Teacher copy**. The student sees the same questions in the same order. Only the teacher gets the key (B, A, D) and three worked solutions. Switch back before printing the student paper. Check **Print / Save as PDF** and **Download Word (.docx)** separately.

For original material, use an authorised local copy of the school project. Choose one existing example of each layout there. Compare its source with the student view, teacher preview, released working and both print copies. Check figure labels, option order, units and page breaks. Keep the originals in that environment and record any mismatch by view and question number. The sample check covers only the formats exercised here.

## What to compare before adopting a change

Use [the review prompt](AI-REVIEW.md) to trace one idea against the current school project. The sample data and role switcher belong to the trial. School sign-in, real question formatting, file access and deployed database permissions need a separate check in the school environment. For an assignment change, compare the matching functions, rules and indexes as well as the screen.

Useful cases include a student who has worked through many practice sets, an interrupted submission, a teacher changing a deadline and an answer key being released or withdrawn while a student is away. For a diagram, compare the question, student preview, worked solution and print copy.

## Run the checks

Use a separate extracted copy for development. Include the test dependencies with the first command. In Windows PowerShell use `npm.cmd`.

```sh
npm ci --ignore-scripts --no-audit --no-fund
node start.mjs --test
```

These checks use synthetic records. For a browser walkthrough, follow [the teacher guide](TEACHER.md). The student and teacher tabs must use the same local address.

## Typography and assets

The student path uses [Nunito](../assets/Nunito-OFL.txt) for headings. The teacher pages use Plus Jakarta Sans, with Inter for body text and JetBrains Mono for small labels in the original dashboard. Static font weights preserve the hierarchy on browsers that render variable weights alike. The launcher serves the Latin fonts locally from the Fontsource packages. Each package includes its OFL licence.

The interface also uses Tabler Icons, MathJax and DOMPurify. The [package lock](../package-lock.json) records the exact package versions.
