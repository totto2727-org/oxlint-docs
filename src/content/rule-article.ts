export interface RuleArticle {
  // oxlint-disable-next-line rules/no-readonly -- Preserve the public immutable article contract.
  readonly name: string
  // oxlint-disable-next-line rules/no-readonly -- Preserve the public immutable article contract.
  readonly group: 'TypeScript' | 'Effect'
  // oxlint-disable-next-line rules/no-readonly -- Preserve the public immutable article contract.
  readonly purpose: readonly [string, string]
  // oxlint-disable-next-line rules/no-readonly -- Preserve the public immutable article contract.
  readonly details: readonly [string, string]
  // oxlint-disable-next-line rules/no-readonly -- Preserve the public immutable article contract.
  readonly invalid: string
  // oxlint-disable-next-line rules/no-readonly -- Preserve the public immutable article contract.
  readonly valid: string
  // oxlint-disable-next-line rules/no-readonly -- Preserve the public immutable article contract.
  readonly optIn?: boolean
  // oxlint-disable-next-line rules/no-readonly -- Preserve the public immutable article contract.
  readonly fixable?: boolean
  // oxlint-disable-next-line rules/no-readonly -- Preserve the public immutable article contract.
  readonly options?: readonly [string, string]
}
