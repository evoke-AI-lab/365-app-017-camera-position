import { $, $$, tx, en, esc, btn, icon, modal, listen, cleanup } from '../shared/ui.js'
import { tr, calculate, preset } from './lesson-tools.js'
import { paths, chapters, catalog, active, samples } from './book.js'
import { makeTour } from '../../../tour.mjs'

const groupTitle=k=>({
  micro:tx('微觀','Micro'),macro:tx('宏觀','Macro'),electives:tx('選修','Electives')
})[k]
const title=k=>(k==='X'?tx('選修一','Option 1'):k==='Y'?tx('選修二','Option 2'):k)+' · '+tr(en())(chapters[k])
const keywords={
 adas:'AD-AS AD–AS AD AS SRAS LRAS 長期調整 產出差距 充分就業',gap:'AD-AS 產出差距 通縮缺口 通脹缺口',
 credit:'貨幣乘數 銀行乘數 money multiplier 信貸創造 信貸收縮 派生存款 money creation deposit contraction',
 rounds:'信貸收縮 派生存款 bank money contraction',institutions:'三級制 三級銀行制 兩級制 商業銀行 banking tiers',
 current:'BOP balance of payments 國際收支',balances:'BOP balance of payments 整體國際收支',
 hkcurrent:'BOP Hong Kong balance of payments 國際收支',money:'貨幣的功能 貨幣功能 functions of money',
 real:'名義GDP 名義本地生產總值 nominal GDP real GDP',property:'私人產權 私有產權 private property rights',
 extremes:'unitary elastic unit elasticity perfectly inelastic perfectly elastic 單一彈性 完全無彈性 完全彈性',
 ration:'資源調配 資源配置 配給功能 分配功能 配給機制 rationing allocative function',exchange:'法定貶值 法定升值',
 monopoly:'MR MC AR marginal revenue marginal cost',base:'MB monetary base 貨幣基礎',aggregates:'M1 M2 M3',
 indices:'本地生產總值內含平減物價指數 GDP 平減指數 GDP平減指數 內含平減物價指數 GDP deflator consumer price index',
 coverage:'GDP 本地生產總值 設算租值 gross domestic product imputed rent',valueadded:'GDP double counting 重複計算 增加價值',
 opportunity:'沉沒成本 沉沒代價 sunk cost',structure:'尋價者 覓價者 受價者 price taker price searcher',external:'externality externalities',
 ppc:'production possibility frontier PPC PPF',division:'division of labour',firm:'受價者 供應表 profit maximisation',
 market:'需求量 供應量 沿曲線 均衡 超額需求 超額供應 價格機制 超額供給 供過於求 供不應求 equilibrium excess supply demand',
 elasticity:'unitary elastic 單一彈性 價格彈性 TR 中點 midpoint total revenue 收入 PES PED 需求價格彈性 供應價格彈性 elasticity revenue arc',
 tax:'稅負 稅收承擔 稅項負擔 轉嫁 間接稅 tax burden incidence',
 subsidy:'補貼 津貼分配 subsidy incidence',ceiling:'最高限價 有效上限 shortage',floor:'最低工資 最低限價 有效下限 surplus',
 quota:'折曲供應曲線 數量限制 kinked supply',welfare:'生產者盈餘 消費者盈餘 淨損失 無謂損失 效率損失 CS PS G TSS DWL total social surplus producer consumer deadweight loss'
}
const shorthand={
 ad:'adslope adshift adas fiscal monetary', as:'as adas gap',sras:'as adas fiscal monetary',lras:'as adas',
 tr:'elasticity extremes firm agreements', cs:'welfare monopoly',ps:'welfare monopoly',tss:'welfare monopoly external',
 dwl:'welfare external monopoly quota tax subsidy',mb:'welfare external base',mc:'costs firm welfare external monopoly ppc',
 mr:'monopoly',ar:'monopoly',ap:'marginal',mp:'marginal',tp:'marginal',tc:'costs firm',ac:'costs scale',avc:'costs',
 bop:'current balances hkcurrent',m1:'aggregates base',m2:'aggregates',m3:'aggregates',mv:'quantity',ed:'elasticity extremes factors',
 es:'elasticity extremes factors',ped:'elasticity extremes factors',pes:'elasticity extremes factors',hdi:'hdi dimensions',
 ppc:'ppc',gdp:'coverage expenditure valueadded real gni indices hkdata development hktrade',gni:'gni hdi',cpi:'indices hkdata'
}
const index=new Map()
function corpus(u){
  if(index.has(u.id))return index.get(u.id)
  const words=[u.id,u.chapter,chapters[u.chapter],u.title,u.keyword,keywords[u.id]]
  if(u.controls){
    for(const c of u.controls)words.push(c.label,...(c.options||[]))
    for(const en of [true,false]){
      const d=calculate(u,preset(u),en)
      words.push(...d.head,...d.rows.map(row=>row[0]),...d.claims.map(c=>c.text),d.note,d.question.text,d.question.why,...(d.question.options||[]))
    }
  }
  const text=words.filter(Boolean).join(' ').toLowerCase()
  index.set(u.id,text)
  return text
}
export function matchesStudy(unit,token){
  if(Object.hasOwn(shorthand,token))return shorthand[token].split(' ').includes(unit.id)
  return corpus(unit).includes(token)
}
export function finder(a){
  const id=active(a)?.id||a.mode
  const chapter=catalog.find(u=>u.id===id)?.chapter||'C'
  let path=Object.keys(paths).find(k=>paths[k].includes(chapter))
  const groups=Object.keys(paths).filter(k=>catalog.some(u=>paths[k].includes(u.chapter)))
  const t=tr(en())
  const filter=tx('搜尋課題或關鍵詞','Search all topics')
  modal(tx('經濟學課題','Economics topics'),`<div class="study-directory">
    <div class="study-search"><div role="group" aria-label="${tx('範圍','Scope')}">${groups.map(k=>`<button type="button" data-scope="${k}">${groupTitle(k)}</button>`).join('')}</div>
    <input id="find-study" type="search" maxlength="50" aria-label="${filter}" placeholder="${filter}"></div>
    <div class="study-index"></div>
    <div class="study-topics"></div>
    <p class="study-foot">${tx('各題會保留你的設定和作答。請用「檔案」儲存整份作品。','Each topic retains your settings and answers. Use File to save the whole workbook.')}</p>
    </div>`,true)
  const root=$('.study-directory')
  const search=$('#find-study')
  const render=()=>{
    const term=search.value.trim().toLowerCase()
    const filtered=catalog.filter(unit=>term?[...term.split(/\s+/)].every(token=>
      matchesStudy(unit,token)):paths[path].includes(unit.chapter))
    const sections=Object.keys(chapters).filter(code=>filtered.some(item=>item.chapter===code))
    for(const b of $$('[data-scope]',root))b.setAttribute('aria-pressed',String(!term&&path===b.dataset.scope))
    $('.study-index',root).innerHTML=sections.length>1?sections.map(k=>`<button type="button" data-index="${k}">${esc(title(k))}</button>`).join(''):''
    $('.study-topics',root).innerHTML=sections.map(k=>`<section id="group-${k}"><h3>${esc(title(k))}</h3><div>
      ${filtered.filter(unit=>unit.chapter===k).map(unit=>`<button type="button" class="study-item" data-act="study:${unit.id}" ${unit.id===id?'aria-current="page"':''}><span>${esc(t(unit.title))}</span>${icon('ChevronRight',17)}</button>`).join('')}
      </div></section>`).join('')||`<p>${tx('找不到相符課題，請試用其他關鍵詞。','No matches. Try a different term.')}</p>`
  }
  render()
  search.oninput=render
  root.onclick=e=>{
    const b=e.target.closest('button')
    if(b?.dataset.scope){path=b.dataset.scope;search.value='';render()}
    if(b?.dataset.index){
      const section=$('#group-'+b.dataset.index)
      $('button',section).focus({preventScroll:true})
      section.scrollIntoView({block:'start',behavior:'instant'})
    }
  }
}
export function mountDirectory(a){
  const nav=$('.investigate nav')
  nav.insertAdjacentHTML('beforebegin',`<button type="button" id="studyMenu" data-act="topics" aria-haspopup="dialog" aria-label="${tx('全部課題','All topics')}">
    ${icon('BookOpen',18)}<span>${tx('全部課題','All topics')}</span><b>${tx('課題','All')}</b>${icon('ChevronDown',16)}</button>`)
  if(active(a)){
    for(const b of $$('[aria-current]',nav))b.removeAttribute('aria-current')
    const tab=['extremes','factors'].includes(active(a).id)?$('button[data-act="_tab:elasticity"]',nav):$('#studyMenu')
    tab.setAttribute('aria-current','page')
  }
  if(!active(a)&&a.mode==='elasticity'){
    $('.ec-samples').insertAdjacentHTML('afterbegin',btn('study:extremes',tx('比較五類彈性','Compare all five cases'),'ArrowRight','ec-link-to','id="fiveCases"'))
    $('#side').insertAdjacentHTML('beforeend',`<option value="extremes">${tx('五類彈性','Five cases')}</option>`)
  }
}
let coach,lesson,params
const pair=(z,e)=>({'zh-HK':z,en:e})
const lessonTask=()=>{
  const c=lesson.controls.find(c=>!c.when||c.when(params))
  return {topic:pair(tr()(lesson.title),tr(true)(lesson.title)),target:'#quote',
    coach:[pair(`先改動「${tr()(c.label)}」，觀察數表中哪些數值改變。`,`Change “${tr(true)(c.label)}”. Which figures in the table change?`)],
    doIt:pair('點選一句分析，暫停推演並讀圖。按 × 回到原題，點數表反查。','Play a sentence. Pause to read the diagram. Close with ×, then trace a figure from the table.'),
    explain:pair('展開練習，作答並引用一項數據說明原因，再核對答案。','Open the exercise. Answer with a figure from the display and check your reasoning.')}
}
// Reuse the template's own guided walkthrough. Each lesson supplies a
// scenario-specific first action and the same three physical targets.
export function guide(unit,p){
  lesson=unit;params=p
  function start(){
    if(!coach)coach=makeTour({home:$('#studio'),task:lessonTask,en,esc,page:()=> 'market'})
    for(const tip of $$('.w3-guide:not([hidden])'))$('[data-walk="stop"]',tip)?.click()
    coach.start()
  }
  listen(document,'click',e=>{
    if(!e.target.closest('[data-act="_tutorial"]'))return
    e.preventDefault();e.stopImmediatePropagation();start()
  },{capture:true})
  const own=$('#studyTour')
  listen(own,'click',start)
  cleanup(()=>coach?.stop())
  return start
}
export function activityId(a){
  const u=active(a)
  const number=catalog.filter(n=>n.chapter===u.chapter).findIndex(n=>n.id===u.id)+1
  return (u.chapter==='X'?'1E':u.chapter==='Y'?'2E':u.chapter)+number
}
export function context(a){
  const u=active(a)
  return title(u.chapter)+' · '+activityId(a)
}

