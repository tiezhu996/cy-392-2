<script setup lang="ts">
import type { CraftWork, ProgressStatus } from "../types/work";
import { PROGRESS_STATUSES } from "../constants/craft";
import { useWorkStore } from "../stores/workStore";
defineProps<{ work: CraftWork | null }>();
defineEmits<{ close: []; follow: [string] }>();
const store = useWorkStore();
const progressLabel = (p: string) => PROGRESS_STATUSES.find((s) => s.value === p)?.label ?? p;
const allStatuses: ProgressStatus[] = ["not_started", "in_progress", "completed"];
</script>

<template>
  <div v-if="work" class="detail-mask" @click.self="$emit('close')">
    <section class="detail">
      <button class="close" @click="$emit('close')">×</button>
      <div class="carousel"><img v-for="img in work.images" :key="img" :src="img" :alt="work.title" /></div>
      <h2>{{ work.title }}</h2>
      <div class="progress-section">
        <span class="progress-badge" :data-status="work.progress">{{ progressLabel(work.progress) }}</span>
        <div class="progress-switcher">
          <button v-for="s in allStatuses" :key="s" :class="{ active: work.progress === s }" @click="store.updateProgress(work.id, s)">{{ progressLabel(s) }}</button>
        </div>
        <a v-if="work.tutorialUrl" :href="work.tutorialUrl" target="_blank" rel="noopener" class="tutorial-link">查看教程</a>
      </div>
      <p>{{ work.description }}</p>
      <h3>材料清单</h3><ul><li v-for="m in work.materials" :key="m">{{ m }}</li></ul>
      <h3>制作步骤</h3><ol><li v-for="step in work.steps" :key="step">{{ step }}</li></ol>
      <footer><strong>{{ work.author.name }}</strong><span>{{ work.author.bio }}</span><button @click="$emit('follow', work.author.id)">{{ work.author.followed ? "已关注" : "关注作者" }}</button></footer>
    </section>
  </div>
</template>
