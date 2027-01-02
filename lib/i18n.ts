import type { KeptButton, KeptState } from './kept-work'

// Every string the app shows, in both languages. Add a key to both; TypeScript reports one that is missing.

export type Locale = 'zh-HK' | 'en'

const zhHK = {
  loading: '正在準備課堂材料…', loadFailed: '未能載入課堂材料，請檢查連線。', retry: '重新載入', needsJs: '請啟用 JavaScript 再試。',
  back: '返回 {brand}',
  credit: 'AI 額度 剩 {percent}%',
  source: '在 GitHub 查看原始碼',
  newTab: '（在新分頁開啟）',
  promptLabel: '想問 AI 甚麼？',
  send: '傳送',
  stop: '停止',
  answer: '回應',
  aiCheck: 'AI 可能會出錯，使用前請先核對。',
  noCredit: '你現在沒有可用的 AI 額度',
  creditPage: '查看你的額度和原因',
  copyApp: '你可以在 GitHub 複製這個 App，用自己的 AI 服務（網址、金鑰和模型）執行。',
  aiPaused: 'AI 暫時停用',
  aiPausedWhy: '本網站這個月的 AI 預算已經用完，下個月會恢復。',
  aiOff: '這裏尚未開通 AI。',
  answerUnusable: 'AI 的回應不完整或不合用，請再試一次。',
  rateLimited: '太頻密，請稍後再試',
  usageUnavailable: '用量服務暫時未能使用，請稍後再試。',
  accountInactive: '這個帳戶已停用。',
  reload: '登入已過期，請重新載入頁面。',
  checkInput: '請檢查你輸入的內容：可能沒有填寫，或者太長。',
  error: '出現問題，請再試一次。',
  filesLabel: '附加檔案（可以不加）',
  filesKinds: '圖片、PDF、Word、PowerPoint 和 Excel（新舊版本）、RTF、OpenDocument、Pages、Keynote、Numbers、影片、文字檔，或整個資料夾。大小和數目不限。影片只看畫面，不聽聲音。',
  filesPrivacy: '檔案內容會傳送到 AI 服務。請先遮蓋學生的姓名和其他個人資料。',
  chooseFiles: '選擇檔案',
  chooseFolder: '選擇資料夾',
  dropFiles: '也可以把檔案或資料夾拖到這裏。',
  filesChosen: '已選 {count} 個檔案。AI 只知道編號，不知道檔案名稱，除非你在問題中寫出名稱。',
  removeFile: '移除 {name}',
  removeAllFiles: '全部移除',
  readingFiles: '正在讀第 {file} 個檔案，共 {files} 個。',
  notesOnFiles: '檔案較多，AI 會分開閱讀，已讀完 {notes} 部分。',
  filesUnreadable: '所選的檔案全部未能讀取，所以沒有問 AI。原因寫在每個檔案旁邊。',
  whyEmpty: '在這個檔案裏找不到可以讀取的文字或圖片。',
  whyUnsupported: '不支援這種檔案。如果是文件，請先存成 PDF；如果是壓縮檔，請先解壓，再加入裏面的檔案。',
  whyOldOffice: '這個檔案用了 1997 年之前的 Office 格式。請先用 Word、Excel 或 PowerPoint 開啟，再另存為新的格式或 PDF。',
  whyPassword: '這個檔案有密碼。請先移除密碼。',
  whyDamaged: '檔案損壞，或未能讀完。',
  whyPicture: '這個瀏覽器打不開這種圖片。請先存成 JPEG 或 PNG。',
  whyVideo: '這個瀏覽器播放不到這段影片。請先轉成 MP4（H.264）。',
  openFrom: '請由 {brand} 進入',
  openLink: '前往 {brand} 打開這個 App',
  notConfigured: '這個 App 尚未完成設定',
  whyNoText: '在這個檔案裏找不到文字，而這種檔案裏的圖片不會讀。如果有圖片，請先存成 PDF。',
  whyOldIwork: '這個檔案用了 2013 年之前的 Pages、Keynote 或 Numbers 格式。請先用較新的版本開啟並儲存，或者存成 PDF。',
  whySound: '這是錄音或音樂。這裏的 AI 只會讀和看，不會聽。',
  whyGoogle: '這只是 Google 文件的連結，裏面沒有內容。請先在 Google 下載為 Word、Excel、PowerPoint 或 PDF。',
  whyGoogleLink: '這只是 Google 服務的連結，裏面沒有內容。請先在 Google 開啟，再把需要的內容存成 PDF 或截圖。',
  whyTooLong: '這個檔案的文字太多，未能讀完。請先分成幾個較小的檔案。',
}

export type Key = keyof typeof zhHK

const en: Record<Key, string> = {
  loading: 'Preparing the activity…', loadFailed: 'Check the connection and try again.', retry: 'Reload', needsJs: 'Enable JavaScript and try again.',
  back: 'Back to {brand}',
  credit: 'AI credit {percent}% left',
  source: 'View the source on GitHub',
  newTab: ' (opens in a new tab)',
  promptLabel: 'What would you like to ask the AI?',
  send: 'Send',
  stop: 'Stop',
  answer: 'Answer',
  aiCheck: 'AI can be wrong. Check the answer before you use it.',
  noCredit: 'You have no AI credit to use at the moment',
  creditPage: 'See your credit, and why',
  copyApp: 'You can copy this app from GitHub and run it with your own AI service (its address, key and model).',
  aiPaused: 'AI is paused for now',
  aiPausedWhy: 'This site\'s AI budget for this month is used up; it comes back next month.',
  aiOff: 'AI is not switched on here yet.',
  answerUnusable: 'The AI\'s answer was incomplete or could not be used. Please try again.',
  rateLimited: 'Too many requests. Please try again shortly.',
  usageUnavailable: 'The usage service is not available at the moment. Please try again shortly.',
  accountInactive: 'This account is not active.',
  reload: 'Your session has expired. Please reload the page.',
  checkInput: 'Please check what you entered: something is missing or too long.',
  error: 'Something went wrong. Please try again.',
  filesLabel: 'Add files (optional)',
  filesKinds: 'Pictures, PDF, Word, PowerPoint and Excel (old and new), RTF, OpenDocument, Pages, Keynote, Numbers, videos, text files, or a whole folder. Any size and any number. A video is watched, not listened to.',
  filesPrivacy: 'What is in the files is sent to the AI service. Cover the names and other personal details of pupils first.',
  chooseFiles: 'Choose files',
  chooseFolder: 'Choose a folder',
  dropFiles: 'You can also drop files or a folder here.',
  filesChosen: 'Files chosen: {count}. The AI knows them by their numbers, and by name only if you write the name in your question.',
  removeFile: 'Remove {name}',
  removeAllFiles: 'Remove all',
  readingFiles: 'Reading file {file} of {files}.',
  notesOnFiles: 'There is a lot to read, so the AI reads it in parts. Parts read so far: {notes}.',
  filesUnreadable: 'None of the files could be read, so the AI was not asked. The reason is beside each file.',
  whyEmpty: 'No text or picture that can be read was found in this file.',
  whyUnsupported: 'This kind of file cannot be read. If it is a document, save it as a PDF first. If it is a zip or another archive, unpack it first and add the files in it.',
  whyOldOffice: 'This file is in a format of Office from before 1997. Open it in Word, Excel or PowerPoint first, and save it in the new format or as a PDF.',
  whyPassword: 'This file has a password. Remove the password first.',
  whyDamaged: 'The file is damaged, or could not be read to its end.',
  whyPicture: 'This browser cannot open this kind of picture. Save it as JPEG or PNG first.',
  whyVideo: 'This browser cannot play this video. Convert it to MP4 (H.264) first.',
  openFrom: 'Please open this app from {brand}',
  openLink: 'Open this app from {brand}',
  notConfigured: 'This app is not set up yet',
  whyNoText: 'No text was found in this file, and pictures in this kind of file are not read. If it has some, save it as a PDF first.',
  whyOldIwork: 'This file is in a format of Pages, Keynote or Numbers from before 2013. Open and save it in a newer version first, or save it as a PDF.',
  whySound: 'This is a sound recording or music. The AI here reads and looks, but does not listen.',
  whyGoogle: 'This is only a link to a Google file, with nothing in it. Download it from Google as Word, Excel, PowerPoint or PDF first.',
  whyGoogleLink: 'This is only a link to something at Google, with nothing in it. Open it there first, and save what you need as a PDF or a screenshot.',
  whyTooLong: 'There is more text in this file than can be read. Split it into smaller files first.',
}

