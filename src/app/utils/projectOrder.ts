type ProjectWithTitle = {
  title: string;
};

// 見てほしい順番。
// バックエンドの本命 → インフラ・ML をつないだもの → このサイト → 公開して動いているもの。
// 2026-12-09 に 4 本へ絞った（Hate AI・expense-api・kakeibo・Kinga!!・mygit は外した）。
// 2026-12-10 に cool を足して先頭にした。
// ここに無い題は、この後ろに題の順で並ぶ。
const PROJECT_PRIORITY: Record<string, number> = {
  "cool": 0,
  "questionapp": 1,
  "mlops": 2,
  "Portfolio": 3,
  "スマートカフェ": 4,
};

export const sortProjectsForPortfolio = <T extends ProjectWithTitle>(
  projects: readonly T[]
): T[] =>
  [...projects].sort((a, b) => {
    const aPriority = PROJECT_PRIORITY[a.title] ?? Number.MAX_SAFE_INTEGER;
    const bPriority = PROJECT_PRIORITY[b.title] ?? Number.MAX_SAFE_INTEGER;

    if (aPriority !== bPriority) return aPriority - bPriority;
    return a.title.localeCompare(b.title, "ja");
  });
