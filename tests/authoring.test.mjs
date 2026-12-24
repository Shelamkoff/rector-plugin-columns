import assert from 'node:assert/strict'
import test from 'node:test'
import { JSDOM } from 'jsdom'
import { createEditor } from '@shelamkoff/rector-core'
import { createColumnsPlugin } from '@shelamkoff/rector-plugin-columns'

test('a layout change keeps column contents and identities through undo and redo', t => {
  const { window } = new JSDOM('<main></main>', { url: 'https://example.test/', pretendToBeVisual: true })
  const holder = window.document.querySelector('main')
  const plugin = createColumnsPlugin({ injectStyles: false })
  const block = { id: 'one', type: plugin.type, dataVersion: plugin.schema.currentVersion, data: {
    layout: '1-1', columns: [{ id: 'a', content: '<b>Left</b>' }, { id: 'b', content: 'Right' }],
  } }
  const editor = createEditor({
    holder, plugins: [plugin], injectStyles: false,
    locale: { 'plugin.columns.title': 'Columns' },
    data: { version: '2.0.0', blocks: [block] },
  })
  t.after(() => { editor.destroy(); window.close() })
  const data = () => editor.save().blocks[0].data
  holder.querySelector('button[data-layout="1-1-1"]').click()
  assert.equal(data().columns.length, 3)
  assert.deepEqual(data().columns.slice(0, 2), block.data.columns)
  const third = data().columns[2]
  assert.ok(third.id && !['a', 'b'].includes(third.id))
  assert.equal(third.content, '')
  assert.equal(editor.undo(), true)
  assert.deepEqual(data(), block.data)
  assert.equal(editor.redo(), true)
  assert.equal(data().columns[2].id, third.id)
  assert.equal(holder.querySelector('button[aria-pressed=true]').dataset.layout, '1-1-1')
})
