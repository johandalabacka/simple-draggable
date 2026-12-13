export type TreeNode<T> =
  | { parent: true; data: T; children: TreeNode<T>[] }
  | { parent: false; data: T }

export function nodeAt<T>(nodes: TreeNode<T>[], path: number[]): TreeNode<T> | undefined {
  let list = nodes
  let node: TreeNode<T> | undefined
  for (const index of path) {
    node = list[index]
    if (!node) return undefined
    list = node.parent ? node.children : []
  }
  return node
}

export function canMove<T>(
  nodes: TreeNode<T>[],
  source: number[],
  target: number[],
  index?: number,
): boolean {
  const moving = nodeAt(nodes, source)
  if (!source.length || !moving) return false
  const parent = target.length ? nodeAt(nodes, target) : undefined
  if (target.length && !parent?.parent) return false
  if (!target.length && !moving.parent) return false
  const length = parent?.parent ? parent.children.length : nodes.length
  if (index !== undefined && (!Number.isInteger(index) || index < 0 || index > length)) return false
  return !source.every((index, depth) => target[depth] === index)
}

export function moveNode<T>(
  nodes: TreeNode<T>[],
  source: number[],
  target: number[],
  index?: number,
): TreeNode<T>[] {
  if (!canMove(nodes, source, target, index)) return nodes
  const moving = nodeAt(nodes, source)!

  function remove(list: TreeNode<T>[], depth: number): TreeNode<T>[] {
    const index = source[depth]!
    if (depth === source.length - 1) return list.filter((_, i) => i !== index)
    return list.map((node, i) =>
      i === index && node.parent ? { ...node, children: remove(node.children, depth + 1) } : node,
    )
  }

  const sourceParent = source.slice(0, -1)
  const sourceIndex = source[source.length - 1]!
  const sameList = sourceParent.length === target.length &&
    sourceParent.every((part, depth) => target[depth] === part)
  const insertionIndex = index === undefined ? undefined : index - (sameList && sourceIndex < index ? 1 : 0)
  const adjustedTarget = target.map((index, depth) =>
    depth === sourceParent.length &&
    sourceParent.every((part, i) => target[i] === part) &&
    index > sourceIndex
      ? index - 1
      : index,
  )

  function insert(list: TreeNode<T>[], depth: number): TreeNode<T>[] {
    if (depth === adjustedTarget.length) {
      const position = insertionIndex ?? list.length
      return [...list.slice(0, position), moving, ...list.slice(position)]
    }
    return list.map((node, i) =>
      i === adjustedTarget[depth] && node.parent
        ? { ...node, children: insert(node.children, depth + 1) }
        : node,
    )
  }

  return insert(remove(nodes, 0), 0)
}
