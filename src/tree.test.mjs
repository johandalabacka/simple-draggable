import { test } from 'node:test'
import assert from 'node:assert/strict'
import { canMove, moveNode } from './tree.ts'

const leaf = (data) => ({ parent: false, data })
const folder = (data, children = []) => ({ parent: true, data, children })

test('moves a node into a later sibling without mutating the original tree', () => {
  const nodes = [folder('a'), folder('b', [leaf('c')])]
  assert.deepEqual(moveNode(nodes, [0], [1]), [folder('b', [leaf('c'), folder('a')])])
  assert.deepEqual(nodes, [folder('a'), folder('b', [leaf('c')])])
})

test('moves nested parent nodes to the root and nodes between nested parents', () => {
  const nodes = [folder('a', [folder('item'), folder('b')]), folder('c')]
  assert.deepEqual(moveNode(nodes, [0, 0], [], 1), [
    folder('a', [folder('b')]), folder('item'), folder('c'),
  ])
  assert.deepEqual(moveNode(nodes, [0, 0], [0, 1]), [
    folder('a', [folder('b', [folder('item')])]), folder('c'),
  ])
})

test('reorders children in both directions and inserts between different parents', () => {
  const nodes = [folder('a', [leaf('one'), leaf('two'), leaf('three')]), folder('b', [leaf('four')])]
  assert.deepEqual(moveNode(nodes, [0, 0], [0], 3), [
    folder('a', [leaf('two'), leaf('three'), leaf('one')]), folder('b', [leaf('four')]),
  ])
  assert.deepEqual(moveNode(nodes, [0, 2], [0], 0), [
    folder('a', [leaf('three'), leaf('one'), leaf('two')]), folder('b', [leaf('four')]),
  ])
  assert.deepEqual(moveNode(nodes, [0, 1], [1], 0), [
    folder('a', [leaf('one'), leaf('three')]), folder('b', [leaf('two'), leaf('four')]),
  ])
  assert.deepEqual(moveNode(nodes, [0], [], 2), [
    folder('b', [leaf('four')]), folder('a', [leaf('one'), leaf('two'), leaf('three')]),
  ])
  assert.deepEqual(moveNode([folder('a'), folder('b', [leaf('x')])], [0], [1], 0), [
    folder('b', [folder('a'), leaf('x')]),
  ])
})

test('rejects moving leaves to the root, including root insertion positions', () => {
  const nodes = [folder('a', [leaf('item')])]
  for (const index of [undefined, 0, 1]) {
    assert.equal(canMove(nodes, [0, 0], [], index), false)
    assert.equal(moveNode(nodes, [0, 0], [], index), nodes)
  }
})

test('rejects invalid moves, leaves, and self or descendant targets', () => {
  const nodes = [folder('a', [folder('b')]), leaf('c')]
  for (const [source, target] of [
    [[0], [0]],
    [[0], [0, 0]],
    [[0], [1]],
    [[4], []],
    [[1], [4]],
    [[], []],
  ]) {
    assert.equal(canMove(nodes, source, target), false)
    assert.equal(moveNode(nodes, source, target), nodes)
  }
  assert.equal(canMove(nodes, [0, 0], [], -1), false)
  assert.equal(canMove(nodes, [0, 0], [], 3), false)
})
