# Physics Studio

I built this on [SYSS Physics Practice](https://github.com/syssch/physics), my physics teacher’s project. I wanted to show what it would feel like to pick up an unfinished assignment on a phone, check a calculation and come back to the same question.

[**Run it with an AI agent**](docs/TRY-LOCALLY.md) · [**Download ZIP**](https://github.com/JackyLi10777/physics-studio/archive/refs/heads/main.zip) · [老師試用指南](docs/TEACHER.md)

![The next topic in Force and Motion, with the nearest assignment alongside it](docs/learn.png)

## Try both sides of one class

Open **Try as student** and **Try as teacher** in separate tabs at the same local address. Alex and Ms Lam share a fictional class of 12 students.

1. **Alex** — Open **Assignments** (**Work** on a phone). Choose **Light at a boundary**, answer one question and go back. The row now shows **1/3 answered**. Select **Resume**, finish the other two and submit.
2. **Ms Lam** — In **Classes**, click the title **Light at a boundary**. Check the submission, choose **Release answers & solutions now** and confirm.
3. **Alex** — Select **Check for answers** on the result, or reopen the assignment under **Done**. You can now read the three worked solutions.

I couldn’t access my teacher’s question bank. I used AI to write the 104 sample questions, answer choices and solutions, and to make the six question diagrams. That includes the two-ball example. The examples let you try the workflow. The questions on the school site will differ.

![An assignment that is ready to start and one with a saved answer](docs/assignments.png)

## What changed?

I compared the trial with [the revision I started from](https://github.com/syssch/physics/tree/aa012f438503a727bb1d7fb0abced9aaf69422e0). The school site may have changed since then.

| Task | Starting point | Try it in Physics Studio |
| --- | --- | --- |
| Find homework | A table on the home page lists assignments and their status. | **To do**, **Missing** and **Done** separate upcoming work, overdue work and submissions. You can see the deadline and resume a draft from the same row. |
| Choose practice | Pick a book, chapter, subtopic or skill, or leave a filter on All. | Follow a unit on **Learn** or use **Mix topics** to combine chapters from different units. |
| Check an answer | Submit the set to see the answers. | In practice, check and lock one answer at a time. For assignments, the teacher decides when solutions appear. |
| Revisit a guess | Redo mistakes and blank answers. | Flag a question while solving it. Even if you guess correctly, you can find it under **Marked unsure**. |
| Test a prediction | Open a separate simulation. | Try one of 11 experiments in the app. Change the speed of ball B in **Horizontal launch** and open **Show calculation**. |
| Set homework | Pick questions, arrange them and create the assignment. | Preview the student’s paper as you edit, save a draft and review the class, deadline and answer settings before assigning. |
| Plan the next lesson | Open the class results and check individual responses. | Open **Flight & collisions**. Under **Class discussion**, choose questions to project without student names or use them to draft a follow-up. |

![Teacher arranging a short assignment with a live student preview of the first question](docs/builder.png)

## Run on your computer

Install [Node.js](https://nodejs.org/) 22.12 or later with npm. Extract the ZIP into a new folder. On Windows, double-click **Start-Physics.cmd**. You can also run these commands from the folder containing `start.mjs` (use `npm.cmd` in Windows PowerShell).

```sh
npm ci --ignore-scripts --omit=dev --no-audit --no-fund
node start.mjs
```

Open the address printed in the terminal. First setup downloads the packages from npm and a fixed revision of my teacher’s project from GitHub. The launcher checks the source files and applies my changes on your computer.

The trial runs locally with sample accounts and an in-memory class. You can switch roles freely. No school sign-in is needed. Keep the same student tab for unfinished work. Press **Ctrl+C** to stop the server. Restarting it gives you a fresh class. Optional PhySim links open a separate site.

[How the changes fit together](docs/DESIGN.md) · [Ask an AI agent to review one change](docs/AI-REVIEW.md)
