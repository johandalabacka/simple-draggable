<script setup lang="ts" generic="T">
import type { TreeNode } from './tree'

defineProps<{
  nodes: TreeNode<T>[]
  path: number[]
  startDrag: (event: DragEvent, path: number[]) => void
  endDrag: () => void
  dragOver: (event: DragEvent, path: number[], index?: number) => void
  drop: (event: DragEvent, path: number[], index?: number) => void
}>()

defineSlots<{
  parent(props: { node: TreeNode<T> & { parent: true }; data: T }): unknown
  leaf(props: { node: TreeNode<T> & { parent: false }; data: T }): unknown
  handle(props: { node: TreeNode<T>; data: T }): unknown
}>()

function clearRowHighlight(event: DragEvent) {
  const row = event.currentTarget
  if (row instanceof HTMLElement &&
      !(event.relatedTarget instanceof Node && row.contains(event.relatedTarget))) {
    row.classList.remove('tree-parent-drop-active')
  }
}
</script>

<template>
  <ul class="tree-list">
    <li v-for="(node, index) in nodes" :key="index" class="tree-item">
      <div
        class="drop-position"
        @dragover.stop="dragOver($event, path, index)"
        @dragleave="($event.currentTarget as HTMLElement).classList.remove('drop-active')"
        @drop.stop="drop($event, path, index)"
      ></div>
      <div
        class="tree-row"
        :class="{ 'tree-parent': node.parent }"
        @dragover.stop="node.parent && dragOver($event, [...path, index])"
        @dragleave="clearRowHighlight"
        @drop.stop="node.parent && drop($event, [...path, index])"
      >
        <span
          class="tree-handle"
          draggable="true"
          @dragstart.stop="startDrag($event, [...path, index])"
          @dragend.stop="endDrag"
        >
          <slot name="handle" :node="node" :data="node.data">⋮⋮</slot>
        </span>
        <slot v-if="node.parent" name="parent" :node="node" :data="node.data">
          {{ node.data }}
        </slot>
        <slot v-else name="leaf" :node="node" :data="node.data">
          {{ node.data }}
        </slot>
      </div>
      <TreeBranch
        v-if="node.parent && node.children.length"
        :nodes="node.children"
        :path="[...path, index]"
        :start-drag="startDrag"
        :end-drag="endDrag"
        :drag-over="dragOver"
        :drop="drop"
      >
        <template #parent="props"><slot name="parent" v-bind="props" /></template>
        <template #leaf="props"><slot name="leaf" v-bind="props" /></template>
        <template #handle="props"><slot name="handle" v-bind="props" /></template>
      </TreeBranch>
    </li>
    <li
      v-if="nodes.length"
      class="drop-position"
      @dragover.stop="dragOver($event, path, nodes.length)"
      @dragleave="($event.currentTarget as HTMLElement).classList.remove('drop-active')"
      @drop.stop="drop($event, path, nodes.length)"
    ></li>
  </ul>
</template>

<style scoped>
.tree-list { list-style: none; margin: 0; padding-left: 1.5rem; }
.drop-position { height: 0.8rem; position: relative; }
.drop-position::after { content: ''; position: absolute; top: 50%; left: 0; right: 0; border-top: 1px dashed #cbd5e1; }
.drop-position.drop-active::after { border-top: 3px solid #2563eb; }
.tree-row { display: flex; align-items: center; gap: 0.6rem; padding: 0.5rem; border-width: 1px; border-style: solid; border-radius: 0.35rem; }
:global(:where(.draggable-tree .tree-row)) { border-color: #d5dce3; background: white; }
:global(:where(.draggable-tree .tree-parent)) { background: #f0f5fa; }
:global(:where(.draggable-tree .tree-parent-drop-active)) { background: #dbeafe; border-color: #2563eb; box-shadow: 0 0 0 2px #2563eb; }
.tree-handle { cursor: grab; user-select: none; color: #64748b; }
.tree-handle:active { cursor: grabbing; }
</style>