const messages: Record<Locale, Record<Key, string>> = { 'zh-HK': zhHK, en }

/**
 * The first language in an Accept-Language header (browsers list them by preference) that the app knows, else Chinese.
 * Cantonese, which has a tag of its own (`yue`), is Chinese here.
 */
export function localeFrom(acceptLanguage: string | null): Locale {
  const known = (acceptLanguage ?? '').split(',').map((s) => /^\s*(zh|yue|en)\s*(?:[-;]|$)/i.exec(s)?.[1].toLowerCase())
  return known.find(Boolean) === 'en' ? 'en' : 'zh-HK'
}

/** The text for `key` in `locale`, with `{name}` placeholders filled from `values`. */
export function t(locale: Locale, key: Key, values: Record<string, string> = {}): string {
  return messages[locale][key].replace(/\{(\w+)\}/g, (m, name: string) => values[name] ?? m)
}

/**
 * What an app that keeps work (lib/kept-work.ts) says of it: each state, each button with what it asks first, and the two of the choice
 * in `two`. The button is the one that `button()` gives.
 */
export const keptWords: Record<KeptState | KeptButton | `${KeptButton}Ask` | 'elsewhereAsk' | 'chooseHere' | 'chooseAccount', Record<Locale, string>> = {
  off: { 'zh-HK': '作品只留在本頁。離開前請儲存作品檔。', en: 'Work stays on this page. Save a file before leaving.' },
  unseen: {
    'zh-HK': '你的 365 帳戶內有這個 App 的作品，但暫時未能載入，本頁會再嘗試。如已在本頁開始寫，請先儲存作品檔。',
    en: 'Your 365 account has work from this app, but it could not be loaded yet. This page will try again. If you have already started writing here, save a file first.',
  },
  left: {
    'zh-HK': '你的 365 帳戶內仍有這個 App 的作品。本頁之後的更改不再保留，離開前請儲存作品檔。',
    en: 'Your 365 account still has work from this app. Changes on this page are no longer kept. Save a file before leaving.',
  },
  saving: { 'zh-HK': '正在保留…', en: 'Keeping…' },
  kept: { 'zh-HK': '已保留在這部裝置。請不時儲存作品檔作備份。', en: 'Kept on this device. Save a file now and then as a backup.' },
  both: { 'zh-HK': '已保留在這部裝置和你的 365 帳戶。請不時儲存作品檔作備份。', en: 'Kept on this device and in your 365 account. Save a file now and then as a backup.' },
  account: { 'zh-HK': '已保留在你的 365 帳戶，這部裝置沒有副本。', en: 'Kept in your 365 account, with no copy on this device.' },
  two: {
    'zh-HK': '這裏的作品與 365 帳戶內的不同。請選擇繼續使用哪一份；另一份會被取代，請先儲存作品檔。',
    en: 'The work here and the work in your 365 account differ. Choose which one to go on with. It replaces the other, so save a file first.',
  },
  failed: { 'zh-HK': '未能保留。離開前請儲存作品檔。', en: 'Your work could not be kept. Save a file before leaving.' },
  elsewhere: {
    'zh-HK': '保留的作品已在另一個分頁改動，本頁不再自動保留。請儲存作品檔，或重新載入。',
    en: 'The kept work was changed in another tab, so this page keeps no more. Save a file, or reload.',
  },
  elsewhereAsk: {
    'zh-HK': '這個瀏覽器保留的可能是另一分頁較新的作品。要刪除那份作品嗎？請先儲存本頁的作品檔。',
    en: 'This browser may have newer work from another tab. Delete that copy? Save a file of this page first.',
  },
  unreadable: {
    'zh-HK': '未能讀取之前保留的作品。如要重新保留，請先刪除它。',
    en: 'The work that was kept cannot be read. To start again, delete it first.',
  },
  keep: { 'zh-HK': '在這部裝置保留', en: 'Keep on this device' },
  keepAsk: {
    'zh-HK': '請只在自己的裝置上保留。下次在這個瀏覽器開啟時，作品會自動出現。使用同一帳戶的人會看到它，這個網站的其他 App 亦可讀取，所以不要寫下私人資料。瀏覽器可能會清除作品，請另存作品檔作備份。',
    en: 'Only on your own device. Your work will be here the next time you open this page in this browser. Anyone who uses the same account will see it, and other apps on this website can read it, so write nothing private. The browser may clear it: save a file as a backup.',
  },
  keepBoth: { 'zh-HK': '在這部裝置及 365 帳戶保留', en: 'Keep here and in my 365 account' },
  keepBothAsk: {
    'zh-HK': '作品會保留在這部裝置，並存入你的 365 帳戶，讓你在其他裝置繼續。請只在自己的裝置上這樣做。使用同一帳戶的人會看到並可更改它，這個網站的其他 App 亦可讀取，營運 365 的人員技術上亦能讀取，所以不要寫下私人資料。作品會一直保留，直至你在這裏或 365 的「設定」刪除。請另存作品檔作備份。',
    en: 'Your work is kept on this device and in your 365 account, so that you can go on with it on another one. Only on your own device. Anyone who uses the same account can see and change it, other apps on this website can read it, and so can the people who run 365, so write nothing private. It stays until you delete it here or in the settings of 365. Save a file as a backup.',
  },
  forget: { 'zh-HK': '不再保留', en: 'Stop keeping' },
  forgetAsk: {
    'zh-HK': '要刪除這部裝置上保留的作品嗎？本頁的作品不受影響，離開前請儲存作品檔。',
    en: 'Delete the work kept on this device? What is on this page stays. Save a file before leaving.',
  },
  forgetHere: { 'zh-HK': '從這部裝置移除', en: 'Remove from this device' },
  forgetHereAsk: {
    'zh-HK': '要移除這部裝置上的副本嗎？365 帳戶內的作品會保留。',
    en: 'Remove the copy on this device? The work in your 365 account stays.',
  },
  forgetAccount: { 'zh-HK': '從 365 帳戶刪除', en: 'Delete from my 365 account' },
  forgetAccountAsk: {
    'zh-HK': '要刪除 365 帳戶內的作品嗎？本頁的作品不受影響，離開前請儲存作品檔。',
    en: 'Delete the work in your 365 account? What is on this page stays. Save a file before leaving.',
  },
  chooseHere: { 'zh-HK': '用這裏的作品', en: 'Use the work here' },
  chooseAccount: { 'zh-HK': '用 365 帳戶的作品', en: 'Use the one in my account' },
}

