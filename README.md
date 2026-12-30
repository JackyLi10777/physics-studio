# Physics Studio

A small interactive study of how students move between a physics worksheet, an experiment and their own mistakes.

[Download the demo](https://github.com/JackyLi10777/physics-studio/archive/refs/heads/main.zip) · [教師試用指南](docs/TEACHER.md) · [AI review prompt](docs/AI-REVIEW.md) · [Design notes](docs/DESIGN.md)

Extract the ZIP and open **index.html** in a browser. No install, login or server. Start in **Lab** if you have no worksheet handy.

![Learn view with a topic path and a separate answer sheet](docs/learn.png)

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

The demo contains no school question bank. A selected image is displayed from a local browser object URL. Nothing is uploaded by the app. Refreshing clears the working sheet, keys and lab settings.

## Project

An independent portfolio project by [JackyLi10777](https://github.com/JackyLi10777), developed with AI assistance. The starting point for the design study was [syssch/physics](https://github.com/syssch/physics). This repository contains the standalone interface demonstration, with its own navigation, worksheet state and simulation. It has no connection to a school backend.

The robot illustrations were created for this project. The bundled Nunito fonts are distributed under the [SIL Open Font License](assets/Nunito-OFL.txt).
