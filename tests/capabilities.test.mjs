import assert from 'node:assert/strict'
import test from 'node:test'
import { createColumnsPlugin } from '@shelamkoff/rector-plugin-columns'

test('cutting the middle of one column keeps the other column and the layout in place', () => {
  const { clipboard } = createColumnsPlugin().capabilities
  const data = { layout: '1-1', columns: [
    { id: 'first', content: '<b>Left</b>' }, { id: 'second', content: 'A<i>BC</i>D' },
  ] }
  const result = clipboard.slice(data, {
    field: key => key === 'column:second' ? { before: 'A', selected: '<i>BC</i>', after: 'D' } : null,
  })
  assert.deepEqual(result.parts[0].data.columns, [
    { id: 'first', content: '' }, { id: 'second', content: '<i>BC</i>' },
  ])
  assert.deepEqual(result.remaining, { layout: '1-1', columns: [
    { id: 'first', content: '<b>Left</b>' }, { id: 'second', content: 'AD' },
  ] })
  assert.equal(data.columns[1].content, 'A<i>BC</i>D')
  assert.throws(() => clipboard.slice(data, { field: () => null }), /empty/)
})

test('a range across columns exports one formatted line per column and preserves residual IDs', () => {
  const { selectionSlice } = createColumnsPlugin().capabilities
  const data = { layout: '1-1', columns: [{ id: 'a', content: 'abc' }, { id: 'b', content: 'def' }] }
  const start = { fieldKey: 'column:a', offset: 1 }
  const end = { fieldKey: 'column:b', offset: 2 }
  const context = {
    sliceField(key, range) {
      const field = key === start.fieldKey ? 'abc' : 'def'
      return {
        before: field.slice(0, range.start), selected: field.slice(range.start, range.end),
        after: field.slice(range.end), length: field.length,
      }
    },
  }
  assert.equal(selectionSlice.slice(data, end, start, context), null)
  const { before, selected, after } = selectionSlice.slice(data, start, end, context)
  assert.equal(selected.data.text, 'bc<br>de')
  assert.deepEqual(before.columns, [{ id: 'a', content: 'a' }, { id: 'b', content: '' }])
  assert.deepEqual(after.columns, [{ id: 'a', content: '' }, { id: 'b', content: 'f' }])
})
