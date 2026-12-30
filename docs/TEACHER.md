# 老師試用指南

我以老師的 [SYSS Physics Practice](https://github.com/syssch/physics) 為基礎，嘗試改進交功課、溫習和課堂講解的流程。您可以在自己的電腦同時扮演學生和老師，看看同一份功課在兩邊如何顯示。

[複製英文指令給 AI 助手](TRY-LOCALLY.md) · [下載 ZIP](https://github.com/JackyLi10777/physics-studio/archive/refs/heads/main.zip) · [原平台與試用版對照](../README.md#what-changed)

## 開啟試用班別

電腦需已安裝 [Node.js](https://nodejs.org/) 22.12 或以上版本及 npm。Windows 用戶解壓後可直接雙擊 **Start-Physics.cmd**。首次啟動會從 npm 和 GitHub 下載所需檔案，然後在瀏覽器開啟首頁。其他系統可按[手動啟動步驟](TRY-LOCALLY.md#manual-setup-on-windows-macos-or-linux)操作。

保留啟動視窗，先選 **Try as student**。試用時可在頁頂切換學生和老師身分。兩者共用模擬班別 4A Physics，毋須登入學校帳戶。

我未能讀取老師的題庫，因此使用 AI 製作了 104 條示例題目、選項、答案、解題步驟和 6 幅題圖，包括兩球落地的例子。班內 12 名學生和交卷紀錄均屬虛構。

想直接試做，可在首頁按 **Answer “Light at a boundary”**。若想用 Ms Lam 的身分親自試題，請在老師頁面按頭像，選 **Practise as teacher**，完成後按 **Back to classes**。

## 先試一次交功課

1. **學生 Alex**　開啟 **Assignments**，手機版在底部選 **Work**。在 **To do** 選 **Light at a boundary**。答一題後按左上角的 × 返回，清單會顯示 **1/3 answered**。按 **Resume** 接着作答。
2. **交卷**　逐題作答時，按 **Review answers** 核對有沒有漏答。使用 **Full paper** 時，按 **Submit answers** 開啟核對畫面。確認交卷後，這份功課會移到 **Done**，解答仍待老師公布。
3. **切換至老師 Ms Lam**　在交卷結果頁頂按 **Teacher**，便會開啟同一份功課的成績頁。此時全班有一人交卷。選 **Release answers & solutions now** 並確認。
4. **返回學生畫面**　按頁頂的 **Student**，便可查看 Alex 的答案和三題的解題步驟。

## 答對了，還要溫習嗎？

若 Alex 答對了，但沒有把握，可在該題按 **Unsure**，再到 **Review → Marked unsure** 按 **Test myself**，先遮起答案重做一次。自測不會改動原來的分數。

**Learn** 會適時提醒 Alex 重做三天前改正的題目。若暫時沒有到期的題目，便會優先建議重溫錯題最多的課題。

## 再試一次派功課

切換至老師身分，開啟 **Classes**。在 **4A Physics** 旁按 **New assignment**，填寫名稱，按 **Add question** 選兩題，再按 **Done**。調整題目次序時，可在 **Student preview** 查看學生會看到的內容。

按 **Review assignment** 核對班別、限期及公布答案的時間，最後按 **Assign to 4A Physics**。學生的 **To do** 清單會出現新功課。若只想稍後繼續編輯，可按 **Save draft**，保留原來的分頁。

![老師編排題目及查看學生預覽](builder.png)

## 用全班的答案備課

剛開始試用時，**Flight & collisions** 有 11 人已交卷。在 **Classes** 按 **Check hand-ins** 可找出尚未交卷的學生。按 **Plan discussion** 可查看最多人答錯的題目和常見錯誤選項。勾選要講解的題目，按 **Present selected** 試看投影畫面，或按 **Draft follow-up** 用所選題目草擬下一份練習。

下圖以 **Motion essentials** 為例。投影時，若在同一瀏覽器的另一個分頁收回解答，投影會切回題目。重新公布後，您可自行決定何時再展示答案。

![逐題比較答錯、漏答和最常選錯的答案](discussion.png)

## 手機上試兩個操作

左圖是學生的 **Work** 清單。按有圓點的日期，便會跳到當天要交的功課。

右圖是從題目開啟的實驗。在 **Done** 選 **Motion essentials**，於第 1 題按 **Explore · Horizontal launch**。把高度由 2.5 m 改為 10 m，比較兩次的飛行時間，按 **Show calculation** 查看計算過程。按 **View Q1** 重讀題目時，動畫會暫停。返回實驗時仍會保留讀數。

<p>
  <img src="work-phone.png" alt="深色模式下的功課清單" width="280">
  <img src="launch.png" alt="比較兩個發射高度下的飛行時間和水平距離" width="280">
</p>

試用完畢，在啟動視窗按 **Ctrl+C**。再次啟動時，模擬班別會回復原來的狀態。若想研究其中一項改動，可把[英文審閱指令](AI-REVIEW.md)交給 AI 助手。
