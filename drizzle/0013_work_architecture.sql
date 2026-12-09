-- 作品の構成図。詳細ページの「構成」に出す。表紙・メディアとは別に 1 枚だけ持つ。
ALTER TABLE "works" ADD COLUMN IF NOT EXISTS "architecture_url" varchar(500);
ALTER TABLE "works" ADD COLUMN IF NOT EXISTS "architecture_note" text;
