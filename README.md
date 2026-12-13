# simple-draggable

A Vue 3 draggable tree. Run `npm install` and `npm run dev` to try the example.

`DraggableTree` accepts an array of nodes using `v-model`. Each node has `parent` and `data`;
parent nodes also have a `children` array. The root array should contain only parent nodes.
The component emits a new tree when a node is moved and does not mutate the supplied tree.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import DraggableTree from './DraggableTree.vue'
import type { TreeNode } from './tree'

const nodes = ref<TreeNode<string>[]>([
  { parent: true, data: 'Folder', children: [
    { parent: false, data: 'Item' },
  ] },
])
</script>

<template>
  <DraggableTree v-model="nodes">
    <template #parent="{ node, data }"><strong>{{ data }}</strong></template>
    <template #leaf="{ node, data }">{{ data }}</template>
    <template #handle="{ node, data }">Drag</template>
  </DraggableTree>
</template>
```

All three slots are optional and receive the node and its data. Drag a handle onto a parent's
row to append the node to its children; valid parent targets are highlighted while dragging.
Drop between items to reorder them or insert them at
a specific position. Only parents can be moved to the root, using either the root drop area or
the positions between root items. Nodes cannot be dropped onto themselves or their descendants.
Dragging uses the browser's native HTML drag-and-drop API.

Valid parent targets receive the `tree-parent-drop-active` class. Override its default
highlight in your own styles; with Vue scoped styles, use `:deep`:

```vue
<style scoped>
:deep(.tree-parent-drop-active) {
  background: #dcfce7;
  border-color: #15803d;
  box-shadow: 0 0 0 2px #15803d;
}
</style>
```

Run `npm run build` to type-check and build the project, and `node --test src/tree.test.mjs`
to run the tree movement tests (Node 22.18 or newer).