const sourcesFor={
 stats:['政府統計處 · 香港統計數字一覽 2026|C&SD · Hong Kong in Figures 2026','https://www.censtatd.gov.hk/en/data/stat_report/product/B1010006/att/B10100062026AN26B0100.pdf'],
 distribution:['政府統計處 · 2021 年香港的住戶收入分布，表 6.1|2021 Population Census · Household income, table 6.1','https://www.census2021.gov.hk/doc/pub/21c-Household-Income.pdf#page=110'],
 bank:['金管局 · 貨幣統計詞彙|HKMA · Monetary statistics glossary','https://www.hkma.gov.hk/media/chi/publications-and-research/quarterly-bulletin/qb202503/Glossary_of_terms.pdf#page=2'],
 licence:['金管局 · 認可機構制度的過渡安排|HKMA · Banking reform and transition','https://www.hkma.gov.hk/eng/news-and-media/press-releases/2026/11/20261118-4/'],
 competition:['香港競爭事務委員會 · 競爭條例|Hong Kong Competition Commission · Competition Ordinance','https://www.compcomm.hk/tc/legislation_guidance/legislation/legislation/comp_ordinance_cap619.html'],
 tax:['稅務局 · 地域來源徵稅原則|Inland Revenue Department · Territorial source','https://www.ird.gov.hk/eng/paf/bus_pft_tsp.htm'],
 trade:['工業貿易署 · 貿易政策|TID · Hong Kong trade policy','https://www.tid.gov.hk/en/our_work/hk_participation_in_ito/hk_trade_policy.html'],
 lers:['金管局 · 聯繫匯率制度|HKMA · Linked Exchange Rate System','https://www.hkma.gov.hk/eng/key-functions/money/linked-exchange-rate-system/'],
 notes:['金管局 · 發行紙幣|HKMA · Notes','https://www.hkma.gov.hk/eng/key-functions/money/hong-kong-currency/notes/'],
 human:['聯合國開發計劃署 · 人類發展指數|UNDP · Human Development Index','https://hdr.undp.org/data-center/human-development-index'],
 hdi:['聯合國開發計劃署 · 2026 年報告，表 1|UNDP · Human Development Report 2026, table 1','https://hdr.undp.org/sites/default/files/2026_HDR/HDR26_Statistical_Annex_HDI_Table.pdf'],
 elasticity:['考評局 · 垂直和水平曲線|HKEAA · Vertical and horizontal curves','https://www.hkeaa.edu.hk/DocLibrary/HKDSE/Subject_Information/econ/PowerPoint-ECON-1120.pdf#page=38']
}
export function chapterHelp(a,original){
  const u=active(a)
  if(!u)return original
  const extras={
    B:['stats'],C:['elasticity'],E:['distribution'],F:['stats'],H:['bank','licence'],I:['tax','lers'],
    J:['stats','trade','lers','notes'],X:['competition'],Y:['human','hdi']
  }[u.chapter]||[]
  const t=tr(en())
  const d=calculate(u,a.book.entries[u.id].params,en())
  const refs=extras.map(n=>[t(sourcesFor[n][0]),sourcesFor[n][1]])
  const page=(en()?{A:3,B:7,C:14,D:21,E:22,F:25,G:29,H:32,I:35,J:39,X:43,Y:46}:
    {A:3,B:6,C:12,D:18,E:18,F:21,G:25,H:27,I:30,J:34,X:37,Y:39})[u.chapter]
  const source=original.sources[0][1].split('#')[0]
  return {...original,intro:context(a)+' · '+t(u.title),
    steps:[
      [tx('改動條件','Change a condition'),tx('選擇或拖動一項設定，保持其餘設定不變。','Change just one setting. Keep all other inputs fixed.')],
      [tx('逐句推演','Play a sentence'),tx('點選分析句，按 1× 改為半速。可用左右箭嘴逐步推演。按 × 返回原題，再點數表或圖形反查。','Select a sentence. Press 1× for half speed or use the arrows to step through. Close with × to inspect the original numbers and diagram.')],
      [tx('說明理由','Explain the result'),d.question.text]
    ],extra:`<h3>${tx('這個例子的假設','About this example')}</h3><p>${esc(d.note)}</p>`,
    sources:[[tx('教育局 · 高中經濟科課程補充文件','EDB · Economics supplementary document'),source+'#page='+page],original.sources[1],...refs]}
}

