// Every string the app shows, in both languages. Add a key to both; TypeScript reports one that is missing.

export type Locale = 'zh-HK' | 'en'

const zhHK = {
  back: '返回 {brand}',
  loading: '正在準備課堂材料…',
  needsJs: '請啟用 JavaScript，再重新載入。',
  loadFailed: '課堂材料未能載入。請檢查連線或重新由入口網站開啟。',
  retry: '重新載入',
  starter: '這是開發範本。請先完成實際活動及測試，再加入課堂目錄。',
  credit: 'AI 額度 剩 {percent}%',
  source: '在 GitHub 查看原始碼',
  newTab: '（在新分頁開啟）',
  promptLabel: '想問 AI 甚麼？',
  send: '傳送',
  stop: '停止',
  answer: '回應',
  creditExhausted: '免費額度已用完',
  copyApp: '你可以在 GitHub 複製這個 App，用自己的 AI 服務（網址、金鑰和模型）執行。',
  aiPaused: 'AI 暫時停用',
  aiPausedWhy: '本網站這個月的免費 AI 預算已經用完，下個月會恢復。',
  rateLimited: '太頻密，請稍後再試',
  usageUnavailable: '用量服務暫時未能使用，請稍後再試。',
  accountInactive: '這個帳戶已停用。',
  reload: '登入已過期，請重新載入頁面。',
  invalidPrompt: '請輸入 1 至 4000 字。',
  error: '出現問題，請再試一次。',
  openFrom: '請由 {brand} 進入',
  openLink: '前往 {brand} 打開這個 App',
  notConfigured: '這個 App 尚未完成設定',
}

export type Key = keyof typeof zhHK

