# Physics Studio

I built Physics Studio on my teacher’s [DSE Practice](https://github.com/syssch/physics) project, previously called SYSS Physics Practice. I wanted to try a few ideas as a student. Could I pick up an unfinished assignment on my phone, test a calculation in a simulation and return to the same question?

[**Run it with an AI agent**](docs/TRY-LOCALLY.md) · [**Download ZIP**](https://github.com/JackyLi10777/physics-studio/archive/refs/heads/main.zip) · [老師試用指南](docs/TEACHER.md)

**Start with a comparison.** Choose **Try as student** or **Try as teacher**. On either home page, select **Compare home** (**Compare** on a phone) to see how [DSE Practice at b8b5e62](https://github.com/syssch/physics/tree/b8b5e623a8a712528f33d9542f62152248d2dc81) shows the same sample class. This view is read-only. **Back to Studio** returns you to your work.

![Learn shows the next assignment, a path through Force and Motion and shortcuts to Alex’s work](docs/learn.png)

## Try both sides of one class

Choose **Try as student**. You’re Alex, one of 12 students in a fictional class. You can switch to the teacher, Ms Lam, in the same tab. To jump straight to the first question, choose **Answer “Light at a boundary”** on the welcome page.

1. **Alex** — Open **Assignments** (**Work** on a phone). Choose **Light at a boundary**, answer one question and go back. The row now shows **1/3 answered**. Select **Resume**, finish the other two and submit.
2. Select **Teacher** at the top of the result. You’ll see the same assignment from Ms Lam’s side, with **1 of 12 submitted**. Choose **Release answers & solutions now** and confirm.
3. Select **Student** at the top to read the three worked solutions as Alex.

I couldn’t access my teacher’s question bank. I used AI to write the 104 sample questions, answer choices and solutions, and to make the six question diagrams. That includes the two-ball example. The examples let you try the workflow. The questions on the school site will differ.

![An assignment that is ready to start and one with a saved answer](docs/assignments.png)

## What changed?

On **Classes**, try **Show me how**. Then switch from **Flight & collisions** to **Motion essentials** using the assignment title in the navy strip. The deadline, submission count and actions follow your choice.

![Ms Lam can check hand-ins or prepare a discussion for the chosen assignment](docs/classes.png)

| Task | DSE Practice at b8b5e62 | Try it in Physics Studio |
| --- | --- | --- |
| Decide what to do next | The student home page shows assignments due, completed sets and points per answer. | **To hand in** opens your work, **Sets done** opens results, and **Daily card** opens the reading. Work due today takes priority, followed by assignments you’ve started. |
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

The trial runs locally with sample accounts and an in-memory class. You can switch roles freely. No school sign-in is needed. Keep the same student tab for unfinished work. Press **Ctrl+C** to stop the server. Restarting it gives you a fresh class. Use **About this demo** to find the school’s own sites. Those links open in a new tab.

[How the changes fit together](docs/DESIGN.md) · [Ask an AI agent to review one change](docs/AI-REVIEW.md)
