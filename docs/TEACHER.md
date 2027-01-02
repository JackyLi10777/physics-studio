# 老師試用指南

我以老師的 [DSE Practice](https://github.com/syssch/physics)（原名 SYSS Physics Practice）為基礎，嘗試改進交功課、溫習和課堂講解的流程。您可以先看[約 37 秒的操作示範](lesson.gif)，再用自己的電腦試教一課。

[複製英文指令給 AI 助手](TRY-LOCALLY.md) · [下載 ZIP](https://github.com/JackyLi10777/physics-studio/archive/refs/heads/main.zip) · [原平台與試用版對照](../README.md#what-changed)

## 開啟試用班別

電腦需已安裝 [Node.js](https://nodejs.org/) 22.12 或以上版本及 npm。Windows 用戶解壓後可直接雙擊 **Start-Physics.cmd**。首次啟動會從 npm 和 GitHub 下載所需檔案，然後在瀏覽器開啟首頁。其他系統可按[手動啟動步驟](TRY-LOCALLY.md#manual-setup-on-windows-macos-or-linux)操作。

保留啟動視窗，按 **Teach a lesson** 跟着導覽試教。也可選 **Try as student** 或 **Try as teacher** 自由試用，隨時在頁頂切換身分。兩者共用模擬班別 4A Physics，毋須登入學校帳戶。

我未能讀取老師的題庫，因此使用 AI 製作了 104 條示例題目、選項、答案、解題步驟和 6 幅題圖，包括兩球落地的例子。班內 12 名學生和交卷紀錄均屬虛構。

## 試教一課，看看同學有沒有改變想法

1. **派功課**　按 **Teach a lesson**，打開預先選好三題的 **Time in the air**。按 **Review assignment → Assign to 4A Physics**。預設會模擬另外 11 名同學交卷，派發前可取消勾選。
2. **試答**　按 **Open as Alex**，完成三題並確認交卷。此時 Alex 看到分數，仍須等老師公布解答。
3. **講解**　按 **Review as Ms Lam**，查看每題的答對人數。按 **Release answers & solutions now** 並確認。選第 2 題，按 **Present Q2 & take a vote**。開始投影後，畫面只顯示題目和選項。
4. **再問一次**　請同學舉手表決。按 **Take a vote**，例如在 A 填 8、C 填 2，再按 **Compare**。先讓同學解釋想法，然後按 **Show answer** 和 **Show solution**。

**想同時看師生兩邊的畫面？** 在電腦或較闊的平板派發功課後，按 **Open Alex in a new tab**。把兩個分頁並排，便可看到 Alex 交卷後，老師那邊的交卷人數由 11 變成 12。老師公布解答後，Alex 可直接按 **View answers**。

![第 2 題的功課及舉手表決結果並排顯示](vote.png)

圖中交卷的 12 人有 4 人選 A，舉手的 10 人則有 8 人選 A。兩欄各按實際人數計算。您只需輸入每個選項的人數，離開該題便會清除票數。這次表決不會更改成績。

按 **End presentation**，停止分享畫面後才按 **Return to results**，再按 **View as Alex** 查看同一份功課的解題步驟。中途離開導覽，可在同一分頁按 **Home → Continue lesson** 接着試用。

## 比較兩個版本

在 **Learn** 或 **Classes** 按頁頂的 **Compare home**（手機顯示 **Compare**），便可查看 [DSE Practice（b8b5e62）](https://github.com/syssch/physics/tree/b8b5e623a8a712528f33d9542f62152248d2dc81) 如何顯示同一班的資料。其他可對照的畫面包括功課清單、選題、作答、成績及編排功課。試試答一題後按 **Compare questions**，查看同一題及剛才選的答案。按 **Back to Studio** 或 Esc 返回原頁，毋須交卷。

編排功課時，對照畫面會顯示原版的空白表格。手機上可按 **Fit width** 看整張表格，按 **Actual size** 放大查看。回到試用版，剛才編排的題目仍會保留。

如裝置設在其他時區，原版對照頁會標示 **Device time**。同一個交功課限期，原版按裝置時間顯示，Physics Studio 則按香港時間顯示。

- **學生**　**To hand in** 可查看待交功課，**Sets done** 可翻查成績，**Daily card** 可直接閱讀當天的解說。首頁會先顯示今天到期的功課，其次是已開始作答的功課。
- **老師**　按 **Show me how** 可跟着畫面逐步試用。按深藍色橫欄內的功課名稱，從 **Flight & collisions** 轉到 **Motion essentials**，看看限期、交卷人數和可用操作如何轉換。

![老師在班別首頁選擇要跟進的功課](classes.png)

若想以 Ms Lam 的身分親自試題，可按頭像，選 **Practise as teacher**。完成後再按頭像，選 **Back to classes**。

## 試交一份功課

想直接試做，可在啟動畫面按 **Answer “Light at a boundary”**。以下步驟則由學生的功課清單開始。

1. **學生 Alex**　開啟 **Assignments**，手機版在底部選 **Work**。在 **To do** 選 **Light at a boundary**。答一題後按左上角的 × 返回，清單會顯示 **1/3 answered**。按 **Resume** 接着作答。
2. **交卷**　逐題作答時，按 **Review answers** 核對有沒有漏答。使用 **Full paper** 時，按 **Submit answers** 開啟核對畫面。確認交卷後，這份功課會移到 **Done**，解答仍待老師公布。
3. **切換至老師 Ms Lam**　在交卷結果頁頂按 **Teacher**，便會開啟同一份功課的成績頁。此時全班有一人交卷。選 **Release answers & solutions now** 並確認。
4. **返回學生畫面**　按頁頂的 **Student**，便可查看 Alex 的答案和三題的解題步驟。

若答了一題便離開，回到同一分頁的 **Learn**，可按 **Resume assignment** 繼續。在 **Work** 按有圓點的日期，便會跳到當天要交的功課。下圖是同一份功課在清單和首頁的顯示方式。

<p>
  <img src="work-phone.png" alt="功課清單顯示已答一題" width="280">
  <img src="resume.png" alt="學生首頁直接顯示未完成的功課和繼續作答按鈕" width="280">
</p>

## 答對了，還要溫習嗎？

若 Alex 答對了，但沒有把握，可在該題按 **Unsure**，再到 **Review → Marked unsure** 按 **Test myself**，先遮起答案重做一次。自測不會改動原來的分數。

想把幾個課題放在同一份練習，可在 **Learn → Mix topics** 跨單元選題。收起單元後，仍可核對已選章節。按 **Apply & return** 返回設定頁，再選題數。

**Learn** 會適時提醒 Alex 重做三天前改正的題目。若暫時沒有到期的題目，便會優先建議重溫錯題最多的課題。

想知道 Alex 換一條題目是否仍會答對，可在剛開啟的試用班別選 **Revisit mistakes**，在 **Kinematics** 下按 **Try a different question**。交卷後按 **Back to Review**，可並排查看改正原題的日期和首次作答另一題的結果。按日期可重看作答紀錄。

<img src="review-phone.png" alt="手機版溫習頁把改正原題與試答另一題的紀錄並排顯示" width="280">

## 再試一次派功課

切換至老師身分，開啟 **Classes**。在 **4A Physics** 旁按 **New assignment**，填寫名稱，按 **Add question** 選兩題，再按 **Done**。同一課題的題目可按題幹辨認。點選題目，**Student preview** 便會顯示學生看到的內容。

按 **Review assignment** 核對班別、限期及公布答案的時間，最後按 **Assign to 4A Physics**。學生的 **To do** 清單會出現新功課。若只想稍後繼續編輯，可按 **Save draft**，保留原來的分頁。

![老師編排題目及查看學生預覽](builder.png)

## 核對題圖、表格和算式

在啟動畫面選 **Check diagrams, tables & equations**，再按 **Preview & print**。先看 **Student copy** 的三題，再轉到 **Teacher copy**。

- 第 1 題的兩個小球分別標示 4 m/s 和 8 m/s，兩幅圖的高度相同。
- 第 2 題的表格中，P 的溫度升幅為 12 K，Q 為 8 K。
- 第 3 題的質量差為 2.0 × 10⁻²⁹ kg，留意負號和指數。

按 **Print / Save as PDF** 查看列印效果。教師版另附答案 **B、A、D** 和解題步驟。切回學生版，確認解答已隱藏。若打算採用其中一項改動，可在校方准許的環境用原有教材再作核對。

## 用全班的答案備課

剛開始試用時，**Flight & collisions** 有 11 人已交卷。在 **Classes** 按 **Check hand-ins** 可找出尚未交卷的學生。按 **Plan discussion** 可查看最多人答錯的題目和常見錯誤選項。勾選要講解的題目，按 **Present selected** 試看投影畫面，或按 **Draft follow-up** 用所選題目草擬下一份練習。

下圖以 **Motion essentials** 為例。投影時，若在同一瀏覽器的另一個分頁收回解答，投影會切回題目。重新公布後，您可自行決定何時再展示答案。

![逐題比較答錯、漏答和最常選錯的答案](discussion.png)

用 **Present selected** 講解完第 2 題後，停止分享畫面，再返回 **Class discussion**。按 **View Q2 results** 可直接重看這題的作答分佈，按 **Draft for Q2** 可就這題的課題草擬跟進練習。

## 在手機上重做實驗

在學生的 **Work → Done** 選 **Motion essentials**，於第 1 題按 **Explore · Horizontal launch**。把高度由 2.5 m 改為 10 m，比較兩次的飛行時間，按 **Show calculation** 查看計算過程。按 **View Q1** 重讀題目時，動畫會暫停。返回實驗時仍會保留讀數。

<p>
  <img src="launch.png" alt="比較兩個發射高度下的飛行時間和水平距離" width="280">
</p>

試用完畢，在啟動視窗按 **Ctrl+C**。再次啟動時，模擬班別會回復原來的狀態。想採用個別改動，可按[功能對照表](AI-REVIEW.md)選一項，再把相應的英文指令交給 AI 助手。
