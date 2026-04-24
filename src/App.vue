<script setup lang="ts">
import { ref } from 'vue';
import PhaserGame from './PhaserGame.vue';

const phaserRef = ref();

const currentScene = (scene: any) => {
}
</script>

<template>
    <PhaserGame ref="phaserRef" @current-active-scene="currentScene" />
</template>