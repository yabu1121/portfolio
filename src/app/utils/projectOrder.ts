type ProjectWithTitle = {
  title: string;
};

// 見てほしい順番。
// バックエンドの本命 → インフラ・ML をつないだもの → このサイト → 公開して動いているもの。
// 2026-12-09 に 4 本へ絞った（Hate AI・expense-api・kakeibo・Kinga!!・mygit は外した）。
// ここに無い題は、この後ろに題の順で並ぶ。
const PROJECT_PRIORITY: Record<string, number> = {
  "questionapp": 0,
  "mlops": 1,
  "Portfolio": 2,
  "スマートカフェ": 3,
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
