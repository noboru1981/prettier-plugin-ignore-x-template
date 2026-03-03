# prettier-plugin-ignore-x-template

`<script type="text/x-template">...</script>` の内側を HTML として整形する Prettier プラグインです。

## Install

```bash
npm i -D prettier prettier-plugin-ignore-x-template
```

## Usage

`.prettierrc` に parser override を追加してください。

```json
{
  "plugins": ["prettier-plugin-ignore-x-template"],
  "overrides": [
    {
      "files": "*.html",
      "options": {
        "parser": "x-template-html"
      }
    }
  ]
}
```

プラグイン本体は `./src/index.mjs` です。

## Test

```bash
npm test
```

## Scope

- 対象は `type="text/x-template"` を持つ `script` タグのみです。
- 整形範囲は対象 `script` の開始タグから終了タグまでで、内側のテキストを HTML として整形します。