const en: Record<Key, string> = {
  back: 'Back to {brand}',
  loading: 'Preparing the activity…',
  needsJs: 'Enable JavaScript and reload the page.',
  loadFailed: 'Could not load the activity. Check the connection or reopen it from the portal.',
  retry: 'Reload',
  starter: 'Development starter. Complete and test the activity before adding it to a class catalogue.',
  credit: 'AI credit {percent}% left',
  source: 'View the source on GitHub',
  newTab: ' (opens in a new tab)',
  promptLabel: 'What would you like to ask the AI?',
  send: 'Send',
  stop: 'Stop',
  answer: 'Answer',
  creditExhausted: 'Your free AI credit is used up',
  copyApp: 'You can copy this app from GitHub and run it with your own AI service (its address, key and model).',
  aiPaused: 'AI is paused for now',
  aiPausedWhy: 'This site\'s free AI budget for this month is used up; it comes back next month.',
  rateLimited: 'Too many requests. Please try again shortly.',
  usageUnavailable: 'The usage service is not available at the moment. Please try again shortly.',
  accountInactive: 'This account is not active.',
  reload: 'Your session has expired. Please reload the page.',
  invalidPrompt: 'Please type between 1 and 4000 characters.',
  error: 'Something went wrong. Please try again.',
  openFrom: 'Please open this app from {brand}',
  openLink: 'Open this app from {brand}',
  notConfigured: 'This app is not set up yet',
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

// Classroom interface. Question data is in the activity folder.
export const classroomTexts: Record<string,Record<Locale,string>> = {
  "k66e559ab12b0": {
    "zh-HK": "關閉",
    "en": "Close"
  },
  "kdbf2f1a0fb32": {
    "zh-HK": "已建立工作檔，可在本作品重新開啟。",
    "en": "Open the saved file here to resume."
  },
  "k5902114c52bf": {
    "zh-HK": "載入工作檔",
    "en": "Open project"
  },
  "k636f4f38bd61": {
    "zh-HK": "載入後會取代目前的進度。如要保留，請先下載原有工作檔。",
    "en": "Opening this file replaces this session. Save your current work first if you want to keep it."
  },
  "k97dd8d6de73f": {
    "zh-HK": "先儲存",
    "en": "Save first"
  },
  "k1800e4dbf3b7": {
    "zh-HK": "取消",
    "en": "Cancel"
  },
  "k454e67ce328c": {
    "zh-HK": "載入",
    "en": "Open"
  },
  "k4caa36f5d05c": {
    "zh-HK": "已載入工作檔。",
    "en": "Project opened."
  },
  "kdf10c5d6c7b4": {
    "zh-HK": "這份檔案不適用。請選擇本作品匯出的工作檔。",
    "en": "Choose a valid file previously saved from this activity."
  },
  "kc65c933569a5": {
    "zh-HK": "作品與顯示",
    "en": "Work and display"
  },
  "k559de1991d13": {
    "zh-HK": "匯出圖卡",
    "en": "Export a card"
  },
  "k89fa1b6c7de2": {
    "zh-HK": "下載工作檔",
    "en": "Save project"
  },
  "kade0b2af36a6": {
    "zh-HK": "開啟工作檔",
    "en": "Open project"
  },
  "k9901af49ec96": {
    "zh-HK": "教師手記與資料來源",
    "en": "Teaching notes and sources"
  },
  "k8ab674115cc3": {
    "zh-HK": "退出全螢幕",
    "en": "Exit full screen"
  },
  "kf46fc0c3957d": {
    "zh-HK": "全螢幕",
    "en": "Full screen"
  },
  "kf5acf9a9eed1": {
    "zh-HK": "重新開始",
    "en": "Start over"
  },
  "ka09f973fdea4": {
    "zh-HK": "活動內容只在這一頁處理。離開前請另存工作檔，在共用裝置上使用後請關閉分頁。",
    "en": "All activity data stays on this page. Save before leaving. Close the tab on a shared device."
  },
  "k8f3710caaef7": {
    "zh-HK": "教師手記",
    "en": "Teaching notes"
  },
  "k1017c63cd0b2": {
    "zh-HK": "資料來源",
    "en": "References"
  },
  "kfede16efe167": {
    "zh-HK": "作品圖卡",
    "en": "Your card"
  },
  "k46f9544fda95": {
    "zh-HK": "下載圖卡",
    "en": "Save PNG"
  },
  "k62ad7f590e2b": {
    "zh-HK": "列印",
    "en": "Print"
  },
  "k52e42641d4e4": {
    "zh-HK": "分享",
    "en": "Share"
  },
  "k1ab23415058a": {
    "zh-HK": "工作檔",
    "en": "Project"
  },
  "kf380772ecfb4": {
    "zh-HK": "分享前請核對畫面及文字，避免包含個人資料。",
    "en": "Check the picture and text for personal details before sharing."
  },
  "kab10523f10ed": {
    "zh-HK": "可先下載，再傳送圖卡。",
    "en": "Download the card to share it."
  },
  "kfd22e67bd4fb": {
    "zh-HK": "暫時未能匯出，請再試一次。",
    "en": "Could not export. Please try again."
  },
  "kef8921a9b938": {
    "zh-HK": "教師手記",
    "en": "Notes"
  },
  "kabe77e262114": {
    "zh-HK": "活動",
    "en": "Activities"
  },
  "k003afa5c8d12": {
    "zh-HK": "匯出",
    "en": "Export"
  },
  "kdc927c5c41c8": {
    "zh-HK": "更多選項",
    "en": "More"
  },
  "k8955ba2df942": {
    "zh-HK": "此裝置未能切換全螢幕。",
    "en": "Full screen is unavailable."
  },
  "ke9a6c94317f8": {
    "zh-HK": "重新開始？",
    "en": "Start over?"
  },
  "kfe2b2612ed6d": {
    "zh-HK": "這次活動的紀錄將會清除。",
    "en": "This clears the current activity."
  },
  "k5361a631d5d8": {
    "zh-HK": "日光",
    "en": "Day"
  },
  "k36e061a5c807": {
    "zh-HK": "黃昏",
    "en": "Dusk"
  },
  "k7717b5d8aab0": {
    "zh-HK": "藍調",
    "en": "Twilight"
  },
  "kb8fb472835d4": {
    "zh-HK": "尖沙咀",
    "en": "Tsim Sha Tsui"
  },
  "k57afecb274fb": {
    "zh-HK": "港島北岸",
    "en": "HK Island"
  },
  "k103be3641c0a": {
    "zh-HK": "先選機位，再左右拖動景觀，讓兩個地標靠近虛線圓圈。",
    "en": "Choose a station. Drag the view sideways to bring both landmarks into their dashed rings."
  },
  "kc875b84a72df": {
    "zh-HK": "兩個地標都吻合。按這組證據，可接受的機位有 ",
    "en": "Both landmarks fit. The acceptable stations are "
  },
  "k09847d381f18": {
    "zh-HK": "。還需要哪個地標才能排除另一個位置？",
    "en": ". Which third landmark would distinguish them?"
  },
  "kc34e983abf8e": {
    "zh-HK": "兩個地標的左右次序不同。試移動機位。",
    "en": "The landmarks are in reverse order. Try a different station."
  },
  "k28e7f3d13d2f": {
    "zh-HK": "地標之間的夾角太大。",
    "en": "The angle between the two landmarks is too large. "
  },
  "k821c1d86aee6": {
    "zh-HK": "地標之間的夾角太小。",
    "en": "The angle between the two landmarks is too small. "
  },
  "ked480fb306d9": {
    "zh-HK": "單靠轉動鏡頭不能改變夾角。",
    "en": "Turning the camera alone cannot change this angle."
  },
  "kb0b47cfafb87": {
    "zh-HK": "嘗試順時針轉動鏡頭。",
    "en": "Turn the lens clockwise."
  },
  "ka189f2170de3": {
    "zh-HK": "嘗試逆時針轉動鏡頭。",
    "en": "Turn the lens anticlockwise."
  },
  "kca1d0b8ee5af": {
    "zh-HK": "左右位置已接近。再比較屋頂的高度，嘗試另一個機位。",
    "en": "Nearly aligned. Compare heights from another station."
  },
  "kd6a9fda2fae2": {
    "zh-HK": "模型取景",
    "en": "Model"
  },
  "kd6f7f606c375": {
    "zh-HK": "題圖",
    "en": "Target"
  },
  "k34c1434d41fa": {
    "zh-HK": "我的鏡頭",
    "en": "Camera"
  },
  "k973089e3928e": {
    "zh-HK": "疊圖",
    "en": "Compare"
  },
  "k16da33692dc7": {
    "zh-HK": "取景畫面，拖動或按方向鍵轉鏡",
    "en": "Viewfinder. Drag or use arrow keys to turn."
  },
  "kbac952d459cd": {
    "zh-HK": "地標標記",
    "en": "Landmark markers"
  },
  "k5d163a5fc732": {
    "zh-HK": "逆時針一度",
    "en": "Turn left 1°"
  },
  "kfc0bce53b2d5": {
    "zh-HK": "方向角",
    "en": "Bearing"
  },
  "kb9f32956b9a5": {
    "zh-HK": "順時針一度",
    "en": "Turn right 1°"
  },
  "k43318a2edfb7": {
    "zh-HK": "方格北為 0°，順時針增加。",
    "en": "Clockwise from grid north."
  },
  "k83fc86bf4b5b": {
    "zh-HK": "重設鏡頭",
    "en": "Re-centre"
  },
  "k289d435bcee9": {
    "zh-HK": "選擇機位",
    "en": "Set the camera"
  },
  "k81fedf94e0ab": {
    "zh-HK": "自訂題目",
    "en": "Create a shot"
  },
  "kff77b220ec02": {
    "zh-HK": "題已完成",
    "en": "solved"
  },
  "k599cff9166b8": {
    "zh-HK": "機位及地標俯視圖",
    "en": "Plan of stations and landmarks"
  },
  "k96b0bef1f198": {
    "zh-HK": "地標",
    "en": "Mark"
  },
  "k2c9d296abdad": {
    "zh-HK": "水平視角",
    "en": "Field of view"
  },
  "k653c6f73b024": {
    "zh-HK": "用這個鏡頭出題",
    "en": "Set challenge"
  },
  "k2773c21b52e6": {
    "zh-HK": "地標夾角",
    "en": "Angle between"
  },
  "k79116f038299": {
    "zh-HK": "對準 1",
    "en": "Aim at 1"
  },
  "k339c263f574a": {
    "zh-HK": "核對機位",
    "en": "Check shot"
  },
  "k7fbfd6a3ef35": {
    "zh-HK": "下一個景觀",
    "en": "Next scene"
  },
  "kee6160cf8130": {
    "zh-HK": "虛擬觀察點 · 並非實地照片",
    "en": "Virtual cameras · simulated scenes"
  },
  "kaacdcbe9b651": {
    "zh-HK": "哪個機位可以排除？",
    "en": "Which station can you rule out?"
  },
  "ka0256c1f039f": {
    "zh-HK": "匯出判讀卡",
    "en": "Save evidence"
  },
  "k7ef834196aa7": {
    "zh-HK": "我先比較左右次序，再看……",
    "en": "I compared the order first, then…"
  },
  "k5fae6e59b0cc": {
    "zh-HK": "排除理由",
    "en": "Reason"
  },
  "k113390200c1f": {
    "zh-HK": "維港取景冊",
    "en": "Harbour views"
  },
  "k507e3bfdf913": {
    "zh-HK": "輸入題號",
    "en": "Enter code"
  },
  "kaa412206a532": {
    "zh-HK": "題圖",
    "en": "TARGET"
  },
  "k4d4f4224b252": {
    "zh-HK": "左為題圖 · 拖動分界",
    "en": "Target left · Drag divider"
  },
  "kc97cbe3779c9": {
    "zh-HK": "機位 ",
    "en": "CAM "
  },
  "k503b077923c5": {
    "zh-HK": "夾角 ",
    "en": "Gap "
  },
  "k2f99d2e092ef": {
    "zh-HK": "兩個標記已在取景範圍內。",
    "en": "Both markers are in frame."
  },
  "kcb31ee91e1c4": {
    "zh-HK": "選兩個不同地標，並把它們的頂部移入畫面。",
    "en": "Choose different landmarks. Fit both tops inside the frame."
  },
  "k8bd64e0afcd6": {
    "zh-HK": "把題號交給同學",
    "en": "Give this code to a partner"
  },
  "kd1a558df4a09": {
    "zh-HK": "題號",
    "en": "Code"
  },
  "k617ca4a0f785": {
    "zh-HK": "在另一部裝置開啟「取景冊」，按「輸入題號」。亦可在這裏交給下一位同學。",
    "en": "Use Enter code in the album on another device, or hand over this one."
  },
  "kd48a9fbd98d5": {
    "zh-HK": "交給同學挑戰",
    "en": "Pass to a partner"
  },
  "kac150f0d638b": {
    "zh-HK": "輸入題號",
    "en": "Enter a code"
  },
  "k39f665995d3f": {
    "zh-HK": "開始",
    "en": "Start"
  },
  "k90be09c4f8fd": {
    "zh-HK": "請核對完整題號及兩個地標。",
    "en": "Check the code and the two landmarks."
  },
  "k992c5a61cf8e": {
    "zh-HK": "請先把兩個地標移入畫面。",
    "en": "Move both landmarks into frame first."
  },
  "kc6341bed543e": {
    "zh-HK": "重建這個鏡頭",
    "en": "Recreate this view"
  },
  "k922065fd0790": {
    "zh-HK": "攝影師的視線",
    "en": "Lines of sight"
  },
  "k03942df9e87f": {
    "zh-HK": "任務",
    "en": "Task"
  },
  "k83710dc050eb": {
    "zh-HK": "哪兩條視線能夠重建這幅圖？在取景冊輸入題號，再試着排除一個機位。",
    "en": "Enter this code. Recreate the lines of sight and rule out one station."
  },
  "k1242ef5217cf": {
    "zh-HK": "判讀",
    "en": "Comparison"
  },
  "k67feef4d2d36": {
    "zh-HK": "尚未核對",
    "en": "Unchecked"
  },
  "kd6feaba0f97b": {
    "zh-HK": "地標夾角",
    "en": "Angles"
  },
  "kc6f3c95953b8": {
    "zh-HK": "題圖 ",
    "en": "Target "
  },
  "kaf2de1b7ace8": {
    "zh-HK": "我的鏡頭 ",
    "en": "My view "
  },
  "k74a95a345ee3": {
    "zh-HK": "排除理由",
    "en": "My evidence"
  },
  "k448deccb70c3": {
    "zh-HK": "示意模型，機位及光影為虛擬設定，並非實地拍攝。",
    "en": "Modelled viewpoints and lighting. This is a simulation."
  },
  "k8cc7c045eb88": {
    "zh-HK": "在維港模型重建取景位置。比較兩個地標的左右次序、夾角和畫面高度。",
    "en": "Reconstruct a harbour view using order, angular separation and height in the frame."
  },
  "kab7ea7d9900a": {
    "zh-HK": "選點",
    "en": "Choose a station"
  },
  "kb310c6b38f1a": {
    "zh-HK": "先看題圖，再在俯視圖選擇 A 至 F。看兩條視線之間的夾角，試排除一個機位。",
    "en": "Read the target, then choose A to F in the plan. Use the angle between the rays to eliminate one station."
  },
  "k341b2fd6ebb7": {
    "zh-HK": "對準",
    "en": "Align"
  },
  "k1c1c422a3f68": {
    "zh-HK": "按「對準 1」匹配第一個地標的水平位置，觀察第二個地標仍相差多遠。轉鏡不會改變兩個地標相對機位的夾角。",
    "en": "Use Aim at 1 to align the first landmark horizontally. Inspect the second. Panning alone preserves the angle between their rays."
  },
  "k4740e749290d": {
    "zh-HK": "質疑",
    "en": "Question"
  },
  "kcb34b66a5de6": {
    "zh-HK": "疊圖並拖動分界。同時符合兩個地標的機位可能多於一個。換一個地標出題，看看有否改善。",
    "en": "Drag the comparison divider. More than one station may fit the two markers. Create a challenge using another landmark."
  },
  "kc366752edadd": {
    "zh-HK": "如何判定吻合？",
    "en": "What counts as a match?"
  },
  "k68ff96ae7b89": {
    "zh-HK": "按方格方位和針孔投影計算。固定水平視角及相機高度。兩個標記的水平偏差各小於畫寬 3%，垂直偏差各小於畫寬 2.2%，並落在可見範圍，才算吻合。核對時同時檢查其他機位。",
    "en": "The lens and camera height are fixed. Each visible point must be within 3% of image width horizontally and 2.2% of width vertically under a pinhole projection. Other stations are checked too."
  },
  "k7f5262bafe4d": {
    "zh-HK": "地標以香港方格網座標為基礎，建築外觀、光影、船隻及機位均經簡化。線索是兩個模型標記的位置，不以插畫遮擋作實景證據。沒有取得相片或裝置位置。",
    "en": "Based on HK Grid positions. Building shapes, lighting, vessels and virtual stations are illustrative. The evidence consists of two projected markers. This does not identify real photos or track devices."
  },
  "k77e915dc7217": {
    "zh-HK": "重建鏡頭",
    "en": "Recreate"
  },
  "k84308fcfa60d": {
    "zh-HK": "取景冊",
    "en": "Album"
  },
  "k09266fee8a03": {
    "zh-HK": "我來出題",
    "en": "Create"
  }
}
