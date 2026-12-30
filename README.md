# Physics Studio

You guessed A and got it right. Could you explain why?

Physics Studio lets you mark an answer **Unsure** while you work. When you review the paper, you can find that question again, even if you scored full marks.

[Download the demo](https://github.com/JackyLi10777/physics-studio/archive/refs/heads/main.zip) · [What changed](#what-changed) · [繁體中文試用指南](docs/TEACHER.md)

Unzip the download and open **index.html** in your browser. It works offline. You can try both roles without an account.

## Whose questions are these?

**I couldn’t access my teacher’s question bank.** The [public project](https://github.com/syssch/physics/blob/aa012f438503a727bb1d7fb0abced9aaf69422e0/tools/make_test_fixtures.py#L1-L7) includes sample data for testing. It keeps the topic names but replaces the actual questions, options, answers and explanations.

For an earlier local trial, AI wrote sample questions, options and solutions and drew diagrams for them. The question about two balls landing was one of those examples. That’s why the wording and pictures differed from the ones on the school website.

**This download starts with a blank answer sheet.** Bring your own worksheet or try the steps below. The two-ball experiment in **Lab** is a separate simulation. Try changing the speed of ball B and see which ball lands first.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/learn-dark.png">
  <img alt="Learn with a topic path, a three-row answer sheet and a shortcut to the flight lab" src="docs/learn.png">
</picture>

## Try it without a worksheet

These letters are just for trying the controls.

1. Open **Learn → Mix topics**. Keep the three selected topics, tick **Circuits** and press **Apply**.
2. Open **Teacher**. Under **Key**, set the correct answers to **A, B, C, D** in order. Press **Try as student**.
3. Choose **A** for Q1 and tap **Unsure**. Leave Q2 blank. Choose **C** for Q3 and **A** for Q4.
4. Tap **Check sheet**. You can jump back to Q2 or check your guess on Q1. For this example, press **Submit**.
5. Go to **Teacher → Release answers**. In **Review**, tick **Needs another look**.

<p>
  <img width="31%" alt="Q1 has answer A and a question mark because the student is unsure" src="docs/unsure.png">
  <img width="31%" alt="Check sheet links to blank Q2 and uncertain Q1 separately" src="docs/check.png">
  <img width="31%" alt="After release, the filtered review shows Q1 correct but unsure, Q2 blank and Q4 incorrect" src="docs/review.png">
</p>

You scored **2 out of 4**. Why are **three** questions still on screen? Q2 was blank and Q4 was wrong. Q1 was right, but you wanted to come back to it.

## What changed

I compared the controls in [the original project](https://github.com/syssch/physics/tree/aa012f438503a727bb1d7fb0abced9aaf69422e0) with this demo. To compare the content fairly, [try the same worksheet in both](docs/TEACHER.md#用同一題比較).

| Task | Original project | Physics Studio |
| --- | --- | --- |
| Choose topics | Filter by book, chapter or subtopic. | Pick topics from different units for one sheet. |
| Find a question | Scroll through the paper. | Tap its number to jump straight to it. |
| Try an experiment | Open the simulations site in another tab. | Try **Lab**, then tap **Back to Q…**. Your choice stays put. |
| Check for blanks | See how many questions you skipped. | See which ones you skipped and tap any number to answer it. |
| Revise | Read through the marked paper. | Pick out mistakes, blanks and lucky guesses together. |
| Move Q4 to the top | Press the up arrow three times. | Choose **Q1**. The picture, solution and answer move together. |

<p>
  <img width="30%" alt="Selecting topics across units" src="docs/topics.png">
  <img width="30%" alt="Reordering a worksheet in Teacher" src="docs/worksheet.png">
  <img width="30%" alt="Two trajectories at half the flight time" src="docs/flight.png">
</p>

## For teachers

Use **Add image** for the original question and **Add solution** for the working. The [light](docs/learn.png) and [dark](docs/learn-dark.png) themes change the icons and mascot. Your images keep their original colours.

Anyone using this demo can open **Teacher** and see the answers. Use material you’re allowed to share. Images stay in the browser tab. Refreshing clears the sheet, answers and lab settings.

[How the two projects work](docs/DESIGN.md#where-to-compare) · [Prompt for an AI code review](docs/AI-REVIEW.md)

An independent project by [JackyLi10777](https://github.com/JackyLi10777), built with AI assistance. The robot artwork was made for Physics Studio. Nunito is bundled under the [SIL Open Font License](assets/Nunito-OFL.txt).
