# 老師試用指南

我以老師的 [SYSS Physics Practice](https://github.com/syssch/physics) 為基礎，嘗試改進交功課、溫習和課堂講解的流程。您可以在自己的電腦同時扮演學生和老師，看看同一份功課在兩邊如何顯示。

[複製英文指令給 AI 助手](TRY-LOCALLY.md) · [下載 ZIP](https://github.com/JackyLi10777/physics-studio/archive/refs/heads/main.zip) · [原平台與試用版對照](../README.md#what-changed)

## 開啟試用班別

電腦需已安裝 [Node.js](https://nodejs.org/) 22.12 或以上版本及 npm。Windows 用戶解壓後可直接雙擊 **Start-Physics.cmd**。首次啟動會從 npm 和 GitHub 下載所需檔案，然後在瀏覽器開啟首頁。其他系統可按[手動啟動步驟](TRY-LOCALLY.md#manual-setup-on-windows-macos-or-linux)操作。

保留啟動視窗，用同一個網址開兩個分頁，分別選 **Try as student** 和 **Try as teacher**。兩邊共用模擬班別 4A Physics，毋須登入學校帳戶。

我未能讀取老師的題庫，因此使用 AI 製作了 104 條示例題目、選項、答案、解題步驟和 6 幅題圖，包括兩球落地的例子。班內 12 名學生和交卷紀錄均屬虛構。

## 先試一次交功課

1. **學生 Alex**　開啟 **Assignments**，手機版在底部選 **Work**。在 **To do** 選 **Light at a boundary**。答一題後按左上角的 × 返回，清單會顯示 **1/3 answered**。按 **Resume** 接着作答。
2. **交卷**　逐題作答時，按 **Review answers** 核對有沒有漏答。使用 **Full paper** 時，按 **Submit answers** 開啟核對畫面。確認交卷後，這份功課會移到 **Done**，解答仍待老師公布。
3. **老師 Ms Lam**　在 **Classes** 找到同一份功課。按提交人數可查看學生名單，按功課名稱可查看每題的作答情況。選 **Release answers & solutions now** 並確認。
4. **返回 Alex 的分頁**　在交卷結果按 **Check for answers**，或在 **Done** 重新開啟這份功課，便可查看三題的解答。

## 再試一次派功課

在 **4A Physics** 旁按 **New assignment**，填寫名稱，按 **Add question** 選兩題，再按 **Done**。調整題目次序時，可在 **Student preview** 查看學生會看到的內容。

按 **Review assignment** 核對班別、限期及公布答案的時間，最後按 **Assign to 4A Physics**。學生的 **To do** 清單會出現新功課。若只想稍後繼續編輯，可按 **Save draft**，保留原來的分頁。

![老師編排題目及查看學生預覽](builder.png)

## 用全班的答案備課

開啟 **Flight & collisions**。試用開始時，12 人中有 11 人已交卷。選 **Class discussion**，查看最多人答錯的題目和常見錯誤選項。勾選要講解的題目，按 **Present selected** 試看投影畫面，或按 **Draft follow-up** 用所選題目草擬下一份練習。

![逐題比較答錯、漏答和最常選錯的答案](discussion.png)

## 手機上試兩個操作

左圖是功課清單，可按限期找出下一份要交的功課。右圖是首頁 **Compare two launches**。改變 B 球的水平速度，按 **Show calculation**，看看為何兩球同時落地。

<p>
  <img src="work-phone.png" alt="深色模式下的功課清單" width="280">
  <img src="launch.png" alt="改變兩球水平速度及查看計算過程" width="280">
</p>

試用完畢，在啟動視窗按 **Ctrl+C**。再次啟動時，模擬班別會回復原來的狀態。若想研究其中一項改動，可把[英文審閱指令](AI-REVIEW.md)交給 AI 助手。
