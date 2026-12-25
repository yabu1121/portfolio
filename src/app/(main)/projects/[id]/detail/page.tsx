import Link from "next/link";
import { notFound } from "next/navigation";
import Thumbnail, { ThumbnailIcon } from "@/app/components/Thumbnail";
import type { ReactNode } from "react";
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

/*
 * 節の見出し。kotobabench の型に合わせて、24px の題の上に小さな英字を添える。
 * 色の縦棒は使わない。区切りは上の罫と余白で出す。
 */
const Section = ({ label, title, children }: { label: string; title: string; children: ReactNode }) => (
  <section className="border-t border-line pt-10">
    <p className="font-mono text-[10px] tracking-[0.2em] text-ink-3">{label}</p>
    <h2 className="mt-1 font-display text-[22px] font-black tracking-tight text-ink sm:text-2xl">{title}</h2>
    <div className="mt-6">{children}</div>
  </section>
)

const TechIcon = ({ src, name }: { src: string | null; name: string }) => (
  <div className="relative size-9 shrink-0 overflow-hidden border border-line bg-white">
    {src ? (
      <Image src={src} alt={name} fill sizes="36px" className="object-contain p-1.5" />
    ) : (
      <div className="flex size-full items-center justify-center font-mono text-[9px] text-ink-3">
        {name.slice(0, 2).toUpperCase()}
      </div>
    )}
  </div>
)

const ProjectDetail = async ({ params }: PageProps<'/projects/[id]/detail'>) => {
  const { id } = await params;
  const work = await getWork(id);
  if (!work) notFound();

  const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);

  /*
   * 技術は 1 つの表にまとめる。以前は言語とそれ以外で節を分け、1 件ずつ
   * 大きなカードにしていたので、10 件あると画面 3 枚ぶん続いていた。
   * 言語を先に並べ、理解度は名前の下に小さく添えるだけにする。
   */
  const techs = [
    ...work.techs.filter((t) => isLanguage(t.kind)).toSorted(byName),
    ...work.techs.filter((t) => !isLanguage(t.kind)).toSorted(byName),
  ];
  const languages = techs.filter((t) => isLanguage(t.kind));

  // 動いているものを先に。サイトがあればそれを主（塗り）にする
  const outs = [
    { text: "site", link: work.siteUrl },
    { text: "app store", link: work.appStoreUrl },
    { text: "source", link: work.githubUrl },
    { text: "lp", link: work.lpSiteUrl },
  ].filter((out) => out.link);

  const hasArchitecture = Boolean(work.architectureUrl || work.architectureNote);

  // 右の柱に出す要点。値があるものだけ
  const facts = [
    { label: "種類", value: work.category || "General" },
    { label: "言語", value: languages.map((t) => t.name).join(" / ") },
    { label: "技術", value: techs.length ? `${techs.length} 件` : "" },
    {
      label: "更新",
      value: work.updatedAt ? new Date(work.updatedAt).toLocaleDateString("ja-JP", { timeZone: "Asia/Tokyo" }).replaceAll("/", ".") : "",
    },
  ].filter((fact) => fact.value);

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
            読んで気になった人がそのまま飛べるよう、題のすぐ下に置く。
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
          <div className="my-12 max-w-4xl">
            <MediaSlideshow items={work.media} title={work.title} />
          </div>
        ) : (
          work.thumbnail && (
            <div className="relative my-12 max-w-4xl border border-line bg-white">
              <Thumbnail url={work.thumbnail} altText={work.title} bleed />
              {work.miniThumbnail && <ThumbnailIcon src={work.miniThumbnail} />}
            </div>
          )
        )}

        {/*
          本文は左、要点は右。本文の行は 46rem で止める。
          狭い画面では要点が本文の上に来る（何の作品かを先に掴めるように）。
        */}
        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,46rem)_15rem]">
          <aside className="lg:order-2">
            <dl className="grid grid-cols-[4rem_1fr] gap-x-4 gap-y-3 border-t border-line pt-6 text-[13px]">
              {facts.map((fact) => (
                <div key={fact.label} className="contents">
                  <dt className="font-mono text-[10px] tracking-wider text-ink-3 leading-[1.9]">{fact.label}</dt>
                  <dd className="leading-relaxed text-ink-2">{fact.value}</dd>
                </div>
              ))}
            </dl>
            {hasArchitecture && (
              <p className="mt-6 font-mono text-[11px]">
                <a href="#architecture" className="text-ink-3 transition-colors hover:text-sky-ink">
                  構成図を見る ↓
                </a>
              </p>
            )}
          </aside>

          <div className="min-w-0 space-y-14 lg:order-1">
            <Section label="ABOUT" title="概要">
              <p className="text-[15px] leading-[1.95] whitespace-pre-wrap text-ink-2">{work.description}</p>
            </Section>

            {/*
              構成図。画面の写真（メディア）とは別に 1 枚だけ持つ。
              細かい字が多いので、押すと原寸で開く。
            */}
            {hasArchitecture && (
              <div id="architecture" className="scroll-mt-24">
                <Section label="ARCHITECTURE" title="構成">
                  {work.architectureUrl && (
                    <figure>
                      <a
                        href={work.architectureUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="block border border-line bg-white"
                        title="原寸で開く"
                      >
                        {/* 図は縦横比がまちまちなので、幅に合わせて高さを任せる */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={work.architectureUrl}
                          alt={`${work.title} の構成図`}
                          loading="lazy"
                          className="h-auto w-full"
                        />
                      </a>
                      <figcaption className="mt-2 font-mono text-[10px] tracking-wider text-ink-3">
                        押すと原寸で開きます
                      </figcaption>
                    </figure>
                  )}
                  {work.architectureNote && (
                    <p className="mt-6 text-[14px] leading-[1.95] whitespace-pre-wrap text-ink-2">
                      {work.architectureNote}
                    </p>
                  )}
                </Section>
              </div>
            )}

            {techs.length > 0 && (
              <Section label="STACK" title="使った技術">
                <ul className="divide-y divide-line border-y border-line">
                  {techs.map((item) => {
                    const level = isLanguage(item.kind) ? (item.level ?? null) : null;
                    return (
                      <li key={item.id} className="grid gap-x-6 gap-y-2 py-4 sm:grid-cols-[13rem_minmax(0,1fr)]">
                        <div className="flex items-start gap-3">
                          <TechIcon src={item.iconUrl} name={item.name} />
                          <div className="min-w-0">
                            <h3 className="font-display text-[15px] leading-snug font-black text-ink">{item.name}</h3>
                            <p className="mt-0.5 font-mono text-[10px] tracking-wider text-ink-3">
                              {item.kind.toUpperCase()}
                              {level !== null && <span className="ml-2 text-sky-ink">理解度 {level}</span>}
                            </p>
                          </div>
                        </div>
                        <div className="text-[13px] leading-relaxed">
                          <p className="text-ink-2">{item.description || "この技術を使用して構築されました。"}</p>
                          {item.about && <p className="mt-1 text-[12px] text-ink-3">{item.about}</p>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </Section>
            )}

            {/* 読み終わり。押せるのはここ 1 つだけ */}
            <div className="border-t border-line pt-8">
              <LikeButton kind="work" target={work.id} />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default ProjectDetail
