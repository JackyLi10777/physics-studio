# Physics Studio

I built Physics Studio on my teacher’s [DSE Practice](https://github.com/syssch/physics) project, previously called SYSS Physics Practice. I wanted to try a few ideas as a student. Could I pick up an unfinished assignment on my phone, test a calculation in a simulation and return to the same question?

[**Watch a lesson · 37 s**](docs/lesson.gif) · [**Run it with an AI agent**](docs/TRY-LOCALLY.md) · [**Download ZIP**](https://github.com/JackyLi10777/physics-studio/archive/refs/heads/main.zip) · [老師試用指南](docs/TEACHER.md)

**Try it first.** Choose **Teach a lesson**. You’ll set three questions as Ms Lam, answer them as Alex and see how the class responded. You can change the questions or the deadline before you assign anything.

<details>
<summary>Watch the steps here, from the first question to Alex’s worked solution</summary>

![A time-lapse of the sample lesson. Ms Lam sets three questions, Alex submits, then the class compares answers with a show of hands before Alex reviews a mistake.](docs/lesson.gif)

</details>

I couldn’t access my teacher’s question bank. I used AI to write the 104 sample questions, answer choices and solutions, and to make the six question diagrams. That includes the two-ball example. The class and its records are fictional.

## Try both sides of one class

1. **Set the work.** In **Teach a lesson**, choose **Review assignment → Assign to 4A Physics**. By default, 11 fictional classmates hand in their work. You can turn that off before assigning.
2. **Open as Alex.** Answer the questions and submit. You can see your score. Ms Lam decides when you can see the solutions.
3. **Review as Ms Lam.** Compare the answers, choose **Release answers & solutions now** and confirm. Try **Present Q2 & take a vote** with the default questions. Choose **Take a vote**, enter a show of hands and select **Compare**. You can reveal the answer and the working separately.
4. **View as Alex.** After **End presentation → Return to results**, go back to Alex’s paper to see the worked solutions. If you picked the faster ball, check why both balls land together.

**Try two tabs.** On a larger screen, choose **Open Alex in a new tab** after assigning. Put the tabs side by side. When Alex submits, Ms Lam’s count goes from 11 to 12. When she releases the solutions, **View answers** appears on Alex’s page.

![Question 2 compares 12 submissions with 10 votes. Four students chose A in their homework and eight hands went up for A.](docs/vote.png)

To pick up where you left off, choose **Home → Continue lesson** in the same tab. To try a different assignment, choose **Answer “Light at a boundary”** on the welcome page. Answer one question and go back to **Assignments** (**Work** on a phone). You’ll see **1/3 answered** and a **Resume** button.

![An assignment that is ready to start and one with a saved answer](docs/assignments.png)

## What changed?

Select **Compare** at the top of a screen to see the corresponding view in [DSE Practice at b8b5e62](https://github.com/syssch/physics/tree/b8b5e623a8a712528f33d9542f62152248d2dc81). Try it halfway through a question. Your selected answer follows you into the read-only view. **Back to Studio** or Esc takes you back without submitting. You can also compare the home pages, assignment list, practice, results and assignment editor.

![Learn shows the next assignment, a path through Force and Motion and shortcuts to Alex’s work](docs/learn.png)

On **Classes**, try **Show me how**. Then switch from **Flight & collisions** to **Motion essentials** using the assignment title in the navy strip. The deadline, submission count and actions follow your choice.

![Ms Lam can check hand-ins or prepare a discussion for the chosen assignment](docs/classes.png)

| Task | DSE Practice at b8b5e62 | Try it in Physics Studio |
| --- | --- | --- |
| Decide what to do next | The student home page shows assignments due, completed sets and points per answer. | **To hand in** opens your work, **Sets done** opens results, and **Daily card** opens the reading. Work due today takes priority, followed by assignments you’ve started. |
| Find homework | A table on the home page lists assignments and their status. | Pick a highlighted day in **Next 7 days** to jump to the work due that day. Unsubmitted work moves to **Missing** when the deadline passes. |
| Choose practice | Pick a book, chapter, subtopic or skill, or leave a filter on All. | Pick chapters across units in **Mix topics**. Close a unit to see what you’ve selected. **Apply & return** lets you adjust the rest of the set before starting. |
| Check an answer | Submit the set to see the answers. | In practice, check and lock one answer at a time. For assignments, the teacher decides when solutions appear. |
| Revisit a guess | Redo mistakes and blank answers. | Mark a question **Unsure**, even if you get it right. Under **Review → Marked unsure**, choose **Test myself** to try it again without changing your score. |
| Check what stuck | Redo a question you missed. | In **Review**, choose **Try a different question** under **Kinematics**. After submitting, open **Back to Review** to see your correction alongside your first try at another question on the same idea. |
| Test a prediction | Open a separate simulation. | Open a linked experiment beside the question. Change one value, compare the two paths and check the calculation. There are 11 experiments to explore. |
| Set homework | Pick questions, arrange them and create the assignment. | Select a question to see it on the student’s paper. Save a draft or check the class, deadline and answer settings before assigning. |
| Plan the next lesson | Open the class results and check individual responses. | In **Classes**, choose **Check hand-ins** to see who still owes work, or **Plan discussion** to find common wrong answers. Project selected questions without names or use them to draft a follow-up. |
| Discuss an answer | Review the choices students submitted. | On a projected question, compare homework with a show of hands. The two columns use their own totals. Leaving the slide clears the vote. |

**Checking a paper?** Open **Check diagrams, tables & equations** on the welcome page. Choose **Preview & print** and switch between **Student copy** and **Teacher copy**. [Check the three sample questions](docs/DESIGN.md#check-a-paper) before trying the same layouts with your own material.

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

[How the changes fit together](docs/DESIGN.md) · [Explore or adopt one feature with an AI agent](docs/AI-REVIEW.md)
