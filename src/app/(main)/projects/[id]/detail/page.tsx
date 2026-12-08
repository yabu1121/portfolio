import Link from "next/link";
import { notFound } from "next/navigation";
import Thumbnail, { ThumbnailIcon } from "@/app/components/Thumbnail";
import { MediaSlideshow } from "@/app/components/common/MediaSlideshow";
import Image from "next/image";
import { isLanguage } from "@/app/utils/techKind";
import { Mascot } from "@/app/components/common/Mascot";
import { LikeButton } from "@/app/components/common/LikeButton"
import { getWork, listWorks } from "@/lib/works"
import { CrumbLeaf } from "@/app/utils/crumb"
import CommonButton from "@/app/components/common/CommonButton"

/*
 * 作品の詳細。
 *
 * **サーバーで、1 件だけ引く。** 以前は全作品を取ってきて目的の 1 件を
 * 探していた（しかもブラウザから）。中身が出るまで 2 秒かかっていた。
 *
 * **全作品ぶんを先に作っておく。** その場で作ると、冷えた初回に 5.5 秒
 * かかっていた（DB まで往復するため）。件数は数十なので、作っておいても
 * ビルドは重くならない。ここに無い id（あとで足した作品）は、最初の 1 人が
 * 開いたときに作られて以降は使い回される。
 *
 * 作り直しは admin が保存のたびに /api/revalidate を叩いて起こす。
 */
export const generateStaticParams = async () => {
  const works = await listWorks()
  return works.map((work) => ({ id: work.id }))
}