// The two languages of the shared desk and the authored task prompts.
export const dd365Texts = {
  'zh-HK': {
    leadIn: '課堂安排',
    clarify: '學生卡住時',
    exitCheck: '離堂前',
    planExtra: '按時長帶領、追問及評估',
    overlayTrial: '開啟疊圖實驗',
    notebookName: '我的練習',
    bookName: '插圖冊',
    practiceHint: '插圖冊與練習答案分開儲存。核對和解析不會傳給老師。',
    numberScope: '派題會帶入這組數值。筆畫、練習和答案不會傳送。',
    customActivity: '按題目所示的數值推算，只改一項數值再比較。',
    storyName: '紙偶故事',
    filmName: '剪接室電影',
    storySeparate: '故事和電影分開儲存。請返回相應的片場開啟作品。',
    alsoOpen: '還有另一份作品未儲存',
    evidenceFull: '證據欄空間不足。請先縮短原有文字。',
    useReading: '帶入這次觀察',
    quick: '回答',
    lab: '探究',
    labTitle: '我的探究',
    lessonPlan: '教師教案',
    planPrint: '預覽及下載教案',
    coaching: '帶領方法',
    tryLocal: '另開學生頁試做',
    openPrompt: '回到題目',
    drafts: '尚未儲存的回答',
    myTask: '老師的題目',
    otherStep: '切換題目',
    optional: '選填',
    moreEvidence: '補充做法和證據',
    returnFile: '請經老師指定的渠道交回這份 PDF。',
    checkProject: '請到「下載項目」查看最新的作品檔。若已取消，請重新儲存。',
    checkResponse: '請先在「下載項目」找到這份功課 PDF。取消了下載？請再試一次。',
    confirmed: '已找到作品檔',
    confirmPdf: '已找到這份 PDF',
    stillWorking: '尚未儲存',
    checked: '已確認保留這個版本。',
    returnNotice: '請將這份 PDF 交給老師。',
    noAuto: '離開前請儲存進度。下次按「開啟舊作」選取作品檔。',
    privateReturn: '只會下載這一題的回答。其他題目的草稿保留在本頁。',
    startHere: '開始試驗',
    labWrite: '記下發現',
    typeGame: '遊戲',
    typeStudio: '創作實驗',
    typeTool: '學習工具',
    typeLab: '探究實驗室',
    caseLabel: '題號',
    answersOnly: '作品和功課分開儲存。',
    checkEdit: '這份回答有新改動，請重新下載。',
    again: '稍後確認',
    reviewOnly: '這份功課只供閱讀比較。',
    privateSave: '作品檔留給自己，下次可在這裏繼續。',
    pendingHint: '尚有未儲存的內容。離開前請保留最新版本。',
    typedTask: '以下是舊作的題目，活動畫面維持不變。',
    outOfStep: '另一個題目',
    legacyPrompt: '舊作沒有題目。開啟後請核對目前題目。',
    assignmentNote: '學生頁會固定顯示這一步。投影轉頁不會替學生更改功課。',
    previewTitle: '列印預覽',
    printBack: '返回',
    saveHTML: '下載 HTML',
    noPrint: '未能開啟列印視窗。請直接下載 PDF。',
    printHint: '可直接下載圖像版 PDF。如需選取文字，請下載 HTML 或使用系統列印。',
    systemPrint: '系統列印',
    savePDF: '下載 PDF',
    pdfError: '未能建立 PDF。請下載 HTML，以瀏覽器開啟後列印。',
    moveHere: '轉至本頁',
    moveHint: '將投影移至本頁，保留步驟、計時及筆畫。',
    circleTopic: '預設課題 · 圓與直線（弦長）',
    presetScope: '按目前題號的原始設定派題。自訂數值、筆畫和學生答案會留在本頁。',
    graphics: '繪圖方式',
    flat: '另開輕量版',
    depth: '另開立體版',
    alternate: '從示例開始，本頁保留。立體效果視裝置的圖像處理能力而定。',
    flatOn: '正在使用輕量繪圖。學習任務及計算方式維持不變。',
    chapters: '章節',
    back: '返回作品目錄',
    about: '作品資料',
    native: '顯示原有工具列',
    nativeOff: '收起原有工具列',
    home: '活動',
    common: '課堂工具',
    actions: '學科操作',
    undo: '復原',
    redo: '重做',
    restart: '另開一次活動',
    retry: '重新開始',
    retryBody: '另開一頁由示例開始，本頁的進度會保留至關閉為止。',
    fresh: '開啟新分頁',
    cancel: '取消',
    disabled: '目前沒有可以復原的步驟。',
    original: '原有工具',
    files: '檔案',
    desk: '教師備課',
    close: '關閉',
    return: '返回活動',
    done: '完成',
    lang: '切換課堂工具語言至英文',
    language: 'EN',
    frameOnly: '課堂工具已切換為繁體中文，原有教材保留原文。',
    fullLang: '已切換至繁體中文。',
    room: '教師桌',
    plan: '教案',
    send: '派題',
    review: '看功課',
    team1: '個人',
    team2: '二人一組',
    team3: '小組',
    length: '課堂時間',
    minutes: '分鐘',
    timed: '建議時間',
    step0: '想一想',
    step1: '動手做',
    step2: '說明發現',
    step: '步驟',
    next: '下一步',
    prev: '上一步',
    board: '投影題目',
    boardNow: '在本頁投影',
    second: '另開投影視窗',
    otherWindow: '投影視窗已開啟。請只分享題目視窗。',
    focus: '顯示投影視窗',
    end: '結束投影',
    hide: '遮蓋題目',
    reveal: '顯示題目',
    covered: '已暫停投影',
    free: '請看老師示範',
    start: '開始計時',
    pause: '暫停計時',
    clearTime: '重新計時',
    timeEnd: '時間到',
    pen: '畫筆',
    rubber: '清除筆畫',
    hideToolbar: '隱藏工具列',
    view: '檢視',
    question: '本節問題',
    penHint: '在題目上畫線，或點選起點和終點。切換步驟後可返回查看。',
    presentHint: '投影只顯示預設題目和課堂筆畫。請在返回教學頁前停止分享螢幕。',
    blocked: '視窗未能開啟。請選「投影題目」在本頁投影。',
    onPage: '結束後返回本頁活動。',
    showWork: '示範目前作品',
    showWorkHint: '這會顯示作品現有內容。請先檢查姓名、相片和答案。',
    nativeGuide: '原有教學指引',
    more: '教學提示與資料',
    expected: '學習成果',
    check: '課前留意',
    choose: '指定學生步驟',
    handout: '另存網頁版任務紙',
    print: '預覽任務紙與 PDF',
    assignBody: '學生開啟後會看見所選步驟，然後進入相同的活動示例。',
    link: '複製題目連結',
    qr: '學生題目二維碼',
    noLink: '本機版可另開學生頁試做，或下載任務紙。其他裝置請使用學校入口。',
    noState: '只分享活動、題號和步驟。學生不會看到這裏的作品或回答。',
    copied: '已複製題目連結。',
    selectLink: '請複製已選取的網址。',
    openTask: '開始活動',
    safety: '不含作答資料',
    taskHint: '先完成活動，再按「回答」寫下發現。下載功課 PDF 後，按老師指定的方法交回。',
    filesTitle: '我的作品與功課',
    work: '匯出作品',
    continue: '留給自己，下次繼續',
    save: '儲存進度',
    open: '開啟舊作',
    solo: '交給老師',
    card: '回答與交功課',
    cardHint: '看題目，寫下發現，下載功課 PDF。',
    fileHint: '作品檔可在這裏重新編輯，可能包含私人資料。功課 PDF 只收錄題目和回答。',
    noFile: '這個活動可下載書面回答。',
    tip: '本頁不會自動儲存或交功課。',
    safe: '請勿填寫姓名或個人資料。',
    a0: '我的回答',
    a1: '我怎樣試',
    a2: '我看到的證據',
    ph0: '我認為……因為……',
    ph1: '我試過……',
    ph2: '我看到……',
    openCard: '開啟之前的回答',
    downloadCard: '下載功課 PDF',
    printCard: '預覽',
    workCard: '請自行將原來的 PDF 交給老師。它不包含相片、錄音或可編輯的作品。',
    numberedCard: 'Safari 加上編號的副本（如 .dd365card-2）可直接開啟，毋須改名。',
    nothing: '請先寫下你的回答。',
    wrong: '請選取本活動下載的功課 PDF 或舊版回答檔。',
    replace: '取代這一題的回答？',
    replaceHint: '未儲存的文字將被取代。其他題目和作品不會改變。',
    confirm: '確認取代',
    ready: '已建立下載，請檢查下載資料夾。',
    opened: '已開啟回答。',
    reviewStudents: '比較學生的回答',
    unrecordedPrompt: '這份舊作沒有記錄題目。',
    restoreStepHint: '將開啟以下題目和回答。活動畫面維持不變。',
    reviewTitle: '比較學生的回答',
    collect: '開啟學生功課',
    moreCards: '再加入',
    how: '學生按「回答」下載功課 PDF，經學校原有渠道交回。可直接閱讀 PDF，或一次選取多份在這裏比較。',
    accepts: '可讀取本活動的原始功課 PDF 和舊版回答檔，最多 50 份。列印或轉存後的 PDF 只能閱讀。關閉分頁後清除。',
    loaded: '已讀取',
    omit: '未能加入',
    badGroup: '請核對活動和檔案。每次最多 50 份，請使用原始功課 PDF。',
    clearGroup: '清除這批回應',
    areYouSure: '從本頁清除全部回應？',
    stillThere: '原來下載的檔案不會刪除。',
    clear: '清除',
    blank: '未填寫',
    side: '選兩份並排閱讀',
    response: '回答',
    prevCard: '上一份',
    nextCard: '下一份',
    error: '這個操作暫時未能使用，請查看原有工具。',
    challenge: '課堂任務紙',
    demo: '放大示範',
    stop: '停止',
    status: '投影中',
    notice: '資料只在本機處理',
    guide: '操作說明',
    shortcuts: '投影時可用左右鍵轉頁、空白鍵計時、P 鍵畫線、Esc 鍵離開。',
    fileClass: '下載及分享',
    report: '功課摘要',
    take: '用此步驟開始',
    join: '學生預覽',
    manual: '返回教師桌',
    nativeTip: '學科工具可在原有工作區使用。',
    mode: '顯示選項',
    tag: '課堂',
  },
  en: {
    leadIn: 'How to run it',
    clarify: 'If pupils get stuck',
    exitCheck: 'Before pupils leave',
    planExtra: 'Pacing, prompts and assessment',
    overlayTrial: 'Open overlay experiment',
    notebookName: 'My practice',
    bookName: 'Diagram book',
    practiceHint: 'Save diagram books and practice answers separately. Checking and explanations stay private.',
    numberScope: 'The task includes these values. Drawings, practice and answers stay private.',
    customActivity: 'Use the values on this question. Change one variable at a time.',
    storyName: 'Puppet story',
    filmName: 'Edited film',
    storySeparate: 'Save the story and edited film separately. Open each in the studio where you made it.',
    alsoOpen: 'Another project still needs saving',
    evidenceFull: 'Shorten your existing evidence to make room.',
    useReading: 'Include this observation',
    quick: 'Answer',
    lab: 'Explore',
    labTitle: 'My investigation',
    lessonPlan: 'Teaching plan',
    planPrint: 'Preview lesson plan',
    coaching: 'How to lead',
    tryLocal: 'Try in a student tab',
    openPrompt: 'Back to question',
    drafts: 'Unsaved responses',
    myTask: 'My task',
    otherStep: 'Change question',
    optional: 'Optional',
    moreEvidence: 'Add method and evidence',
    returnFile: 'Return this PDF through your usual school channel.',
    checkProject: 'Check Downloads for the latest project. Save again if you cancelled.',
    checkResponse: 'Find this PDF in Downloads. If you cancelled, try again.',
    confirmed: 'I found the file',
    confirmPdf: 'I found the PDF',
    stillWorking: 'Unsaved',
    checked: 'This copy is confirmed.',
    returnNotice: 'Now send the file to your teacher.',
    noAuto: 'Save before leaving. Use Open project next time.',
    privateReturn: 'Only this question is downloaded. Other drafts stay in the tab.',
    startHere: 'Try it',
    labWrite: 'Record a finding',
    typeGame: 'Game',
    typeStudio: 'Creative studio',
    typeTool: 'Learning tool',
    typeLab: 'Learning lab',
    caseLabel: 'Case',
    answersOnly: 'Project and response are saved separately.',
    checkEdit: 'The response changed. Download a new copy.',
    again: 'Later',
    reviewOnly: 'Review only.',
    privateSave: 'Keep the project file for your next visit.',
    pendingHint: 'Save your latest changes before leaving.',
    typedTask: 'Showing the prompt from a saved response. The activity stays as it was.',
    outOfStep: 'Different question',
    legacyPrompt: 'This old file has no question. Verify the current task after opening.',
    assignmentNote: 'Student tabs keep the assigned step when the board advances.',
    previewTitle: 'Print preview',
    printBack: 'Back',
    saveHTML: 'Save HTML',
    noPrint: 'Could not open a print dialog. Save the PDF instead.',
    printHint: 'The PDF is an image. For selectable text, save HTML or use system print.',
    systemPrint: 'Print',
    savePDF: 'Save PDF',
    pdfError: 'Could not create a PDF. Open the saved HTML in a browser to print it.',
    moveHere: 'Move here',
    moveHint: 'Move the board here with its step, timer and marks.',
    circleTopic: 'Preset · Circle and line (chord length)',
    presetScope: 'Assigns the original case. Custom values, drawing and responses stay here.',
    graphics: 'Rendering',
    flat: 'Open a lighter view',
    depth: 'Open the 3D view',
    alternate: 'The example opens in a new tab. The current tab stays open. 3D depends on device support.',
    flatOn: 'The lighter view keeps the same task and calculations.',
    chapters: 'Chapters',
    back: 'Back to the collection',
    about: 'About this activity',
    native: 'Show original toolbar',
    nativeOff: 'Hide original toolbar',
    home: 'Activity',
    common: 'Class tools',
    actions: 'Activity controls',
    undo: 'Undo',
    redo: 'Redo',
    restart: 'Open a fresh activity',
    retry: 'Start over',
    retryBody: 'A fresh example will open in a new tab. Work in this tab stays here until you close it.',
    fresh: 'Open in a new tab',
    cancel: 'Cancel',
    disabled: 'There is nothing to undo yet.',
    original: 'Original tools',
    files: 'Files',
    desk: 'For teachers',
    close: 'Close',
    return: 'Back to activity',
    done: 'Done',
    lang: 'Switch class tools to Traditional Chinese',
    language: '繁',
    frameOnly: 'Class tools are now in English. The lesson retains its original language.',
    fullLang: 'Switched to English.',
    room: 'Teacher desk',
    plan: 'Plan',
    send: 'Assign',
    review: 'Review',
    team1: 'Individual',
    team2: 'Pairs',
    team3: 'Groups',
    length: 'Lesson time',
    minutes: 'min',
    timed: 'Suggested time',
    step0: 'Think',
    step1: 'Try',
    step2: 'Explain',
    step: 'Step',
    next: 'Next',
    prev: 'Back',
    board: 'Present',
    boardNow: 'Present here',
    second: 'Open board window',
    otherWindow: 'Board open. Share only the question window.',
    focus: 'Show board window',
    end: 'End presentation',
    hide: 'Cover',
    reveal: 'Reveal',
    covered: 'Screen covered',
    free: 'Watch the demonstration',
    start: 'Start timer',
    pause: 'Pause timer',
    clearTime: 'Restart timer',
    timeEnd: 'Time is up',
    pen: 'Pen',
    rubber: 'Clear marks',
    hideToolbar: 'Hide tools',
    view: 'View',
    question: 'Lesson question',
    penHint: 'Draw, or tap two endpoints. Your marks stay with this step.',
    presentHint: 'The board shows preset prompts and marks only. Stop sharing before you return to the desk.',
    blocked: 'Window unavailable. Choose Present to use this page.',
    onPage: 'Return to this activity after presenting.',
    showWork: 'Show current work',
    showWorkHint: 'The current work will be visible. Check names, photos and answers first.',
    nativeGuide: 'Activity guide',
    more: 'Notes and sources',
    expected: 'Outcome',
    check: 'Before class',
    choose: 'Start at',
    handout: 'Save HTML sheet',
    print: 'Preview task sheet',
    assignBody: 'Students see the chosen prompt, then enter the same example.',
    link: 'Copy task link',
    qr: 'Student task QR code',
    noLink: 'Try a student tab or save a sheet here. Use the school site on other devices.',
    noState: 'Only the activity, case and step are shared. Work and responses stay private.',
    copied: 'Link copied.',
    selectLink: 'Copy the selected address.',
    openTask: 'Start activity',
    safety: 'No responses included',
    taskHint: 'Try the activity, then open Answer. Download your PDF and return it as instructed.',
    filesTitle: 'My work',
    work: 'Export work',
    continue: 'Continue later',
    save: 'Save progress',
    open: 'Open project',
    solo: 'For my teacher',
    card: 'My response',
    cardHint: 'Read the question, respond and save a PDF.',
    fileHint: 'Projects may contain private media. Response PDFs include only the question and your answers.',
    noFile: 'You can download a written response.',
    tip: 'No autosave or automatic submission.',
    safe: 'Leave out names and personal details.',
    a0: 'My answer',
    a1: 'What I tried',
    a2: 'My evidence',
    ph0: 'I think … because …',
    ph1: 'I tried …',
    ph2: 'I observed …',
    openCard: 'Open a response',
    downloadCard: 'Download PDF',
    printCard: 'Preview',
    workCard: 'Return the original PDF yourself. It contains no project, photos or voice recordings.',
    numberedCard: 'You can open numbered Safari copies such as .dd365card-2 without renaming them.',
    nothing: 'Write your answer first.',
    wrong: 'Choose a response PDF or legacy response from this activity.',
    replace: 'Replace this answer?',
    replaceHint: 'Unsaved text for this question will be replaced. Other tasks and projects stay intact.',
    confirm: 'Replace',
    ready: 'Download started. Check your Downloads.',
    opened: 'Response opened.',
    reviewStudents: 'Compare student responses',
    unrecordedPrompt: 'The original question was not recorded.',
    restoreStepHint: 'Open these answers with the following prompt. The activity itself stays in place.',
    reviewTitle: 'Compare responses',
    collect: 'Open student work',
    moreCards: 'Add more',
    how: 'Pupils download a PDF in Answer and return it through the usual school channel. Read the PDF or select several originals here to compare.',
    accepts:
      'Up to 50 original response PDFs or older responses from this activity. Reprinted PDFs are for reading only. Cleared when the tab closes.',
    loaded: 'Loaded',
    omit: 'Skipped',
    badGroup: 'Check activity and original files. Up to 50 responses per session.',
    clearGroup: 'Clear these cards',
    areYouSure: 'Remove all responses from this tab?',
    stillThere: 'Your downloaded files will be untouched.',
    clear: 'Clear',
    blank: 'No response',
    side: 'Choose two to compare',
    response: 'Response',
    prevCard: 'Previous card',
    nextCard: 'Next card',
    error: 'This action is unavailable. Check the original toolbar.',
    challenge: 'Task sheet',
    demo: 'Enlarge activity',
    stop: 'Stop',
    status: 'Presenting',
    notice: 'Processed on this device',
    guide: 'Controls',
    shortcuts: 'On the board, use arrows to step, Space for the timer, P to mark and Esc to exit.',
    fileClass: 'Download and share',
    report: 'Response summary',
    take: 'Use this step',
    join: 'Preview as a student',
    manual: 'Return to desk',
    nativeTip: 'Use subject tools on the original stage.',
    mode: 'Display options',
    tag: 'Class',
  },
}


