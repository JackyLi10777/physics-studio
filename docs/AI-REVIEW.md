# Try one change in DSE Practice

[Run the sample class](TRY-LOCALLY.md) or [watch one lesson](lesson.gif). Pick the part you would like to try. Each row is a separate starting point. The first prompt is for review. The second is for an approved local edit.

| Idea | Start here | What to check |
| --- | --- | --- |
| Find and resume homework | [Assignments](../studio/js/assignments.js), [drafts](../studio/js/drafts.js), `loadAssignments` in [student changes](../changes/js/student.js.edit) | Answer one question, leave, then resume. Change the deadline in another tab. |
| Prepare an assignment | [Preparation](../studio/js/preparation.js), `assignmentBuilder` in [teacher changes](../changes/js/teacher.js.edit) | Reorder a question. Check the student preview, saved draft and final order. |
| Discuss one question | `lessonPlan`, `present` and `tally` in [classroom.js](../studio/js/classroom.js), `checkDiscussion` in [functions](../changes/functions/index.js.edit) | Compare 12 hand-ins with 10 votes. Withdraw the answers from another tab. Check that no names, votes or solutions remain on the projection. |
| Practise after a correction | `showTransfer` in [student changes](../changes/js/student.js.edit), `reviewPool` and `afterCorrections` in [functions](../changes/functions/index.js.edit) | Correct a mistake, then try a different question in the same subtopic. Verify that a later retry cannot replace the first result. |
| Connect a question to a lab | [Inquiry](../studio/js/inquiry.js) and [horizontal launch](../studio/js/launch.js) | Go back to the question on a phone and return to the experiment. Check both readings. |
| Check diagrams and print | [Figures](../studio/js/figures.js), [paper layout](../studio/js/paper-layout.js), `showPaper` in [teacher changes](../changes/js/teacher.js.edit) and [Word output](../changes/js/docx.js.edit) | [Compare the same three questions](DESIGN.md#check-a-paper) on screen, in PDF and in Word. |

The **Teach a lesson** guide, **Compare** views, role switcher and simulated hand-ins let you evaluate these ideas locally. They use a fictional class. Leave the school's own sign-in and class records in place.

## Review one idea

```text
Act as my engineering reviewer. Compare the Physics Studio trial in https://github.com/JackyLi10777/physics-studio with the pinned DSE Practice (syssch/physics) revision named in tools/base.mjs. Keep this review read-only.

Pick one change worth adopting in my current project. Unless I name a different workflow, start on Classes. Use Compare home to see the pinned teacher dashboard with the same sample class. Then return to Studio, switch assignments and check who still needs to submit. Read docs/DESIGN.md and trace the relevant UI, state, data reads and server checks. If a local trial is available, use only its synthetic data. Use separate student and teacher tabs on the same local origin. Do not connect to a school backend or access school data.

Show me the original behaviour, the trial behaviour and the smallest useful change. Point to exact functions and files in both projects. Identify any differences between the pinned revision and my current code before proposing edits. Keep my question text, diagrams, answer keys, scoring and release policy intact. Check keyboard use, narrow screens and the case where a student returns after a teacher changes an assignment.

Report observed outcomes separately from assumptions. Include any server or permission changes the idea depends on, and one short way to verify it. Stop at the recommendation. Do not edit, commit, deploy or send anything.
```

## Implement a selected change locally

Replace the line beginning with “Selected change” before copying the prompt.

```text
Selected change: [one idea from the table and what I want the user to be able to do]

Work in my local DSE Practice project. Implement only the selected change in a separate local branch. If I have not selected a change or the target checkout is ambiguous, ask me before editing. Preserve any existing work.

Use https://github.com/JackyLi10777/physics-studio as a design and behaviour reference. Read docs/DESIGN.md and the matching row in docs/AI-REVIEW.md. Compare my current code with the source revision in tools/base.mjs. Look for an equivalent feature already present. Reuse it where possible. The .edit files describe changes against a fixed revision. Read the assembled code in a separate trial folder if helpful. Adapt the behaviour to my current code rather than copying the generated folder.

Use synthetic records for development. Preserve the existing questions, diagrams, marking, submission limits, sign-in, permissions and release decisions. Keep the trial roles, fake services and sample records out of my project. If a server change is needed, check access there and test both an allowed and a withheld result. Stop for a decision if the change needs a new school policy or access to live data.

Exercise the selected workflow on desktop and a narrow screen. Include the case in the table and one realistic interruption. Use existing checks where they cover the change. Report what I can try, which files changed, what passed, what still needs verification and how to revert the local change. Leave the diff for me to review. Do not upload, push, deploy or connect to school services.
```
