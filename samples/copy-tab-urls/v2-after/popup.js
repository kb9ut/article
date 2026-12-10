// 改善後: 拡張機能自身のページ(popup)の中でコピーする。
// ページにスクリプトを注入しないので host_permissions も scripting も不要。
// popup はユーザーのクリックで開き、フォーカスを持つのでクリップボードに書ける。
const status = document.getElementById('status')
;(async () => {
  try {
    const tabs = await chrome.tabs.query({ highlighted: true, currentWindow: true })
    const text = tabs.map((t) => `${t.title}\n${t.url}`).join('\n\n')
    await navigator.clipboard.writeText(text)
    status.textContent = `${tabs.length} 件コピーしました`
    setTimeout(() => window.close(), 800)
  } catch (e) {
    status.textContent = `コピーに失敗: ${e}`
  }
})()
