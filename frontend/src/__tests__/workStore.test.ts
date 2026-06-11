import { describe, it, expect, beforeEach, vi } from "vitest";
import { setActivePinia, createPinia } from "pinia";
import { useWorkStore } from "../stores/workStore";
import type { CraftWork } from "../types/work";

vi.mock("../storage/indexedDb", () => ({
  readWorks: vi.fn().mockResolvedValue([]),
  writeWorks: vi.fn().mockResolvedValue(undefined),
}));

const baseWork: Omit<CraftWork, "id" | "title"> = {
  type: "knit",
  difficulty: "beginner",
  materials: ["棉线"],
  durationHours: 2,
  images: ["https://picsum.photos/520/620"],
  description: "测试用作品",
  steps: ["步骤一"],
  tutorialUrl: "https://example.com/tutorial",
  author: { id: "a-1", name: "测试作者", bio: "", followed: false },
  likes: 10,
  collected: false,
  progress: "not_started",
  createdAt: "2025-01-01T00:00:00Z",
};

describe("workStore — updateProgress", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("updateProgress 正确切换作品进度状态", async () => {
    const store = useWorkStore();
    await store.hydrate();
    const workId = store.works[0].id;
    expect(store.works[0].progress).toBeDefined();

    store.updateProgress(workId, "in_progress");
    expect(store.works.find((w) => w.id === workId)?.progress).toBe("in_progress");

    store.updateProgress(workId, "completed");
    expect(store.works.find((w) => w.id === workId)?.progress).toBe("completed");

    store.updateProgress(workId, "not_started");
    expect(store.works.find((w) => w.id === workId)?.progress).toBe("not_started");
  });

  it("updateProgress 对不存在 id 不报错", () => {
    const store = useWorkStore();
    expect(() => store.updateProgress("non-existent", "completed")).not.toThrow();
  });

  it("addWork 后新作品默认 progress 可被筛选和切换", async () => {
    const store = useWorkStore();
    await store.hydrate();

    const newWork: CraftWork = {
      ...baseWork,
      id: "new-1",
      title: "新上传作品",
      progress: "not_started",
    };
    store.addWork(newWork);

    store.filter.progress = "not_started";
    const filtered = store.displayed;
    expect(filtered.some((w) => w.id === "new-1")).toBe(true);

    store.updateProgress("new-1", "completed");
    const afterUpdate = store.works.find((w) => w.id === "new-1");
    expect(afterUpdate?.progress).toBe("completed");

    const filteredAgain = store.displayed;
    expect(filteredAgain.some((w) => w.id === "new-1")).toBe(false);
  });

  it("进度筛选与 displayed 计算属性联动", async () => {
    const store = useWorkStore();
    await store.hydrate();

    store.filter.progress = "in_progress";
    const inProgressCount = store.displayed.length;
    expect(store.displayed.every((w) => w.progress === "in_progress")).toBe(true);

    store.filter.progress = "all";
    expect(store.displayed.length).toBeGreaterThan(inProgressCount);
  });
});