// Author the activities here. A public day is presentation, the stable key travels in saved work.
import slot from '../lesson/release.json'

type Pair = Record<Locale, string>
type Task = {
  code: string, target: string, topic: Pair, ask: Pair, doIt: Pair, explain: Pair, expect: Pair, coach: Pair[],
  timing: Record<'5'|'10'|'20'|'probe'|'exit', Pair>
}
type Profile = {
  title: Pair, description: Pair, accent: string, subjectKey: string, subject: Pair, team: 1|2|3,
  limit: Pair, words: Record<string, Pair>, tasks: Task[]
}
export const activity: Profile = {
  "title": {
    "zh-HK": "經濟學的三種表達",
    "en": "Economics in Three Views"
  },
  "description": {
    "zh-HK": "點選一句推論，同步看數表和圖形如何改變。由菠蘿包市場延伸至高中經濟微觀、宏觀及兩個選修單元。",
    "en": "Play an explanation to follow changes on the graph and in the table. Explore microeconomics, macroeconomics and both elective units."
  },
  "subjectKey": "economics",
  "subject": {
    "zh-HK": "高中經濟",
    "en": "Senior secondary Economics"
  },
  "team": 2,
  "accent": "#155b72",
  "words": {},
  "limit": {
    "zh-HK": "原創課堂練習。推演只比較不同設定。已列來源的統計屬指定年份的數據，其餘數值是模型假設。",
    "en": "Original classroom exercises. Steps compare different settings. Sourced data refer to the years shown. Other values are model assumptions."
  },
  "tasks": [
    {
      "code": "market",
      "topic": {
        "zh-HK": "自由市場",
        "en": "Free market"
      },
      "ask": {
        "zh-HK": "每個菠蘿包售 7 港元，為甚麼會出現短缺？市場會怎樣調整？",
        "en": "Why is there a shortage at HK$7 per bun? How would the market adjust?"
      },
      "target": "#quote",
      "coach": [
        {
          "zh-HK": "把句中的售價改為 10 元。點選「過剩」一句，暫停推演，核對數表和圖上的差距。",
          "en": "Set the price to $10. Play the surplus sentence and pause. Match both quantities to the gap on the diagram."
        },
        {
          "zh-HK": "按 × 結束推演，點選差距反查。拖動紫色價格線至 E，需求量和供應量有甚麼關係？",
          "en": "Close with ×. Select the gap to find its sentence. Drag the purple line to E. How do the quantities compare?"
        },
        {
          "zh-HK": "打開「先預測」，填寫預測，再核對。用原均衡與新均衡的數據解釋曲線移動。",
          "en": "Open Predict first. Enter your prediction and check it. Explain the shift using the old and new equilibria."
        }
      ],
      "doIt": {
        "zh-HK": "按 × 結束推演，點選差距反查。拖動紫色價格線至 E，需求量和供應量有甚麼關係？",
        "en": "Close with ×. Select the gap to find its sentence. Drag the purple line to E. How do the quantities compare?"
      },
      "explain": {
        "zh-HK": "打開「先預測」，填寫預測，再核對。用原均衡與新均衡的數據解釋曲線移動。",
        "en": "Open Predict first. Enter your prediction and check it. Explain the shift using the old and new equilibria."
      },
      "expect": {
        "zh-HK": "有供求表、標示均衡的圖及量化推論的分析圖卡",
        "en": "A schedule, a labelled equilibrium diagram and a numerical argument"
      },
      "timing": {
        "5": {
          "zh-HK": "先播放圖下的「顧客增加」示例。停在原價短缺這一步，請學生指出差距，再預測調整方向。",
          "en": "Play the example of more buyers. Pause at the original-price shortage, identify the gap and predict the direction of adjustment."
        },
        "10": {
          "zh-HK": "把售價調至 7 元，再改為 10 元。區分供不應求與供過於求。比較短缺或過剩的數量和交易量。",
          "en": "Compare prices of $7 and $10. Identify excess demand or excess supply. Distinguish the size of the gap from the quantity transacted."
        },
        "20": {
          "zh-HK": "先預測顧客增加和麵粉成本上升如何影響市場。說明其他因素不變時，原價的失衡如何促使價格調整，以及哪一個數量沿原有曲線變動。",
          "en": "First predict the effects of more buyers and a rise in flour costs. Explain the imbalance at the old price, how price adjusts and which quantity moves along an unchanged curve."
        },
        "probe": {
          "zh-HK": "每個菠蘿包售 7 港元，為甚麼會出現短缺？市場會怎樣調整？",
          "en": "Why is there a shortage at HK$7 per bun? How would the market adjust?"
        },
        "exit": {
          "zh-HK": "打開「先預測」，填寫預測，再核對。用原均衡與新均衡的數據解釋曲線移動。",
          "en": "Open Predict first. Enter your prediction and check it. Explain the shift using the old and new equilibria."
        }
      }
    },
    {
      "code": "elasticity",
      "topic": {
        "zh-HK": "價格彈性",
        "en": "Price elasticity"
      },
      "ask": {
        "zh-HK": "按原有供求，沿需求曲線由 6 元加價至 8 元，為甚麼總收入不變？",
        "en": "On the original demand curve, why is total revenue unchanged when price rises from $6 to $8?"
      },
      "target": "#arcA",
      "coach": [
        {
          "zh-HK": "選擇需求，把 A 設為 6 元，B 設為 8 元。總收入有否改變？如曾改動供求，可按「還原供求」比較。",
          "en": "Choose Demand. Set A to $6 and B to $8. Does revenue change? If you shifted a curve, try Reset curves."
        },
        {
          "zh-HK": "點選總收入一句。按 × 退出，再按有正負號的面積。拖動 B，哪項效應較大？",
          "en": "Play the TR sentence. Close with × and tap + and −. Drag B. Which effect is larger?"
        },
        {
          "zh-HK": "切換至供應，試做預測第 2 題。為甚麼單憑供應量不能推算實際總收入？",
          "en": "Choose Supply. Try prediction 2. Why does quantity supplied alone not tell us actual revenue?"
        }
      ],
      "doIt": {
        "zh-HK": "點選總收入一句。按 × 退出，再按有正負號的面積。拖動 B，哪項效應較大？",
        "en": "Play the TR sentence. Close with × and tap + and −. Drag B. Which effect is larger?"
      },
      "explain": {
        "zh-HK": "切換至供應，試做預測第 2 題。為甚麼單憑供應量不能推算實際總收入？",
        "en": "Choose Supply. Try prediction 2. Why does quantity supplied alone not tell us actual revenue?"
      },
      "expect": {
        "zh-HK": "一張包含數表、圖像、計算及推論的分析圖卡",
        "en": "A card with a table, diagram, calculation and reasoned conclusion"
      },
      "timing": {
        "5": {
          "zh-HK": "比較需求曲線上 A、B 的價格、需求量和總收入。",
          "en": "Compare price, quantity demanded and total revenue at A and B."
        },
        "10": {
          "zh-HK": "按原有供求，比較 4 至 6 元、6 至 8 元及 8 至 10 元三段的弧彈性，結合總收入的變化作解釋。",
          "en": "Using the original schedules, compare demand elasticity and the change in revenue over $4–6, $6–8 and $8–10."
        },
        "20": {
          "zh-HK": "反轉 A 和 B，核實平均數法。再選「五類彈性」，比較水平線與垂直線，推論兩種極端下的稅項負擔。",
          "en": "Reverse A and B to verify the midpoint method. In Five cases, compare vertical and horizontal schedules and infer tax incidence at the extremes."
        },
        "probe": {
          "zh-HK": "按原有供求，沿需求曲線由 6 元加價至 8 元，為甚麼總收入不變？",
          "en": "On the original demand curve, why is total revenue unchanged when price rises from $6 to $8?"
        },
        "exit": {
          "zh-HK": "切換至供應，試做預測第 2 題。為甚麼單憑供應量不能推算實際總收入？",
          "en": "Choose Supply. Try prediction 2. Why does quantity supplied alone not tell us actual revenue?"
        }
      }
    },
    {
      "code": "tax",
      "topic": {
        "zh-HK": "從量稅",
        "en": "Unit tax"
      },
      "ask": {
        "zh-HK": "當需求的價格彈性較低，買賣雙方如何分擔稅款？",
        "en": "How do buyers and sellers share a tax burden when demand is less elastic?"
      },
      "target": "#setting",
      "coach": [
        {
          "zh-HK": "把每個菠蘿包的稅額設為 2 元，比較買方支付的價格和賣方實收價格。",
          "en": "Set the unit tax to $2. Compare the buyer price and the net seller receipt."
        },
        {
          "zh-HK": "點選政府稅收的長方形，核對算式。拖動紫色箭嘴後，稅收一定增加嗎？",
          "en": "Select the tax revenue rectangle and check the formula. Drag the purple arrow. Must revenue rise?"
        },
        {
          "zh-HK": "改選「需求彈性較低」。保持原均衡不變，解釋買賣雙方怎樣分擔稅款。",
          "en": "Choose Demand less elastic. Hold the original equilibrium fixed and explain how the two sides share a tax burden."
        }
      ],
      "doIt": {
        "zh-HK": "點選政府稅收的長方形，核對算式。拖動紫色箭嘴後，稅收一定增加嗎？",
        "en": "Select the tax revenue rectangle and check the formula. Drag the purple arrow. Must revenue rise?"
      },
      "explain": {
        "zh-HK": "改選「需求彈性較低」。保持原均衡不變，解釋買賣雙方怎樣分擔稅款。",
        "en": "Choose Demand less elastic. Hold the original equilibrium fixed and explain how the two sides share a tax burden."
      },
      "expect": {
        "zh-HK": "一張包含數表、圖像、計算及推論的分析圖卡",
        "en": "A card with a table, diagram, calculation and reasoned conclusion"
      },
      "timing": {
        "5": {
          "zh-HK": "讀出政策前後兩種價格及交易量。",
          "en": "Compare both prices and the quantity transacted before and after the policy."
        },
        "10": {
          "zh-HK": "比較原均衡和干預後的價格。用每個價差及交易量核實兩方的總額和政府的稅收。",
          "en": "Use the initial price and the two new prices to calculate each side’s total and the government’s tax revenue."
        },
        "20": {
          "zh-HK": "保持原均衡不變，改變相對彈性。比較每方所佔份額，再切換到社會盈餘，解釋政府收支與效率損失的關係。",
          "en": "Keep the initial equilibrium fixed and change relative elasticities. Compare each share. Visit Welfare to distinguish the government budget from the efficiency loss."
        },
        "probe": {
          "zh-HK": "當需求的價格彈性較低，買賣雙方如何分擔稅款？",
          "en": "How do buyers and sellers share a tax burden when demand is less elastic?"
        },
        "exit": {
          "zh-HK": "改選「需求彈性較低」。保持原均衡不變，解釋買賣雙方怎樣分擔稅款。",
          "en": "Choose Demand less elastic. Hold the original equilibrium fixed and explain how the two sides share a tax burden."
        }
      }
    },
    {
      "code": "subsidy",
      "topic": {
        "zh-HK": "從量津貼",
        "en": "Unit subsidy"
      },
      "ask": {
        "zh-HK": "當需求的價格彈性較低，買賣雙方如何分享津貼？",
        "en": "How do buyers and sellers share a subsidy when demand is less elastic?"
      },
      "target": "#setting",
      "coach": [
        {
          "zh-HK": "把每個菠蘿包的津貼額設為 2 元，比較買方支付的價格和賣方實收價格。",
          "en": "Set the unit subsidy to $2. Compare the buyer price and the net seller receipt."
        },
        {
          "zh-HK": "點選津貼支出的長方形，核對算式。拖動紫色箭嘴，比較買賣雙方的得益。",
          "en": "Select the subsidy rectangle and check the calculation. Drag the purple arrow and compare the gains."
        },
        {
          "zh-HK": "改選「需求彈性較低」。保持原均衡不變，解釋買賣雙方怎樣分享津貼。",
          "en": "Choose Demand less elastic. Hold the original equilibrium fixed and explain how the two sides share a subsidy."
        }
      ],
      "doIt": {
        "zh-HK": "點選津貼支出的長方形，核對算式。拖動紫色箭嘴，比較買賣雙方的得益。",
        "en": "Select the subsidy rectangle and check the calculation. Drag the purple arrow and compare the gains."
      },
      "explain": {
        "zh-HK": "改選「需求彈性較低」。保持原均衡不變，解釋買賣雙方怎樣分享津貼。",
        "en": "Choose Demand less elastic. Hold the original equilibrium fixed and explain how the two sides share a subsidy."
      },
      "expect": {
        "zh-HK": "一張包含數表、圖像、計算及推論的分析圖卡",
        "en": "A card with a table, diagram, calculation and reasoned conclusion"
      },
      "timing": {
        "5": {
          "zh-HK": "讀出政策前後兩種價格及交易量。",
          "en": "Compare both prices and the quantity transacted before and after the policy."
        },
        "10": {
          "zh-HK": "比較原均衡和干預後的價格。用每個價差及交易量核實兩方的總額和政府的津貼支出。",
          "en": "Use the initial price and the two new prices to calculate each side’s total and the government’s subsidy outlay."
        },
        "20": {
          "zh-HK": "保持原均衡不變，改變相對彈性。比較每方所佔份額，再切換到社會盈餘，解釋政府收支與效率損失的關係。",
          "en": "Keep the initial equilibrium fixed and change relative elasticities. Compare each share. Visit Welfare to distinguish the government budget from the efficiency loss."
        },
        "probe": {
          "zh-HK": "當需求的價格彈性較低，買賣雙方如何分享津貼？",
          "en": "How do buyers and sellers share a subsidy when demand is less elastic?"
        },
        "exit": {
          "zh-HK": "改選「需求彈性較低」。保持原均衡不變，解釋買賣雙方怎樣分享津貼。",
          "en": "Choose Demand less elastic. Hold the original equilibrium fixed and explain how the two sides share a subsidy."
        }
      }
    },
    {
      "code": "quota",
      "topic": {
        "zh-HK": "配額",
        "en": "Quota"
      },
      "ask": {
        "zh-HK": "每日配額為 40 個時，為甚麼市場價格高於邊際成本？",
        "en": "Why is price higher than marginal cost under a quota of 40 buns per day?"
      },
      "target": "#setting",
      "coach": [
        {
          "zh-HK": "把配額設為 40 個。找出供應曲線向上折曲的位置。",
          "en": "Set a quota of 40. Find where the supply curve turns vertically upwards."
        },
        {
          "zh-HK": "點選配額租算式，對照面積。按 × 退出。把箭嘴拖至原均衡數量右方，租值如何改變？",
          "en": "Play the rent calculation and find its area. Close with ×. Drag past the free-market quantity. What happens to rent?"
        },
        {
          "zh-HK": "改回 40 個，計算每個配額租及配額租總額。解釋租值歸誰。",
          "en": "Return to 40. Calculate the rent per unit and total rent. Explain who receives it."
        }
      ],
      "doIt": {
        "zh-HK": "點選配額租算式，對照面積。按 × 退出。把箭嘴拖至原均衡數量右方，租值如何改變？",
        "en": "Play the rent calculation and find its area. Close with ×. Drag past the free-market quantity. What happens to rent?"
      },
      "explain": {
        "zh-HK": "改回 40 個，計算每個配額租及配額租總額。解釋租值歸誰。",
        "en": "Return to 40. Calculate the rent per unit and total rent. Explain who receives it."
      },
      "expect": {
        "zh-HK": "一張包含數表、圖像、計算及推論的分析圖卡",
        "en": "A card with a table, diagram, calculation and reasoned conclusion"
      },
      "timing": {
        "5": {
          "zh-HK": "找出配額及交易量，比較市場價格和邊際成本。",
          "en": "Identify the quota and actual quantity. Compare price with marginal cost."
        },
        "10": {
          "zh-HK": "比較配額 40、60 及 70 個，說明在哪個數量下配額有效。",
          "en": "Compare quotas of 40, 60 and 70. Explain when the quota binds."
        },
        "20": {
          "zh-HK": "假設同質物品，政府把配額免費分配給成本最低的生產者。切換至社會盈餘，指出配額租及效率損失，解釋為甚麼租值不能重複相加。",
          "en": "Assume identical goods and free licences for the lowest-cost producers. Identify quota rent and deadweight loss in Welfare. Explain why rent cannot be counted twice."
        },
        "probe": {
          "zh-HK": "每日配額為 40 個時，為甚麼市場價格高於邊際成本？",
          "en": "Why is price higher than marginal cost under a quota of 40 buns per day?"
        },
        "exit": {
          "zh-HK": "改回 40 個，計算每個配額租及配額租總額。解釋租值歸誰。",
          "en": "Return to 40. Calculate the rent per unit and total rent. Explain who receives it."
        }
      }
    },
    {
      "code": "ceiling",
      "topic": {
        "zh-HK": "價格上限",
        "en": "Price ceiling"
      },
      "ask": {
        "zh-HK": "若價格上限為 7 港元，為甚麼實際交易量可能少於均衡數量？",
        "en": "Why might a price ceiling of $7 lower the quantity transacted below the equilibrium quantity?"
      },
      "target": "#quote",
      "coach": [
        {
          "zh-HK": "把句中的價格上限改為 7 元。讀出限價下的需求量和供應量。",
          "en": "Set the price ceiling in the sentence to $7. Read both quantities at the limit."
        },
        {
          "zh-HK": "點選短缺一句，按 × 退出。拖動上限至 10 元。比較空心點與 E，哪個價格會實際成交？",
          "en": "Play the shortage sentence. Close with ×. Drag the ceiling to $10. Compare the hollow points with E. Which price applies?"
        },
        {
          "zh-HK": "打開「先預測」。先判斷限價是否有效，再估計交易量。核對時指出限制交易的一方。",
          "en": "Open Predict first. Decide if the limit binds and predict the quantity transacted. Identify which side limits trade."
        }
      ],
      "doIt": {
        "zh-HK": "點選短缺一句，按 × 退出。拖動上限至 10 元。比較空心點與 E，哪個價格會實際成交？",
        "en": "Play the shortage sentence. Close with ×. Drag the ceiling to $10. Compare the hollow points with E. Which price applies?"
      },
      "explain": {
        "zh-HK": "打開「先預測」。先判斷限價是否有效，再估計交易量。核對時指出限制交易的一方。",
        "en": "Open Predict first. Decide if the limit binds and predict the quantity transacted. Identify which side limits trade."
      },
      "expect": {
        "zh-HK": "把法定價格、實際價格、交易量和均衡連起來的分析圖卡",
        "en": "A card linking the legal limit, actual price, quantity transacted and equilibrium"
      },
      "timing": {
        "5": {
          "zh-HK": "比較價格上限與均衡價格。限價有效時，需求量與供應量相差多少？",
          "en": "Compare the price ceiling with equilibrium. Measure the gap when the limit binds."
        },
        "10": {
          "zh-HK": "讓價格上限低於、等於及高於均衡價。每次從圖和表找出實際價格與交易量。",
          "en": "Move the price ceiling below, to and above equilibrium. Find the actual price and quantity transacted each time."
        },
        "20": {
          "zh-HK": "保持限價不變，改變供求條件。解釋新均衡如何改變限價的約束力。假設沒有黑市或政府收購。",
          "en": "Keep the legal limit fixed. Change a market condition. Explain how the new equilibrium affects whether the limit binds. Assume no black market or government purchases."
        },
        "probe": {
          "zh-HK": "若價格上限為 7 港元，為甚麼實際交易量可能少於均衡數量？",
          "en": "Why might a price ceiling of $7 lower the quantity transacted below the equilibrium quantity?"
        },
        "exit": {
          "zh-HK": "打開「先預測」。先判斷限價是否有效，再估計交易量。核對時指出限制交易的一方。",
          "en": "Open Predict first. Decide if the limit binds and predict the quantity transacted. Identify which side limits trade."
        }
      }
    },
    {
      "code": "floor",
      "topic": {
        "zh-HK": "價格下限",
        "en": "Price floor"
      },
      "ask": {
        "zh-HK": "若價格下限為 11 港元，為甚麼實際交易量可能少於均衡數量？",
        "en": "Why might a price floor of $11 lower the quantity transacted below the equilibrium quantity?"
      },
      "target": "#quote",
      "coach": [
        {
          "zh-HK": "把句中的價格下限改為 11 元。讀出限價下的需求量和供應量。",
          "en": "Set the price floor in the sentence to $11. Read both quantities at the limit."
        },
        {
          "zh-HK": "點選過剩一句，按 × 退出。拖動下限至 6 元。比較空心點與 E，哪個價格會實際成交？",
          "en": "Play the surplus sentence. Close with ×. Drag the floor to $6. Compare the hollow points with E. Which price applies?"
        },
        {
          "zh-HK": "打開「先預測」。先判斷限價是否有效，再估計交易量。核對時指出限制交易的一方。",
          "en": "Open Predict first. Decide if the limit binds and predict the quantity transacted. Identify which side limits trade."
        }
      ],
      "doIt": {
        "zh-HK": "點選過剩一句，按 × 退出。拖動下限至 6 元。比較空心點與 E，哪個價格會實際成交？",
        "en": "Play the surplus sentence. Close with ×. Drag the floor to $6. Compare the hollow points with E. Which price applies?"
      },
      "explain": {
        "zh-HK": "打開「先預測」。先判斷限價是否有效，再估計交易量。核對時指出限制交易的一方。",
        "en": "Open Predict first. Decide if the limit binds and predict the quantity transacted. Identify which side limits trade."
      },
      "expect": {
        "zh-HK": "把法定價格、實際價格、交易量和均衡連起來的分析圖卡",
        "en": "A card linking the legal limit, actual price, quantity transacted and equilibrium"
      },
      "timing": {
        "5": {
          "zh-HK": "比較價格下限與均衡價格。限價有效時，需求量與供應量相差多少？",
          "en": "Compare the price floor with equilibrium. Measure the gap when the limit binds."
        },
        "10": {
          "zh-HK": "讓價格下限低於、等於及高於均衡價。每次從圖和表找出實際價格與交易量。",
          "en": "Move the price floor below, to and above equilibrium. Find the actual price and quantity transacted each time."
        },
        "20": {
          "zh-HK": "保持限價不變，改變供求條件。解釋新均衡如何改變限價的約束力。假設沒有黑市或政府收購。",
          "en": "Keep the legal limit fixed. Change a market condition. Explain how the new equilibrium affects whether the limit binds. Assume no black market or government purchases."
        },
        "probe": {
          "zh-HK": "若價格下限為 11 港元，為甚麼實際交易量可能少於均衡數量？",
          "en": "Why might a price floor of $11 lower the quantity transacted below the equilibrium quantity?"
        },
        "exit": {
          "zh-HK": "打開「先預測」。先判斷限價是否有效，再估計交易量。核對時指出限制交易的一方。",
          "en": "Open Predict first. Decide if the limit binds and predict the quantity transacted. Identify which side limits trade."
        }
      }
    },
    {
      "code": "welfare",
      "topic": {
        "zh-HK": "社會盈餘",
        "en": "Social surplus"
      },
      "ask": {
        "zh-HK": "政府收到的稅款是否等於社會的效率損失？",
        "en": "Does government tax revenue equal society’s deadweight loss?"
      },
      "target": "#law",
      "coach": [
        {
          "zh-HK": "選從量稅，設為每個 2 元。點選 CS 的原有數值，再點選分析中的金額變化，對照兩個面積。",
          "en": "Choose a $2 unit tax. Select the original CS figure and the sentence about its change. Compare the areas."
        },
        {
          "zh-HK": "按 × 退出，點選 DWL，對照損失三角形。改選津貼，重複點選重疊位置，辨認 G、CS 和 PS。",
          "en": "Close with ×. Select DWL and find the loss triangle. Switch to a subsidy. Tap the overlap to identify G, CS and PS."
        },
        {
          "zh-HK": "在「先預測」選第 2 題，核對津貼的影響。為甚麼計算 TSS 要扣除政府支出？",
          "en": "Try question 2 in Predict first. Check the subsidy. Why does TSS deduct the government outlay?"
        }
      ],
      "doIt": {
        "zh-HK": "按 × 退出，點選 DWL，對照損失三角形。改選津貼，重複點選重疊位置，辨認 G、CS 和 PS。",
        "en": "Close with ×. Select DWL and find the loss triangle. Switch to a subsidy. Tap the overlap to identify G, CS and PS."
      },
      "explain": {
        "zh-HK": "在「先預測」選第 2 題，核對津貼的影響。為甚麼計算 TSS 要扣除政府支出？",
        "en": "Try question 2 in Predict first. Check the subsidy. Why does TSS deduct the government outlay?"
      },
      "expect": {
        "zh-HK": "一張包含數表、圖像、計算及推論的分析圖卡",
        "en": "A card with a table, diagram, calculation and reasoned conclusion"
      },
      "timing": {
        "5": {
          "zh-HK": "逐項讀取 CS、PS 和政府淨收入，核對總社會盈餘。",
          "en": "Read CS, PS and net government revenue. Check total social surplus."
        },
        "10": {
          "zh-HK": "比較同為每個 2 元的稅及津貼，說明交易量不足或過多如何造成淨損失。",
          "en": "Compare a $2 tax with a $2 subsidy. Explain how underproduction and overproduction each cause a loss."
        },
        "20": {
          "zh-HK": "在沒有界外效應的假設下，以 MB 和 MC 解釋有效率的數量。選配額或限價，說明配給規則為甚麼會影響盈餘。",
          "en": "Explain efficient output using MB and MC in the absence of externalities. Try a quota or price control and discuss how the allocation rule affects surplus."
        },
        "probe": {
          "zh-HK": "政府收到的稅款是否等於社會的效率損失？",
          "en": "Does government tax revenue equal society’s deadweight loss?"
        },
        "exit": {
          "zh-HK": "在「先預測」選第 2 題，核對津貼的影響。為甚麼計算 TSS 要扣除政府支出？",
          "en": "Try question 2 in Predict first. Check the subsidy. Why does TSS deduct the government outlay?"
        }
      }
    }
  ]
}
const choices = Object.fromEntries(activity.tasks.map(task => [
  task.code, { ...task, start: '#' + task.code },
]))
const facilitation = {
  byCode: Object.fromEntries(activity.tasks.map(t => [t.code,t.code])),
  library: Object.fromEntries(activity.tasks.map(t => [t.code,t.timing])),
}
export const dd365Lessons = {
  main: {
    id:slot.key, day:slot.day ?? '◇', view:'main', slug:slot.slug, type:slot.type,
    subject:activity.subject, team:activity.team, title:activity.title,
    accent:activity.accent, dark:false, limit:activity.limit, facilitation, choices,
    ...choices[slot.preset],
  },
}
export const workWords: Record<string,Pair> = {
  intro:{'zh-HK':'挑戰',en:'Challenge'}, evidence:{'zh-HK':'把觀察加入回應',en:'Add observation to response'},
  draft:{'zh-HK':'尚未儲存',en:'Unsaved work'}, save:{'zh-HK':'儲存作品',en:'Save work'},
  open:{'zh-HK':'開啟作品',en:'Open work'}, undo:{'zh-HK':'復原',en:'Undo'}, redo:{'zh-HK':'重做',en:'Redo'},
  saved:{'zh-HK':'已確認取得作品檔',en:'File confirmed'}, restored:{'zh-HK':'已開啟作品',en:'Work opened'},
  reset:{'zh-HK':'再試一次',en:'Try again'}, help:{'zh-HK':'玩法',en:'How it works'},
  local:{'zh-HK':'作品只留在本頁。離開前請儲存作品檔。',en:'Work stays on this page. Save a file before leaving.'},
  invalid:{'zh-HK':'無法開啟這份作品，原有進度已保留。請選擇本活動的作品檔。',en:'Choose a work file from this activity. Your work has not changed.'},
  clearTask:{'zh-HK':'要重新開始這道題目嗎？你可以按「復原」取回這一步。',en:'Start this task again? Undo will bring this step back.'},
  replace:{'zh-HK':'開啟作品會取代目前未儲存的進度。仍要開啟嗎？',en:'Open this file and replace unsaved work?'},
  changes:{'zh-HK':'選取檔案期間作品有改動，請再選一次。',en:'Your work changed while opening the file. Please choose it again.'},
  fileHint:{'zh-HK':'作品檔可繼續編輯。回應 PDF 只供分享你填寫的答案。',en:'The work file is editable. A response PDF shares the answers you enter.'},
  more:{'zh-HK':'下一題',en:'Next task'}, previous:{'zh-HK':'上一題',en:'Previous task'},
  ...activity.words,
}

export const keepPanel = {
  title: { 'zh-HK': '保留作品', en: 'Keep work' },
  cancel: { 'zh-HK': '取消', en: 'Cancel' },
  restored: { 'zh-HK': '已取回上次保留的作品。', en: 'Restored your work from last time.' },
  scope: { 'zh-HK': "保留經濟學練習、圖表設定及解說。課堂回應請另存。", en: "Keeps economic investigations, graph settings and explanations. Save classroom responses separately." },
}
