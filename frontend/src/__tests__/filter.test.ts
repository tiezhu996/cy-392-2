import { describe, it, expect } from "vitest";
import { filterWorks, type WorkFilter } from "../utils/filter";
import type { CraftWork } from "../types/work";

const baseWork: Omit<CraftWork, "id" | "title" | "progress"> = {
  type: "knit",
  difficulty: "beginner",
  materials: ["棉线"],
  durationHours: 2,
  images: ["https://picsum.photos/520/620"],
  description: "测试用作品",
  steps: ["步骤一"],
  author: { id: "a-1", name: "测试作者", bio: "", followed: false },
  likes: 10,
  collected: false,
  createdAt: "2025-01-01T00:00:00Z",
};

function makeWork(overrides: Partial<CraftWork> & { id: string }): CraftWork {
  return { ...baseWork, title: "作品", progress: "not_started", ...overrides } as CraftWork;
}

const works: CraftWork[] = [
  makeWork({ id: "1", progress: "not_started", title: "未开始作品" }),
  makeWork({ id: "2", progress: "in_progress", title: "进行中作品" }),
  makeWork({ id: "3", progress: "completed", title: "已完成作品" }),
];

const baseFilter: WorkFilter = {
  keyword: "",
  type: "all",
  difficulty: "all",
  progress: "all",
  sort: "latest",
  onlyCollected: false,
};

describe("filterWorks — progress", () => {
  it('progress="all" 返回全部作品', () => {
    const result = filterWorks(works, { ...baseFilter, progress: "all" });
    expect(result).toHaveLength(3);
  });

  it('progress="not_started" 只返回未开始', () => {
    const result = filterWorks(works, { ...baseFilter, progress: "not_started" });
    expect(result).toHaveLength(1);
    expect(result[0].progress).toBe("not_started");
  });

  it('progress="in_progress" 只返回进行中', () => {
    const result = filterWorks(works, { ...baseFilter, progress: "in_progress" });
    expect(result).toHaveLength(1);
    expect(result[0].progress).toBe("in_progress");
  });

  it('progress="completed" 只返回已完成', () => {
    const result = filterWorks(works, { ...baseFilter, progress: "completed" });
    expect(result).toHaveLength(1);
    expect(result[0].progress).toBe("completed");
  });

  it("进度筛选与其他筛选条件组合生效", () => {
    const mixed: CraftWork[] = [
      makeWork({ id: "10", progress: "not_started", type: "knit", difficulty: "beginner" }),
      makeWork({ id: "11", progress: "in_progress", type: "wood", difficulty: "intermediate" }),
      makeWork({ id: "12", progress: "completed", type: "knit", difficulty: "advanced" }),
    ];
    const result = filterWorks(mixed, {
      ...baseFilter,
      progress: "not_started",
      type: "knit",
      difficulty: "beginner",
    });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("10");
  });
});
