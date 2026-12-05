---
title: "brew upgrade を launchd で毎日自動実行する"
emoji: "🍺"
type: "tech"
topics: ["homebrew", "macos", "launchd", "security", "shell"]
published: true
---

## 前提

- 2026-12-05 時点の情報
- Homebrew 7.0.0 以降（`brew vulns` を使うため）
- macOS（launchd を使用）

## やりたいこと

何もしないと、パッケージを更新する方法は手動で `brew upgrade` を実行することだけ。
例えば、これを毎朝 9:00 に自動で実行する。

## コマンド

スクリプトを `~/bin/brew-auto-upgrade.sh` に置く（`mkdir -p ~/bin` で作成）。

```sh:brew-auto-upgrade.sh
#!/bin/sh
export HOMEBREW_NO_ASK=1  # Homebrew 6.0 以降の確認プロンプトを無効化
BREW=/opt/homebrew/bin/brew  # Intel Mac は /usr/local/bin/brew
"$BREW" update && "$BREW" upgrade --formula && "$BREW" cleanup
"$BREW" vulns --severity=high || true  # 既知の脆弱性をログに残す
```

`--formula` で cask を対象から外している。
pkg 形式の cask は sudo を求められることがあり、自動実行に向かないため。

plist を作る。
`$HOME` はシェルが展開するので、ユーザー名の置き換えは不要。

```sh
cat > ~/Library/LaunchAgents/local.brew-auto-upgrade.plist <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>local.brew-auto-upgrade</string>
  <key>ProgramArguments</key>
  <array>
    <string>/bin/sh</string>
    <string>$HOME/bin/brew-auto-upgrade.sh</string>
  </array>
  <key>StartCalendarInterval</key>
  <dict>
    <key>Hour</key>
    <integer>9</integer>
    <key>Minute</key>
    <integer>0</integer>
  </dict>
  <key>StandardOutPath</key>
  <string>$HOME/Library/Logs/brew-auto-upgrade.log</string>
  <key>StandardErrorPath</key>
  <string>$HOME/Library/Logs/brew-auto-upgrade.log</string>
</dict>
</plist>
EOF
```

登録して、すぐ 1 回実行して試す。

```sh
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/local.brew-auto-upgrade.plist
launchctl kickstart -k gui/$(id -u)/local.brew-auto-upgrade
tail ~/Library/Logs/brew-auto-upgrade.log
```

macOS 13 以降では、初回の登録時に「バックグラウンド項目が追加されました」という通知が出ることがある。
システム設定の「ログイン項目」にある「バックグラウンドでの実行を許可」で、該当の項目がオンになっているか確認する。
オフだと実行されないことがある。

指定時刻にスリープしていた場合は、復帰後に実行される。

## アップデートしたくないものがある場合

`brew pin` で固定すると、`brew upgrade` の対象から外れる。
python や node は、バージョンが上がると仮想環境やネイティブモジュールが動かなくなることがある。
そのため、固定する例が多い。

```sh
brew list --versions python node   # 入っているバージョンを確認
brew pin python
brew pin node
brew list --pinned                 # 固定中の一覧
brew unpin node                    # 解除する
```

`node@22` や `python@3.13` のようにバージョン付きの formula を入れる方法もある。
そのバージョンの範囲でしか上がらないので、pin は不要。

cask は上のスクリプトでは自動更新されない。
更新したいときは `brew upgrade --cask` を手動で実行する。

## 脆弱性が検知されたら

ログに脆弱性が出た場合、対応できる場合とできない場合がある。
修正版が出ていれば、`brew upgrade` で解消できる。
まだ出ていなければ、修正版を待つしかない。
使っていないものは、`brew uninstall` で削除することも検討する。

:::details 脆弱性の詳細を調べる方法
ログに出た ID（`CVE-...` や `OSV-...`）とパッケージ名を手がかりに調べる。

```sh
brew vulns --max-summary=500 <formula>   # 要約を長く表示（デフォルトは 60 文字）
brew vulns --json <formula>              # 詳細を JSON で出力
brew info <formula>                      # バージョン、ホームページ
brew uses --installed <formula>          # これに依存している他のパッケージ
```

- ID を [OSV.dev](https://osv.dev/) や [NVD](https://nvd.nist.gov/) で検索すると、影響を受けるバージョンや参考リンクが読める。
- `Fixed in:` に出るのはコミットのハッシュで、リリース済みのバージョンとは限らない。
- `brew info` に出る公式サイトや GitHub で、リリースノートや issue を確認する。
- 他のパッケージに依存されていると、`brew uninstall` で削除できないことがある。`brew uses --installed` で確認する。
:::

## 参考

- [brew(1) マニュアル](https://docs.brew.sh/Manpage)
- [Homebrew 7.0.0 リリースノート](https://brew.sh/2026/09/13/homebrew-7.0.0/)
- [Homebrew Vulnerability Scanning and Patch Management](https://docs.brew.sh/Homebrew-Vulnerability-Management)
