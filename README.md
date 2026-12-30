# Physics Studio

An offline physics worksheet and lab for students and teachers. Mix topics, try an experiment mid-question and find the answers you got right by guessing.

[Download the demo](https://github.com/JackyLi10777/physics-studio/archive/refs/heads/main.zip) · [What changed](#what-changed) · [繁體中文對照及試用指南](docs/TEACHER.md) · [AI review prompt](docs/AI-REVIEW.md) · [Design notes](docs/DESIGN.md)

Extract the ZIP and open **index.html** in a browser. No install, login or server. Start in **Lab** if you have no worksheet handy.

## Where the questions come from

**I did not have access to the teacher’s original question bank.** The [public repository’s test files](https://github.com/syssch/physics/blob/aa012f438503a727bb1d7fb0abced9aaf69422e0/tools/make_test_fixtures.py#L1-L7) preserve the structure of the material but replace the questions, options, answers and explanations with synthetic data.

- **This download** starts with three blank answer rows. Use your own worksheet or attach permitted images in **Teacher**. Topic icons are navigation aids. The two-ball lab is an independent simulation.
- **Earlier local walkthroughs** used AI-written questions, choices and worked answers, with diagrams drawn for those examples. That includes the two-ball question. These examples were created to try the interface and are absent from this download.
- **The comparison below** covers the controls and workflow. It cannot establish that a question, diagram or solution matches the teacher’s version. For a like-for-like check, use the same authorised question and working in both views. [Teacher walkthrough](docs/TEACHER.md#用同一題比較).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/learn-dark.png">
  <img alt="Learn with a topic path, a three-row answer sheet and a shortcut to the flight lab" src="docs/learn.png">
</picture>

## What changed

The comparison uses [syssch/physics at aa012f4](https://github.com/syssch/physics/tree/aa012f438503a727bb1d7fb0abced9aaf69422e0) as a reference. Physics Studio is an independent demo. [Compare the code paths](docs/DESIGN.md#where-to-compare).

| Task | Reference platform | Physics Studio |
| --- | --- | --- |
| Mix topics | Choose a book, chapter or subtopic to filter a practice set. | Tick topics across units. Add **Circuits** to a mechanics sheet without losing earlier choices. Each topic creates one row for your own material. |
| Find a question | Scroll through the paper and track the answered count. | Tap a number on the answer sheet to jump to that question. See your choice, a blank or an unsure mark beside each number. |
| Try an experiment | **Simulations** opens a separate site in a new tab. | Change a launch speed in **Lab**, then use **Back to Q…** to return to the same answer. The simulation keeps its settings. |
| Check before submitting | A confirmation tells you how many answers are missing. | **Check sheet** lists the exact blanks and uncertain answers separately. Tap **Q2** to fill it in. |
| Review a lucky guess | Review the full paper with answers and working once released. | **Needs another look** gathers blanks, mistakes and answers you flagged, even when correct. |
| Reorder a worksheet | Moving Q4 to the top takes three presses of the up arrow. | Choose **Q1** as the destination. The original image, working, key and response move together. |

### A correct answer worth revisiting

The same four-question sheet, from first choice to review. Q1 was a guess, Q2 was left blank and Q4 was wrong. **Needs another look** keeps all three and leaves out Q3, which was correct and unflagged.

<p>
  <img width="31%" alt="Q1 has answer A and a question mark because the student is unsure" src="docs/unsure.png">
  <img width="31%" alt="Check sheet links to blank Q2 and uncertain Q1 separately" src="docs/check.png">
  <img width="31%" alt="After release, the filtered review shows Q1 correct but unsure, Q2 blank and Q4 incorrect" src="docs/review.png">
</p>

On a phone, the five destinations sit along the bottom. On a larger screen they move to the left. Compare the [light](docs/learn.png) and [dark](docs/learn-dark.png) views. The mascot, navigation and topic artwork adapt to the theme. Worksheet images keep their original colours.

## Try it in two minutes

1. Open **Lab**. Drag the time slider halfway, change ball B’s speed and open **Show calculation**. Compare the two times and distances at the same instant.
2. In **Learn → Mix topics**, select topics across units. Each topic adds a row to the answer sheet. Use your own printed worksheet, or attach a non-sensitive image in **Teacher**.
3. In **Teacher**, use **Add image** for the question and **Add solution** for the original working. Both are optional. Set a key and change a question number. Try the sheet as a student. Mark a choice **Unsure**, visit the lab and use **Back to Q…** to return with the same choice.
4. **Check sheet** lets you jump to any blank or unsure answer by number. Submit, return to **Teacher**, then **Release answers**. In **Review**, turn on **Needs another look**. A correct answer you flagged still appears. Expand a row marked **Solution** to compare the original working with the question.

<p>
  <img width="30%" alt="Selecting topics across units" src="docs/topics.png">
  <img width="30%" alt="Reordering a worksheet in Teacher" src="docs/worksheet.png">
  <img width="30%" alt="Two trajectories at half the flight time" src="docs/flight.png">
</p>

## What this demonstrates

The student and teacher views share one tab so a single reviewer can play both parts. An answer key in this prototype is visible to anyone using the teacher view. Use it for interface review only. School sign-in, secure marking, class records and real assignments belong in the host platform.

A selected image is displayed from a local browser object URL. Nothing is uploaded by the app. Refreshing clears the working sheet, keys and lab settings.

## Project

An independent portfolio project by [JackyLi10777](https://github.com/JackyLi10777), developed with AI assistance. The starting point for the design study was [syssch/physics](https://github.com/syssch/physics). This repository contains the standalone interface demonstration, with its own navigation, worksheet state and simulation. It has no connection to a school backend.

The robot illustrations were created for this project. The bundled Nunito fonts are distributed under the [SIL Open Font License](assets/Nunito-OFL.txt).
