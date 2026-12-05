import { Schema } from 'effect'

const heading = Schema.Struct({ id: Schema.String, title: Schema.String })
const metadata = Schema.Struct({
  description: Schema.String,
  group: Schema.optional(Schema.String),
  headings: Schema.Array(heading),
  section: Schema.Literals(['Getting started', 'Presets', 'Rules']),
  slug: Schema.String,
  title: Schema.String,
})

export type DocPage = typeof metadata.Type
