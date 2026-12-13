<script setup lang="ts">
import { ref } from 'vue'
import DraggableTree from './DraggableTree.vue'
import type { TreeNode } from './tree'

const nodes = ref<TreeNode<string>[]>([
  {
    parent: true,
    data: 'Projects',
    children: [
      { parent: false, data: 'Website' },
      { parent: false, data: 'Mobile app' },
      { parent: false, data: 'Notes' },
    ],
  },
  { parent: true, data: 'Archive', children: [] },
])
</script>

<template>
  <main>
    <h1>Draggable tree</h1>
    <p>Drag onto a folder to move inside it, or between items to change their order.</p>
    <DraggableTree v-model="nodes">
      <template #parent="{ data }"><strong>Folder: {{ data }}</strong></template>
      <template #leaf="{ data }">{{ data }}</template>
      <template #handle><span aria-label="Drag handle">⋮⋮</span></template>
    </DraggableTree>
  </main>
</template>

<style>
body { margin: 0; font-family: system-ui, sans-serif; color: #1e293b; background: #f8fafc; }
main { max-width: 40rem; margin: 4rem auto; padding: 0 1rem; }
</style>
