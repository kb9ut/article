// 改善前: アイコンクリック → 選択タブの URL を集める → 「今見ているページ」に
// スクリプトを注入して、そのページの中で navigator.clipboard.writeText する。
// ページの中で動かすので、ページ(ドメイン)へのアクセス権が絡んでくる。
chrome.action.onClicked.addListener(async (tab) => {
  const tabs = await chrome.tabs.query({ highlighted: true, currentWindow: true })
  const text = tabs.map((t) => `${t.title}\n${t.url}`).join('\n\n')
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: (t) => navigator.clipboard.writeText(t),
    args: [text],
  })
})
