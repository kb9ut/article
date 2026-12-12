---
title: "Chrome拡張機能の権限の整理"
emoji: "🧩"
type: "tech"
topics: ["chrome", "chromeextension", "javascript", "manifestv3", "security"]
published: false
---

<!--
下書きメモ（公開前に消す）
- サンプルコード: samples/copy-tab-urls/v1-before, v2-after
-->

## 前提

- 2026-12 時点、Chrome / Manifest V3 の情報

## きっかけ

選択した複数タブのタイトルと URL をまとめてコピーする拡張機能を作ったところ、一部のサイトで「サイトへのアクセス」の許可を求められ、コピーに失敗した。

原因は、コピー処理を**開いているページにスクリプトを注入して**実行していたこと。
コピーを拡張機能自身の popup で行うように変えたら、ホスト権限ごと不要になった。

```diff json:manifest.json
- "permissions": ["tabs", "scripting"],
- "host_permissions": ["<all_urls>"]
+ "permissions": ["tabs", "clipboardWrite"]
```

調べると、拡張機能の「許可」には性質の違う 3 層があった。

## 3 層の許可

| 層 | 何の許可か | 誰が決めるか |
| --- | --- | --- |
| 1. API 権限 | `chrome.*` API を使う | 開発者が宣言し、インストール時にユーザーが承認 |
| 2. ホスト権限 | 特定サイトのページに触る | 開発者が宣言するが、ユーザーが後から絞れる |
| 3. Web の権限 | クリップボードなどの Web API を使う | ブラウザとページ側のルール |

### 1. API 権限（`permissions`）

manifest の `permissions` に書き、`chrome.tabs` などの API を使えるようにする。
権限によってはインストール時に警告が出る。[^declare][^list]

| 権限 | できること | 警告 |
| --- | --- | --- |
| `tabs` | 全タブの `url` / `title` などを読む | 「閲覧履歴の読み取り」 |
| `activeTab` | ユーザーが拡張を起動したタブだけ、一時的にアクセスできる | なし |
| `clipboardWrite` | クリップボードへの書き込み | 「コピーして貼り付けるデータの変更」 |
| `scripting` | ページへのスクリプト注入（別途ホスト権限が必要） | なし |

`activeTab` は起動したタブ 1 つにしか効かない。[^activetab]
複数タブの URL を読むなら `tabs` が要る。

警告が出る権限をアップデートで追加すると、ユーザーが承認するまで拡張機能は無効になる。[^warnings]
使う人が限られる機能は `optional_permissions` にして、使うときに要求する方がよい。

### 2. ホスト権限（`host_permissions`）

`https://example.com/*` や `<all_urls>` のようなパターンで、どのサイトに触れるかを宣言する。
スクリプト注入・Cookie・リクエストの操作などに必要になる。[^declare]

ユーザーは拡張機能ごとに、サイトへのアクセスを次から選べる。[^help]

- クリックされた場合のみ
- 特定のサイト
- すべてのサイト

つまり manifest に `<all_urls>` と書いても、**実行時に許可されているとは限らない**。
今回の「サイトへのアクセス」の表示はこの層から出ていた。

### 3. Web の権限（クリップボードなど）

拡張機能の権限とは別に、Web API 自体のルールがある。
クリップボードへの書き込みには、主に次の条件がある。[^clipboard][^policy]

- HTTPS などのセキュアコンテキストであること
- ユーザー操作の直後であること、または書き込み権限があること
- `Permissions-Policy` で `clipboard-write` が禁止されていないこと

ページに注入したスクリプトは、そのページの DOM の上で動く。[^content]
そのため、サイトごとに条件が変わり、成功したり失敗したりする。

## 権限の決め方

1. ページの中身に触らないなら、`host_permissions` と `scripting` は付けない
2. 起動したタブだけで足りるなら `activeTab` にする（警告が出ない）
3. 処理は popup などの拡張機能自身のページで完結させる

popup を開かずに処理したい場合は offscreen document を使う。
Chrome 157 以降は、`clipboardWrite` を持つ Service Worker から直接書き込めるようになった。[^offscreen]

## まとめ

- 拡張機能の許可は「API 権限」「ホスト権限」「Web の権限」の 3 層に分けて考える
- 「サイトへのアクセス」を求められたら、ページの中で処理していないかを疑う

[^declare]: [Declare permissions - Chrome for Developers](https://developer.chrome.com/docs/extensions/develop/concepts/declare-permissions)
[^list]: [Permissions list - Chrome for Developers](https://developer.chrome.com/docs/extensions/reference/permissions-list)
[^activetab]: [The activeTab permission - Chrome for Developers](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab)
[^warnings]: [Permission warning guidelines - Chrome for Developers](https://developer.chrome.com/docs/extensions/develop/concepts/permission-warnings)
[^help]: [Chrome 拡張機能をインストール、管理する - Chrome ウェブストア ヘルプ](https://support.google.com/chrome_webstore/answer/2664769?hl=ja)
[^clipboard]: [Clipboard API - MDN](https://developer.mozilla.org/ja/docs/Web/API/Clipboard_API)
[^policy]: [Permissions-Policy: clipboard-write - MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Permissions-Policy/clipboard-write)
[^content]: [Content scripts - Chrome for Developers](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts)
[^offscreen]: [chrome.offscreen - Chrome for Developers](https://developer.chrome.com/docs/extensions/reference/api/offscreen)
