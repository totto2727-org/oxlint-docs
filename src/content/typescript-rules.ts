import type { RuleArticle } from './rule-article.ts'

// oxlint-disable-next-line rules/no-readonly -- Preserve the public immutable article contract.
export const typescriptRuleArticles: readonly RuleArticle[] = [
  {
    name: 'consistent-import-extension',
    group: 'TypeScript',
    purpose: [
      'Normalize code-module import extensions for your runtime.',
      '実行環境に合わせてコードモジュールの拡張子を統一します。',
    ],
    details: [
      'The rule checks relative paths and # subpath aliases containing a slash in static imports, re-exports and literal dynamic imports. In ts mode, .js/.jsx become .ts/.tsx, .mjs becomes .mts and .cjs becomes .cts. In js mode, .js/.jsx/.ts/.tsx become .js, .mjs/.mts become .mjs and .cjs/.cts become .cjs. Use [require-import-extension](/rules/require-import-extension) for missing extensions. The rule ignores asset extensions, bare packages and absolute paths. Fixes preserve query strings, fragments and quotes. Slashless aliases such as #utils are outside its scope.',
      '相対パスと / を含む # サブパスの静的 import、再 export、文字列の動的 import を検査します。ts モードは .js/.jsx を .ts/.tsx、.mjs を .mts、.cjs を .cts に変換します。js モードは .js/.jsx/.ts/.tsx を .js、.mjs/.mts を .mjs、.cjs/.cts を .cjs に変換します。拡張子なしは [require-import-extension](/rules/require-import-extension) で検査します。アセット拡張子、パッケージ名、絶対パスは対象外です。修正はクエリ、フラグメント、引用符を保持します。#utils など / のないエイリアスは対象外です。',
    ],
    invalid: "import { foo } from './foo.js'",
    valid: "import { foo } from './foo.ts'",
    fixable: true,
    options: [
      '`{ mode: "ts" }` is the default. Use `{ mode: "js" }` for emitted JavaScript. Example: `["error", { "mode": "js" }]`. The import examples below use ts mode. Check runtime module resolution before applying fixes.',
      '既定は `{ mode: "ts" }` です。JavaScript 出力には `{ mode: "js" }` を使います。例: `["error", { "mode": "js" }]`。以下は ts モードです。修正前に実行時のモジュール解決を確認してください。',
    ],
  },
  {
    name: 'require-import-extension',
    group: 'TypeScript',
    purpose: [
      'Require explicit extensions without guessing module resolution.',
      'モジュール解決を推測せず明示的な拡張子を要求します。',
    ],
    details: [
      'The rule reports missing extensions in relative paths and # aliases containing a slash, including directory paths. It checks static imports, re-exports and literal dynamic imports. The rule cannot choose .ts, .tsx or an index filename and provides no fix. It ignores bare packages, absolute paths and slashless aliases such as #utils. It allows explicit asset extensions. Use [consistent-import-extension](/rules/consistent-import-extension) to normalize extensions.',
      '相対パスと / を含む # エイリアスの拡張子なしを、ディレクトリ指定も含めて報告します。静的 import、再 export、文字列の動的 import が対象です。.ts、.tsx、index ファイルを選べないため自動修正しません。パッケージ名、絶対パス、#utils など / のないエイリアスは対象外です。明示的なアセット拡張子は許可します。拡張子の統一には [consistent-import-extension](/rules/consistent-import-extension) を使います。',
    ],
    invalid: "import { foo } from './foo'",
    valid: "import { foo } from './foo.ts'",
  },
  {
    name: 'effect-tracing',
    group: 'Effect',
    options: [
      'Set `["error", "application"]` or `["error", "library"]`. The application and library presets set their respective modes. The shared preset leaves the mode unset. Without a mode, only the `Effect.gen` check runs.',
      '`["error", "application"]` または `["error", "library"]` を指定します。application と library の各プリセットは対応するモードを設定します。共通プリセットではモードを設定しません。未指定では `Effect.gen` のみを検査します。',
    ],
    purpose: ['Keep tracing in the application.', 'トレースをアプリケーション側に集約します。'],
    details: [
      'Keep `Effect.gen` generator callbacks anonymous in every mode. Applications use `Effect.fn`. The application mode reports `Effect.fnUntraced` and `Effect.fnUntracedEager`. Libraries use `Effect.fnUntraced`. The library mode reports `Effect.withSpan` and `Effect.withSpanScoped`.',
      'どのモードでも `Effect.gen` のジェネレーターコールバックは無名にします。アプリケーションでは `fnUntraced` や `fnUntracedEager` の代わりに `Effect.fn` を使います。ライブラリーでは `fn` の代わりに `fnUntraced` を使い、`withSpan` と `withSpanScoped` はアプリケーションに任せます。',
    ],
    invalid: "import { Effect } from 'effect'\nEffect.gen(function* load() {})",
    valid: "import { Effect } from 'effect'\nEffect.gen(function* () {})",
  },
  {
    name: 'no-eslint-disable-comments',
    group: 'TypeScript',
    purpose: [
      'Use Oxlint suppression directives instead of ESLint directives.',
      'ESLint ではなく Oxlint の抑制コメントを使います。',
    ],
    details: [
      'The rule detects eslint-disable, eslint-disable-line and eslint-disable-next-line in line and block comments. The automatic fix preserves the rule list and reason for next-line directives. Move wider exceptions to the individual diagnostic lines. To require a reason for each suppression, also enable [require-disable-reason](/rules/require-disable-reason).',
      '行・ブロックコメントの eslint-disable、eslint-disable-line、eslint-disable-next-line を検出します。next-line の自動修正はルール一覧と理由を保持します。範囲指定は該当する診断行の直前に移してください。各抑制に理由を必須にするには、[require-disable-reason](/rules/require-disable-reason) も有効にします。',
    ],
    invalid: '// eslint-disable-next-line no-console\nconsole.log(1)',
    valid: '// oxlint-disable-next-line no-console -- boundary logging\nconsole.log(1)',
    fixable: true,
  },
  {
    name: 'no-jsx-script-tag',
    group: 'TypeScript',
    purpose: ['Avoid native script elements in JSX.', 'JSX のネイティブ script 要素を禁止します。'],
    details: [
      'The rule reports lowercase `<script>` JSX elements. It allows components such as `<Script>`. Use your framework’s script integration.',
      '小文字の `<script>` JSX 要素を報告します。`<Script>` などのコンポーネントは許可します。フレームワークの script 統合を使ってください。',
    ],
    invalid: 'const el = <script>alert(1)</script>',
    valid: 'const el = <Script />',
  },
  {
    name: 'no-let',
    group: 'TypeScript',
    purpose: ['Use const bindings instead of let.', 'let ではなく const を使います。'],
    details: [
      'The rule reports each `let` declaration once. It ignores `var`. If you reassign a variable, refactor the code or give a reason for an exception.',
      '`let` 宣言ごとに1回報告します。`var` は対象外です。再代入する変数がある場合は、コードを書き換えるか、例外の理由を書いてください。',
    ],
    invalid: 'let x = 1',
    valid: 'const x = 1',
  },
  {
    name: 'no-redundant-alias',
    group: 'TypeScript',
    purpose: [
      'Avoid aliases that only rename an existing value or type.',
      '既存の値や型を単に改名する別名を避けます。',
    ],
    details: [
      'The rule reports plain type-reference aliases without type parameters or arguments. It also reports exported variables whose identifier initializer only renames a value. Local variables and type transformations are outside its scope. Re-export values directly. Give a suppression reason for aliases at an application boundary.',
      '型パラメーターや型引数のない単純な型参照エイリアスを報告します。識別子で初期化して値を改名する export 変数も対象です。ローカル変数と型変換は対象外です。値は直接再 export してください。アプリケーション境界の別名には抑制理由を付けます。',
    ],
    invalid: 'type SentEmail = SendParams\nexport const sentEmail = sendParams',
    valid: "export { sendParams as sentEmail } from './send.ts'\ntype SentEmail = { id: string }",
  },
  {
    name: 'no-string-style',
    group: 'TypeScript',
    purpose: [
      'Use JSX object styles instead of string styles.',
      'JSX の style には文字列ではなくオブジェクトを使います。',
    ],
    details: [
      'The rule reports literal string JSX style attributes, such as style="color:red". The rule does not check strings inside braces or string variables. It allows object expressions and does not validate CSS properties.',
      'style="color:red" のような文字列リテラルの JSX style 属性を報告します。波括弧内の文字列や文字列変数は検査しません。オブジェクト式は許可し、CSS プロパティの妥当性は検査しません。',
    ],
    invalid: "const el = <div style='color: red' />",
    valid: "const el = <div style={{ color: 'red' }} />",
  },
  {
    name: 'require-disable-next-line',
    group: 'TypeScript',
    purpose: ['Limit each Oxlint exception to the following line.', 'Oxlint の例外を直後の1行に限定します。'],
    details: [
      'Place a reasoned oxlint-disable-next-line comment above the diagnostic. Remove the old directive, run lint, and add an exception only where the reported code needs one. The shared presets also check ESLint directives and missing reasons.',
      '既存の範囲指定を外して lint を実行し、例外が必要な診断行の直前に、規則名と理由を付けた oxlint-disable-next-line を置きます。共有プリセットは ESLint 形式と理由の欠落も検査します。',
    ],
    invalid: 'console.log(event) // oxlint-disable-line no-console -- The CLI emits the requested event.',
    valid: '// oxlint-disable-next-line no-console -- The CLI emits the requested event.\nconsole.log(event)',
  },
  {
    name: 'require-disable-reason',
    group: 'TypeScript',
    purpose: ['Require a reason for each Oxlint suppression.', 'Oxlint の抑制に例外の理由を必須とします。'],
    details: [
      'The rule requires a non-empty reason after -- in oxlint-disable, oxlint-disable-line and oxlint-disable-next-line comments. A rule list alone does not satisfy the rule. Write the reason yourself.',
      'oxlint-disable、oxlint-disable-line、oxlint-disable-next-line に -- の後の空でない理由を要求します。ルール一覧だけでは不十分です。理由は自分で書いてください。',
    ],
    invalid: '// oxlint-disable-next-line no-fetch\nfetch("x")',
    valid: '// oxlint-disable-next-line no-fetch -- external API boundary\nfetch("x")',
  },
  {
    name: 'no-empty-object',
    group: 'TypeScript',
    purpose: [
      'Model absence explicitly instead of empty object literals.',
      '空オブジェクトリテラルではなく不在を明示的に表現します。',
    ],
    details: [
      'Reports empty object expressions `{}`. Prefer `undefined`, optional parameters, or a discriminated union to represent absence. If a host or protocol requires an empty object literal, disable this rule on that line with a reason.',
      '空のオブジェクト式 `{}` を報告します。不在の表現には `undefined`、省略可能パラメーター、または判別共用体を使ってください。ホストやプロトコルが空オブジェクトリテラルを要求する場合は、その行で理由付きで抑制します。',
    ],
    invalid: 'const options = {}',
    valid: 'const options: Options | undefined = undefined',
  },
  {
    name: 'no-index-filename',
    group: 'TypeScript',
    purpose: ['Give modules descriptive filenames.', 'モジュールの内容が分かるファイル名を使います。'],
    details: [
      'Checks the basename, not the source text. Only `index.ts` and `index.tsx` are reported. Rename the file and update its importers.',
      'ソース本文ではなくファイル名を検査します。`index.ts` と `index.tsx` だけを報告します。ファイル名を変え、参照元の import を更新してください。',
    ],
    invalid: '// Filename: src/feature/index.ts\nexport const feature = true',
    valid: '// Filename: src/feature.ts\nexport const feature = true',
  },
  {
    name: 'no-local-export-list',
    group: 'TypeScript',
    purpose: ['Export bindings at their declarations.', '宣言箇所でバインディングを export します。'],
    details: [
      'Reports nonempty export lists without `from`, including type exports and previously imported bindings. Use `export` on local declarations or re-export directly from another module. Empty `export {}` is allowed.',
      '型や import 済みのバインディングも含め、`from` のない空でない export リストを報告します。ローカル宣言に `export` を付けるか、別モジュールから直接再 export します。空の `export {}` は許可します。',
    ],
    invalid: 'const limit = 10\nexport { limit }',
    valid: 'export const limit = 10',
  },
  {
    name: 'require-effect-vitest',
    group: 'TypeScript',
    purpose: [
      'Import Vitest test helpers from `@effect/vitest`.',
      'Vitest のテストヘルパーを `@effect/vitest` から import します。',
    ],
    details: [
      'Reports static imports, re-exports, and dynamic imports from `vitest` and `vite-plus/test`. Use `@effect/vitest` so Effect and plain tests share one test runner entry point. When Vitest requires importing `vi` directly for hoisting, disable this rule on that line with a reason.',
      '`vitest` と `vite-plus/test` からの静的 import、再 export、動的 import を報告します。Effect テストと通常テストで統一された入口を使うため `@effect/vitest` を使ってください。Vitest のモック巻き上げのため `vi` の直接 import が必要な場合は、その行で理由付きで抑制します。',
    ],
    invalid: "import { describe, expect, test } from 'vitest'",
    valid: "import { describe, expect, test } from '@effect/vitest'",
  },
  {
    name: 'require-vitest-hooks',
    group: 'TypeScript',
    purpose: ['Run shared test setup and cleanup in hooks.', 'テスト共通の準備と後片付けをフックで実行します。'],
    details: [
      'Checks standalone expressions at test module scope and in suite callback blocks. Recognizes imports from `vitest`, `vite-plus/test`, and `@effect/vitest`. Test, suite, hook, and mock registrations are allowed. Keep per-test values inside tests.',
      'テストモジュールの直下とスイートコールバックのブロック内で、単独の式を検査します。`vitest`、`vite-plus/test`、`@effect/vitest` の import を認識します。テスト、スイート、フック、モックの登録は許可します。テストごとの値はテスト内に置きます。',
    ],
    invalid: "import { test } from 'vitest'\nresetDb()\ntest('reads data', run)",
    valid: "import { beforeEach, test } from 'vitest'\nbeforeEach(resetDb)\ntest('reads data', run)",
  },
]
