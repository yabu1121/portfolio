-- 作品の App Store のページ。site（Web 版）とは別のボタンで出す。
ALTER TABLE "works" ADD COLUMN IF NOT EXISTS "app_store_url" varchar(255);
