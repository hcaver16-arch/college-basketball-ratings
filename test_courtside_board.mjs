// Run with node --test test_courtside_board.mjs. No browser data is read.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {test} from 'node:test'

const js = await readFile(new URL('./courtside_ui/board.js',import.meta.url),'utf8')
const source = js + '\nexport {schoolIds, schoolKey, gameKey}'
const {schoolIds,schoolKey,gameKey} = await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))

test('school hearts are shared, deduplicated and removable in either division',()=>{
  const saved = schoolIds(['mens-2641','womens-2641','2641','66','bad-value',null])
  assert.deepEqual(saved,['2641','66'])
  const men = {id:'2641', division:'mens'}
  const women = {id:'2641', division:'womens'}
  assert.equal(schoolKey(men.id),schoolKey(women.id))
  assert.deepEqual(saved.filter(k=>k!==schoolKey(women.id)),['66'])
})

test('a game star cannot cross divisions',()=>{
  assert.notEqual(gameKey('womens','100'),gameKey('mens','100'))
})
