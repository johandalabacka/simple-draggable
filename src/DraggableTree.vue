<script setup lang="ts" generic="T">
import { ref } from 'vue'
import TreeBranch from './TreeBranch.vue'
import { canMove, moveNode, type TreeNode } from './tree'

const model = defineModel<TreeNode<T>[]>({ required: true })
defineSlots<{
  parent(props: { node: TreeNode<T> & { parent: true }; data: T }): unknown
  leaf(props: { node: TreeNode<T> & { parent: false }; data: T }): unknown
  handle(props: { node: TreeNode<T>; data: T }): unknown
}>()

const source = ref<number[] | null>(null)
let activeDrop: HTMLElement | null = null

function clearHighlight(element: HTMLElement | null) {
  element?.classList.remove('drop-active', 'tree-parent-drop-active')
}

function startDrag(event: DragEvent, path: number[]) {
  source.value = path
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', 'tree-node')
  }
}

function endDrag() {
  clearHighlight(activeDrop)
  activeDrop = null
  source.value = null
}

function dragOver(event: DragEvent, target: number[], index?: number) {
  const position = (index !== undefined || target.length > 0) && event.currentTarget instanceof HTMLElement
    ? event.currentTarget
    : null
  if (activeDrop !== position) {
    clearHighlight(activeDrop)
    activeDrop = position
  }
  if (source.value && canMove(model.value, source.value, target, index)) {
    event.preventDefault()
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move'
    activeDrop?.classList.add(index === undefined ? 'tree-parent-drop-active' : 'drop-active')
  } else {
    clearHighlight(activeDrop)
  }
}

function drop(event: DragEvent, target: number[], index?: number) {
  if (event.currentTarget instanceof HTMLElement) {
    clearHighlight(event.currentTarget)
  }
  if (source.value && canMove(model.value, source.value, target, index)) {
    event.preventDefault()
    model.value = moveNode(model.value, source.value, target, index)
  }
  endDrag()
}
</script>

<template>
  <div class="draggable-tree">
    <TreeBranch
      :nodes="model"
      :path="[]"
      :start-drag="startDrag"
      :end-drag="endDrag"
      :drag-over="dragOver"
      :drop="drop"
    >
      <template #parent="props"><slot name="parent" v-bind="props">{{ props.data }}</slot></template>
      <template #leaf="props"><slot name="leaf" v-bind="props">{{ props.data }}</slot></template>
      <template #handle="props"><slot name="handle" v-bind="props">⋮⋮</slot></template>
    </TreeBranch>
  </div>
</template>

<style scoped>
.draggable-tree > :deep(.tree-list) { padding-left: 0; }
</style>
