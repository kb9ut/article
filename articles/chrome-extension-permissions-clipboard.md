---
title: "タブURLコピー拡張を作ったら「サイトへのアクセス許可」が出た話と、拡張機能の権限の整理"
emoji: "🧩"
type: "tech"
topics: ["chrome", "chromeextension", "javascript", "manifestv3", "security"]
published: false
---

<!--
下書きメモ（公開前に消す）
- TODO: 実際に出たダイアログ/表示のスクショを images/ に置いて差し込む
- TODO: 「起きたこと」の文言を実体験に合わせて直す（どの画面で、何と表示されたか）
- サンプルコード: samples/copy-tab-urls/v1-before, v2-after
- v2 は headless Chromium (Playwright) で popup を開き「1 件コピーしました」まで動作確認済み（2026-12-10）
-->

## 前提

- 2026-12 時点の情報
- Chrome / Manifest V3
- 作ったもの: 選択中（複数選択含む）タブのタイトルと URL をまとめてクリップボードにコピーする拡張機能

## TL;DR

- 拡張機能まわりの「許可」は **3 層** ある
  1. **API 権限**（`permissions`）: インストール時に警告として出る
  2. **ホスト権限 / サイトアクセス**（`host_permissions`）: ページの中に入り込むための権限。ユーザーがサイト単位で絞れる
  3. **Web プラットフォームの権限**: クリップボードなど、ページ側のルール（フォーカス・ユーザー操作・Permissions Policy）
- 最初の実装は「今見ているページにスクリプトを注入してコピー」していたので、**2 と 3 の両方に引っかかった**
- **コピーは拡張機能自身のページ（popup / offscreen document）でやる**ように変えたら、ホスト権限ごと不要になった

## 起きたこと

<!-- TODO: 実体験ベースで書き直す -->

拡張機能そのものはすぐ書けた。
アイコンを押すと、選択中タブの URL を集めてコピーするだけ。

ところが実際に使うと、特定のドメインで「この拡張機能にサイトへのアクセスを許可しますか」系の表示が出て、コピーできないことがあった。

最初の実装はこう。

```js:v1-before/background.js
chrome.action.onClicked.addListener(async (tab) => {
  const tabs = await chrome.tabs.query({ highlighted: true, currentWindow: true })
  const text = tabs.map((t) => `${t.title}\n${t.url}`).join('\n\n')
  // 今見ているページに入り込んで、その中でコピーする
  await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: (t) => navigator.clipboard.writeText(t),
    args: [text],
  })
})
```

```json:v1-before/manifest.json
{
  "manifest_version": 3,
  "permissions": ["tabs", "scripting"],
  "host_permissions": ["<all_urls>"]
}
```

Service Worker には DOM もフォーカスもないので `navigator.clipboard` が使えない（少なくとも従来は）。
そこで「ページに入り込んでコピーさせる」という回り道をしていた。これが原因。

## 拡張機能の「許可」は 3 層ある

### 1. API 権限（`permissions`）

`chrome.tabs` や `chrome.scripting` などの API を使うための宣言。
一部はインストール時（・更新で増えたとき）に警告として表示される。

| 権限 | 何ができる | 警告 |
| --- | --- | --- |
| `tabs` | 全タブの `url` / `title` / `favIconUrl` を読める | 「閲覧履歴の読み取り」系の警告が出る |
| `activeTab` | ユーザーが拡張を起動した**その瞬間のタブだけ**、一時的にホスト権限相当 | 出ない |
| `scripting` | ページへのスクリプト注入 | 単体では出ないが、注入先のホスト権限が別途必要 |
| `clipboardWrite` | クリップボードへの書き込み | 出る場合がある |
| `offscreen` | 画面に出ない拡張ページ（offscreen document）を作る | 出ない |

:::message
「`tabs` を付けないと `tabs.query` 自体が使えない」わけではない。
`tabs` が無いと、返ってくる Tab オブジェクトから `url` や `title` が抜けるだけ。
:::

### 2. ホスト権限 / サイトアクセス（`host_permissions`）

ページの中身に触る（スクリプト注入、Cookie、リクエストの書き換えなど）ための権限。
`<all_urls>` や `https://example.com/*` のように書く。

ここがユーザーから見える「サイトへのアクセス」の正体。
Chrome では拡張ごとに、ユーザーが次のように絞り込める。

- クリック時のみ
- 特定のサイトのみ
- すべてのサイト

つまり **manifest に `<all_urls>` と書いても、ユーザー（や組織ポリシー）が絞っていれば実行時には持っていない**。
絞られたサイトで `executeScript` すると、許可を求める表示が出たり、失敗したりする。

さらに、ホスト権限があっても入れないページがある。

- `chrome://` で始まるページ、Chrome ウェブストア、他の拡張のページなど
- 組織ポリシー（`runtime_blocked_hosts`）でブロックされたサイト

### 3. Web プラットフォームの権限（クリップボード）

拡張の権限とは別に、**ページ側のルール**がある。
ページに注入したスクリプトは「そのページのコード」として動くので、ページ側のルールに従う。

- `navigator.clipboard.writeText` は **ドキュメントにフォーカスがある**ことが前提
- ユーザー操作（クリック等）の直後であることを求められる場面がある
- サイトが `Permissions-Policy` でクリップボードを制限していれば、そのページでは書けない

