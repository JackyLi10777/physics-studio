# Physics Studio

I built this on [SYSS Physics Practice](https://github.com/syssch/physics), my physics teacher’s project. I wanted to show what it would feel like to pick up an unfinished assignment on a phone, check a calculation and come back to the same question.

[**Run it with an AI agent**](docs/TRY-LOCALLY.md) · [**Download ZIP**](https://github.com/JackyLi10777/physics-studio/archive/refs/heads/main.zip) · [老師試用指南](docs/TEACHER.md)

![The next topic in Force and Motion, with the nearest assignment alongside it](docs/learn.png)

## Try both sides of one class

Choose **Try as student**. You’re Alex, one of 12 students in a fictional class. You can switch to the teacher, Ms Lam, in the same tab. To jump straight to the first question, choose **Answer “Light at a boundary”** on the welcome page.

1. **Alex** — Open **Assignments** (**Work** on a phone). Choose **Light at a boundary**, answer one question and go back. The row now shows **1/3 answered**. Select **Resume**, finish the other two and submit.
2. Select **Teacher** at the top of the result. You’ll see the same assignment from Ms Lam’s side, with **1 of 12 submitted**. Choose **Release answers & solutions now** and confirm.
3. Select **Student** at the top to read the three worked solutions as Alex.

I couldn’t access my teacher’s question bank. I used AI to write the 104 sample questions, answer choices and solutions, and to make the six question diagrams. That includes the two-ball example. The examples let you try the workflow. The questions on the school site will differ.

![An assignment that is ready to start and one with a saved answer](docs/assignments.png)

## What changed?

I compared the trial with [the revision I started from](https://github.com/syssch/physics/tree/aa012f438503a727bb1d7fb0abced9aaf69422e0). The school site may have changed since then.

| Task | Starting point | Try it in Physics Studio |
| --- | --- | --- |
| Find homework | A table on the home page lists assignments and their status. | Pick a highlighted day in **Next 7 days** to jump to the work due that day. Unsubmitted work moves to **Missing** when the deadline passes. |
| Choose practice | Pick a book, chapter, subtopic or skill, or leave a filter on All. | On **Learn**, revisit a question you corrected three days ago or focus on the topic with the most mistakes. **Mix topics** lets you pick several chapters across units. |
| Check an answer | Submit the set to see the answers. | In practice, check and lock one answer at a time. For assignments, the teacher decides when solutions appear. |
| Revisit a guess | Redo mistakes and blank answers. | Mark a question **Unsure**, even if you get it right. Under **Review → Marked unsure**, choose **Test myself** to try it again without changing your score. |
| Test a prediction | Open a separate simulation. | Open a linked experiment beside the question. Change one value, compare the two paths and check the calculation. There are 11 experiments to explore. |
| Set homework | Pick questions, arrange them and create the assignment. | Preview the student’s paper as you edit, save a draft and review the class, deadline and answer settings before assigning. |
| Plan the next lesson | Open the class results and check individual responses. | In **Classes**, choose **Check hand-ins** to see who still owes work, or **Plan discussion** to find common wrong answers. Project selected questions without names or use them to draft a follow-up. |

## Try a question in the lab

In **Assignments → Done**, open **Motion essentials**. At Q1, choose **Explore · Horizontal launch**. What happens to the flight time if the height goes from 2.5 m to 10 m? Select **10 m** to compare the paths, then **Show calculation** to check your reasoning. On a phone, **View Q1** brings the question back without losing the readings.

![The question and its solution alongside a comparison of two launch heights](docs/question-lab.png)

## Run on your computer

Install [Node.js](https://nodejs.org/) 22.12 or later with npm. Extract the ZIP into a new folder. On Windows, double-click **Start-Physics.cmd**. You can also run these commands from the folder containing `start.mjs` (use `npm.cmd` in Windows PowerShell).

```sh
npm ci --ignore-scripts --omit=dev --no-audit --no-fund
node start.mjs
```

Open the address printed in the terminal. First setup downloads the packages from npm and a fixed revision of my teacher’s project from GitHub. The launcher checks the source files and applies my changes on your computer.

The trial runs locally with sample accounts and an in-memory class. You can switch roles freely. No school sign-in is needed. Keep the same student tab for unfinished work. Press **Ctrl+C** to stop the server. Restarting it gives you a fresh class. Optional PhySim links open a separate site.

[How the changes fit together](docs/DESIGN.md) · [Ask an AI agent to review one change](docs/AI-REVIEW.md)
