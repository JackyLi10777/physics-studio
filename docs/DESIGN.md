# Design notes

## The paper is the source

Students may already be holding a worksheet. The demo therefore works as a numbered answer sheet with optional local images. No question text is generated. The lab has a separate route and its own numbers.

## A row keeps its identity

In `studio.js`, the sheet is an ordered list of objects. The topic, question and solution image URLs, choice, flag and optional key travel together. Moving a row changes its position. Before practice begins, the first row opens first. Once work has started the active row follows a move. Mixing topics retains the rows still selected.

## Confidence and correctness answer different questions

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

## Moving ideas into a school platform

Use the platform's stable question IDs, server-issued attempts and existing marking service. Recheck release status when returning to a result. Keep unapproved solutions out of the client entirely. A classroom projection should exclude private notes, student names and keys until the teacher deliberately reveals them.

The demonstration intentionally has no server, permissions, database, telemetry or build step. Its role switch is for one reviewer on one device. No changes to the reference platform are needed to try it.
