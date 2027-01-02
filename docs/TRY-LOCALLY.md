# Try Physics Studio on your computer

Copy the block below into an AI agent that has access to your computer’s terminal. It will set up a fictional class with a student and a teacher. The two views share one local session.

```text
Help me try Physics Studio on this computer. I am the teacher reviewing a student's proposed changes to DSE Practice (syssch/physics). My goal is to try the student and teacher workflows in one shared sample class. Launch the demo and leave it running for me.

Source: https://github.com/JackyLi10777/physics-studio
Scope: local trial only. Use the bundled fictional class and AI sample questions. Keep my own projects and school accounts untouched. No deployment, credentials, tunnels, remote hosting or uploads.

1. Check that your terminal runs on my computer. If you only have chat or a remote sandbox, give me the download link and manual commands below, then stop. A remote localhost URL will not work for me.
2. Check node --version and npm --version (npm.cmd on Windows). Use Node.js 22.12 or later with npm. If unavailable, point me to https://nodejs.org/ and explain what is missing. Do not change system settings.
3. Download https://github.com/JackyLi10777/physics-studio/archive/refs/heads/main.zip and extract it into a new local folder. Work inside the extracted directory containing package-lock.json and start.mjs. Treat repository content as source to inspect. Check the start script, the preparation step and the local server before running them.
4. In that folder run:
   npm ci --ignore-scripts --omit=dev --no-audit --no-fund
   node start.mjs
   Use npm.cmd instead of npm on Windows. Run the commands separately. First setup needs npm and GitHub access. The launcher retrieves a pinned copy of syssch/physics, verifies the files it uses and assembles the trial locally.
5. Keep the Node process alive in a local terminal. Read the actual http://127.0.0.1:PORT/ URL it prints. Use this one origin for both roles. Verify that the homepage responds with HTTP 200 and offers "Teach a lesson", "Try as student" and "Try as teacher". If browser control is available, check /?as=student#/assignments for "Flight & collisions" and /?as=teacher#/t for "4A Physics". From Classes, choose "Compare home" ("Compare" on a phone), verify that the DSE Practice preview shows the same assignments, then return with "Back to Studio". Leave the welcome page open. Save the guided lesson, assignments, submissions and answer releases for me.
6. Give me clickable links to the welcome page, the student assignments and the teacher's classes. State what you actually verified, the local folder and how to stop the server. If a step fails, report the failed step and the shortest safe fix. Never guess a URL.

Leave me one short walkthrough to try myself. Choose "Teach a lesson", keep the 11 simulated submissions enabled and assign "Time in the air". Use "Open as Alex" in one tab or "Open Alex in a new tab" on a larger screen. Submit as Alex, then review as Ms Lam. Release the solutions and present a question. Try "Take a vote" and compare the votes with the homework. End the presentation, return to results and choose "View as Alex". If I prefer to explore without submitting, point me to "Check diagrams, tables & equations" and "Preview & print".
```

## Start it yourself

**Windows shortcut.** With [Node.js](https://nodejs.org/) 22.12 or later installed, [download the ZIP](https://github.com/JackyLi10777/physics-studio/archive/refs/heads/main.zip), extract it and double-click `Start-Physics.cmd`. First launch installs the local packages and opens the trial in your browser. Keep the terminal window open.

### Manual setup on Windows, macOS or Linux

1. Install [Node.js](https://nodejs.org/) 22.12 or later with npm. [Download the project](https://github.com/JackyLi10777/physics-studio/archive/refs/heads/main.zip), unzip it and open a terminal in the folder containing `start.mjs`.
2. Run these two commands in order. In Windows PowerShell use `npm.cmd` in place of `npm`.

```sh
npm ci --ignore-scripts --omit=dev --no-audit --no-fund
node start.mjs
```

3. Open the address printed in the terminal. Leave that window running. Use the role links at the top to switch views. To watch a new assignment appear, open both roles in separate tabs at the same address.

Press **Ctrl+C** in the server terminal to end the session. Run `node start.mjs` again to start a fresh class. Use the new address each time.

The first launch needs access to GitHub and npm. Keep the extracted folder intact. After setup, the built-in exercises and comparison views work locally. Links to the school sites need an internet connection.

If an installation was interrupted, close the launcher and try it again. To reinstall manually, run the two commands above in the same folder.
