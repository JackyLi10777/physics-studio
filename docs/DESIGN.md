# Design notes

Physics Studio is based on [SYSS Physics Practice by my physics teacher](https://github.com/syssch/physics). The original platform shaped the practice and review flows. This demo lets one person try both sides of a worksheet in a single browser tab.

## The paper is the source

Students may already be holding a worksheet. The demo therefore works as a numbered answer sheet with optional local images. No question text is generated. The lab has a separate route and its own numbers.

## A row keeps its identity

In `studio.js`, the sheet is an ordered list of objects. The topic, question and solution image URLs, choice, flag and optional key travel together. Moving a row changes its position. Before practice begins, the first row opens first. Once work has started the active row follows a move. Mixing topics retains the rows still selected.

## Confidence and correctness answer different questions

Before submission the numbered buttons lead back to the paper. A flagged blank appears once under Unanswered with a question mark. This list uses only the student's choices and flags.

An unsure mark belongs to the student. A key belongs to the worksheet. Review includes blanks and unsure marks before release, then adds mistakes. The student view only shows attached solutions after release. A teacher can share the working without a letter key. Only keyed rows count towards the score. A second attempt keeps the worksheet and clears responses.

## One clock, two paths

`lab.js` computes vertical position and both horizontal distances from the same instant. The plot, table and working share that instant. Changing speed pauses playback. Reduced motion replaces playback with steps. The app keeps lab state in memory when changing views.

## Where to look

| File | Responsibility |
| --- | --- |
| `index.html` | Static shell and resource policy |
| `studio.js` | Navigation, sheet, local images, teacher and student views |
| `studio.css` | Colour tokens, typography, layout and mobile navigation |
| `illustrations.js` | Topic navigation icons, separate from worksheet images |
| `tour.js`, `tour.css` | Optional spotlight tour, keyboard dismissal and scroll restoration |
| `lab.js`, `lab.css` | Horizontal launch model and controls |

## Where to compare

These links point to [syssch/physics at aa012f4](https://github.com/syssch/physics/tree/aa012f438503a727bb1d7fb0abced9aaf69422e0), the version used for this design study. Check the current checkout before proposing changes.

| Try in Physics Studio | Starting point in the reference platform | What to check |
| --- | --- | --- |
| Leave a question for the flight lab and use **Back to Q…**. | [Student navigation](https://github.com/syssch/physics/blob/aa012f438503a727bb1d7fb0abced9aaf69422e0/js/chrome.js#L12) links to a [separate simulations site](https://github.com/syssch/physics/blob/aa012f438503a727bb1d7fb0abced9aaf69422e0/js/chrome.js#L56). | Keep access to the broader simulation library. For an in-page activity, return to the same question with the selection intact. |
| Leave a blank, flag a different question and use **Check sheet**. | [runQuiz](https://github.com/syssch/physics/blob/aa012f438503a727bb1d7fb0abced9aaf69422e0/js/quiz.js#L11) already keeps responses by question ID and confirms unanswered submissions. | Can a student go straight to the blank and keep their other answers? Keep confidence marks separate from answers sent for marking. |
| Move the last worksheet row to the top. | [questionPicker](https://github.com/syssch/physics/blob/aa012f438503a727bb1d7fb0abced9aaf69422e0/js/teacher.js#L335) already reorders IDs for assignments and papers. | Can a teacher move a question in one action as well as one place at a time? Verify the same order in the paper and key. |
| Review an unsure but correct answer before and after release. | [showReview](https://github.com/syssch/physics/blob/aa012f438503a727bb1d7fb0abced9aaf69422e0/js/quiz.js#L58) passes released material to [renderQuestion](https://github.com/syssch/physics/blob/aa012f438503a727bb1d7fb0abced9aaf69422e0/js/questions.js#L179). [getReview](https://github.com/syssch/physics/blob/aa012f438503a727bb1d7fb0abced9aaf69422e0/functions/index.js#L651) and [canReveal](https://github.com/syssch/physics/blob/aa012f438503a727bb1d7fb0abced9aaf69422e0/functions/index.js#L153) govern access. | Keep the existing question renderer, diagrams, solution and feedback actions. Before release, the student may see their own flag but no correctness or working. |
| Choose topics from different units. | [practicePanel](https://github.com/syssch/physics/blob/aa012f438503a727bb1d7fb0abced9aaf69422e0/js/student.js#L72) sends single filters to [startPractice](https://github.com/syssch/physics/blob/aa012f438503a727bb1d7fb0abced9aaf69422e0/functions/index.js#L208). | A mixed draw needs server support. Check chapter access, exclusions for open assignments, overlapping topics and a short supply of questions before offering a count. |

For a first trial, try the jump to the first blank with a synthetic worksheet. It fits within the existing answer flow and can be assessed without changing the question bank or marking service. The demo's local image picker and shared role switch are only there to let one person try both sides offline.
