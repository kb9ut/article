# Copy Tab URLs サンプル

記事 `articles/chrome-extension-permissions-clipboard.md` 用。

- `v1-before/` … ページにスクリプトを注入してコピー（`scripting` + `<all_urls>`）
- `v2-after/` … popup の中でコピー（`tabs` + `clipboardWrite` のみ）

`chrome://extensions` → デベロッパーモード → 「パッケージ化されていない拡張機能を読み込む」で各フォルダを指定。
権限の警告を確認したいときは「拡張機能をパッケージ化」して .crx から入れる（unpacked では警告が出ない）。
