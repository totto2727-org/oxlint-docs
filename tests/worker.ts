/// <reference types="@cloudflare/workers-types" />

import { makeWorkerBridge } from '@alchemy.run/cloudflare/Bridge'
import { WorkerEntrypoint } from 'cloudflare:workers'
// oxlint-disable-next-line import/no-relative-parent-imports -- Acceptance wraps the production Worker entry.
import entrypoint from '../src/entry.workers.ts'

// oxlint-disable-next-line import/no-default-export -- Workerd loads its default Worker entrypoint.
export default makeWorkerBridge(WorkerEntrypoint, {
  entrypoint,
  stack: { name: 'oxlint-docs-acceptance', stage: 'test' },
})