アイコンをクリックした瞬間、フォーカスはツールバー側にある。
ページの中で書き込もうとすると、サイトによって成功したり失敗したりする。

## 何が必要で、何が要らないか

「選択タブの URL をコピーする」のに本当に必要なものを分解する。

| やりたいこと | 必要なもの | 要らないもの |
| --- | --- | --- |
| 選択中タブの一覧を取る | `chrome.tabs.query({ highlighted: true })` | — |
| 各タブの URL・タイトルを読む | `tabs`（複数タブなので `activeTab` では足りない） | ホスト権限 |
| クリップボードに書く | 拡張自身のページ + `clipboardWrite` | `scripting`、ホスト権限 |

`activeTab` は「アクティブなタブ 1 つ」にしか効かない。
複数選択したタブの URL を読むには `tabs` が要る、というのがこの拡張のポイント。

逆に、ページの中身には一切触らないので、**ホスト権限は 1 つも要らない**。

## 改善: 拡張自身のページでコピーする

### パターン A: popup でコピーする（今回採用）

popup は拡張自身のページ（`chrome-extension://<id>/popup.html`）。
ユーザーのクリックで開き、フォーカスも持っているので、そのまま `navigator.clipboard` が使える。

```json:v2-after/manifest.json
{
  "manifest_version": 3,
  "name": "Copy Tab URLs (v2)",
  "version": "2.0.0",
  "action": { "default_title": "Copy URLs", "default_popup": "popup.html" },
  "permissions": ["tabs", "clipboardWrite"]
}
```

```js:v2-after/popup.js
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
```

変わったこと。

- `scripting` と `host_permissions` を削除
- どのドメインを開いていても挙動が同じ（`chrome://` ページでもコピーできる）
- 「サイトへのアクセス」の許可を求められなくなった

### パターン B: ショートカットキーなど popup を出したくない場合

`commands`（キーボードショートカット）から実行する場合は popup が開かない。
そのときは **offscreen document** を使う。

```js:background.js
async function copy(text) {
  if (!(await chrome.offscreen.hasDocument())) {
    await chrome.offscreen.createDocument({
      url: 'offscreen.html',
      reasons: [chrome.offscreen.Reason.CLIPBOARD],
      justification: 'Write tab URLs to the clipboard',
    })
  }
  await chrome.runtime.sendMessage({ type: 'copy', text })
}
```

```js:offscreen.js
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type !== 'copy') return
  // offscreen ではフォーカスが取れないため、古典的な execCommand を使うのが定番
  const ta = document.createElement('textarea')
  ta.value = msg.text
  document.body.append(ta)
  ta.select()
  document.execCommand('copy')
  ta.remove()
})
```

manifest には `"offscreen"` と `"clipboardWrite"` を足す。

:::message
Chrome のドキュメントには、新しいバージョン（Chrome 157 以降）では `clipboardWrite` を持つ Service Worker から `navigator.clipboard` で直接書けるようになる旨の記載がある。
<!-- TODO: 公開前に Chrome のリリースノートで確認し、確定情報なら本文に昇格 -->
対応バージョンが確定していれば、offscreen なしで書ける。
:::

## 権限を決めるときのチェックリスト

1. **ページの中身に触る必要があるか？**
   - 無いなら `host_permissions` も `scripting` も付けない
2. **触るのは「ユーザーが今操作したタブ」だけか？**
   - そうなら `activeTab` で足りる。インストール警告も出ない
3. **複数タブの URL / タイトルが要るか？**
   - 要るなら `tabs`（閲覧履歴系の警告が出ることを README / ストア説明に書いておく）
4. **一部のユーザーしか使わない機能か？**
   - `optional_permissions` / `optional_host_permissions` にして、使う瞬間に `chrome.permissions.request()` する
5. **クリップボード・通知などは「どのページで実行されるか」を意識する**
   - 他人のサイトの中で動かすと、そのサイトのルールに従うことになる

## ハマりどころ

- **パッケージ化していない（unpacked）拡張ではインストール時の警告が表示されない**
  - 警告を確認したいときは `chrome://extensions` から「拡張機能をパッケージ化」して入れ直す
- 権限を**増やす**アップデートをすると、既存ユーザー側で拡張が無効化され、再承認を求められることがある
  - 最初から最小権限で出し、増やすときは optional 権限で後から求める方が安全

## まとめ

- 「サイトへのアクセス許可」が出たら、まず **ページの中で何かしようとしていないか** を疑う
- 拡張自身のページ（popup / offscreen）で完結させれば、ホスト権限は要らないことが多い
- 権限は「API 権限」「ホスト権限」「Web の権限」の 3 層に分けて考えると整理しやすい

## 参考

- [activeTab permission - Chrome for Developers](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab)
- [chrome.offscreen - Chrome for Developers](https://developer.chrome.com/docs/extensions/reference/api/offscreen)
- [Offscreen Documents in Manifest V3 - Chrome for Developers](https://developer.chrome.com/blog/Offscreen-Documents-in-Manifest-v3)
- [Declare permissions and warn users - Chrome for Developers](https://developer.chrome.com/docs/extensions/mv2/permission-warnings)
- [activeTab permission - MDN](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/activeTab_permission)