const ProjectDetail = async ({ params }: PageProps<'/projects/[id]/detail'>) => {
  const { id } = await params;
  const work = await getWork(id);
  if (!work) notFound();

  const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);

  // 言語は理解度バー付き、それ以外は「何に使ったか」を主役にする
  const languages = work.techs.filter((t) => isLanguage(t.kind)).toSorted(byName);
  const libraries = work.techs.filter((t) => !isLanguage(t.kind)).toSorted(byName);

  // 動いているものを先に。サイトがあればそれを主（塗り）にする
  const outs = [
    { text: "site", link: work.siteUrl },
    { text: "source", link: work.githubUrl },
    { text: "lp", link: work.lpSiteUrl },
  ].filter((out) => out.link);

  return (
    <div className="paper min-h-screen pb-28">
      <main className="s-shell pt-12 sm:pt-16">
        <Link
          href="/projects"
          className="group inline-flex items-center gap-2 font-mono text-[11px] tracking-wider text-ink-3 transition-colors hover:text-sky-ink"
        >
          <span aria-hidden className="transition-transform duration-300 group-hover:-translate-x-1">←</span>
          作品一覧
        </Link>

        {/* 帯のパンくずの末尾に作品名を出す。画面には何も出さない */}
        <CrumbLeaf title={work.title} />

        <header className="relative mt-8">
          <span className="bg-sky-soft px-2 py-0.5 font-mono text-[10px] tracking-wider text-sky-ink">
            {(work.category || "General").toUpperCase()}
          </span>
          <h1 className="mt-4 font-display text-4xl leading-tight font-black tracking-tight text-ink sm:text-5xl">{work.title}</h1>
          <Mascot pose="coding" facing="left" width={140} className="absolute -top-4 right-0 hidden h-auto w-24 sm:block" />

          {/*
            外への行き先（動いているサイト・ソースコード・紹介ページ）。
            一覧にはあったのに、詳細に来ると無くなっていた。読んで気になった人が
            そのまま飛べるよう、題のすぐ下に置く。行き先があるものだけ出す。
          */}
          {outs.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {outs.map((out, index) => (
                <CommonButton
                  key={out.text}
                  variant={index === 0 ? "solid" : "outline"}
                  link={out.link}
                  text={`${out.text} ↗`}
                />
              ))}
            </div>
          )}
        </header>

        {/*
          メディアがあればそちらを出す。無ければ表紙 1 枚。
          表紙はメディアに重複して入れない約束なので、両方は出さない。
        */}
        {work.media?.length ? (
          <div className="my-12">
            <MediaSlideshow items={work.media} title={work.title} />
          </div>
        ) : (
          work.thumbnail && (
            /* 表紙 1 枚のときも大きく見せる。1 画面に収まる幅（max-w-4xl）で止める */
            <div className="relative my-12 max-w-4xl border border-line bg-white">
              <Thumbnail url={work.thumbnail} altText={work.title} bleed />
              {work.miniThumbnail && <ThumbnailIcon src={work.miniThumbnail} />}
            </div>
          )
        )}

      <div className="space-y-16">
        <section>
          <h2 className="mb-4 flex items-center gap-3 font-display text-xl font-black text-ink">
            <span className="h-5 w-[3px] bg-sky" />
            About This Project
          </h2>
          <p className="max-w-[46rem] pl-4 text-[15px] leading-[1.9] whitespace-pre-wrap text-ink-2">
            {work.description}
          </p>
        </section>

        {languages.length > 0 && (
          <section>
            <h2 className="mb-6 flex items-center gap-3 font-display text-xl font-black text-ink">
              <span className="h-5 w-[3px] bg-sky" />
              言語
            </h2>
            <div className="grid gap-3 md:grid-cols-2">
              {languages.map((item) => {
                const level = item.level ?? null;
                return (
                  <div
                    key={item.id}
                    className="s-lift border border-line bg-white p-5"
                  >
                    <div className="flex items-center gap-4">
                      <div className="relative size-12 shrink-0 overflow-hidden border border-line bg-white">
                        {item.iconUrl ? (
                          <Image
                            src={item.iconUrl}
                            alt={item.name}
                            fill
                            className="object-contain p-2"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center font-mono text-[9px] text-ink-3">NO IMAGE</div>
                        )}
                      </div>
                      <h3 className="font-display text-[16px] font-black text-ink">{item.name}</h3>
                      {level !== null && (
                        <span className="ml-auto font-mono text-[11px] tabular-nums text-sky-ink">理解度 {level}</span>
                      )}
                    </div>

                    {level !== null && (
                      <div className="mt-4 h-[3px] w-full overflow-hidden bg-surface">
                        <div
                          className="h-full origin-left bg-sky"
                          style={{ transform: `scaleX(${level / 100})` }}
                        />
                      </div>
                    )}

                    <div className="mt-5">
                      <h4 className="mb-1.5 font-mono text-[10px] tracking-wider text-ink-3">このプロジェクトでの役割</h4>
                      <p className="text-[13px] leading-relaxed text-ink-2">
                        {item.description || "この技術を使用して構築されました。"}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {libraries.length > 0 && (
          <section>
            <h2 className="mb-6 flex items-center gap-3 font-display text-xl font-black text-ink">
              <span className="h-5 w-[3px] bg-sky" />
              使用ライブラリ・ツール
            </h2>
            <div className="grid gap-3 md:grid-cols-2">
              {libraries.map((item) => (
                <div
                  key={item.id}
                  className="s-lift flex flex-col gap-5 border border-line bg-white p-5 md:flex-row"
                >
                  <div className="flex items-center gap-4 md:w-1/2 md:border-r md:border-line md:pr-5">
                    <div className="relative size-16 shrink-0 overflow-hidden border border-line bg-white">
                      {item.iconUrl ? (
                        <Image
                          src={item.iconUrl}
                          alt={item.name}
                          fill
                          className="object-contain p-2"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center font-mono text-[9px] text-ink-3">NO IMAGE</div>
                      )}
                    </div>
                    <div>
                      <h3 className="font-display text-[16px] font-black text-ink">{item.name}</h3>
                      {item.about && (
                        <p className="mt-1 text-[12px] leading-snug text-ink-3">
                          {item.about}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="md:w-1/2 flex flex-col justify-center">
                    <h4 className="mb-2 font-mono text-[10px] tracking-wider text-ink-3">使用理由</h4>
                    <p className="text-[13px] leading-relaxed text-ink-2">
                      {item.description || "この技術を使用して構築されました。"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 読み終わり。押せるのはここ 1 つだけ */}
        <div className="mt-16 border-t border-line pt-8">
          <LikeButton kind="work" target={work.id} />
        </div>
        </div>
      </main>
    </div>
  )
}

export default ProjectDetail
