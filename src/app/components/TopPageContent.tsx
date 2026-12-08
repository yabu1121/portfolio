import Link from "next/link"
import { Mascot } from "@/app/components/common/Mascot"
import Thumbnail from "@/app/components/Thumbnail"
import { sortProjectsForPortfolio } from "@/app/utils/projectOrder"
import { listWorks } from "@/lib/works"
import { visibleSnsLinks, iconFor } from "@/app/utils/snsLinks"
import { links } from "@/app/utils/data"
import { SITES } from "@/app/utils/siteFooter"

/*
 * トップ。写真背景・グラデーション・ぼかしブロブをやめ、方眼紙の地だけにした。
 * 見出しは英数字 Space Grotesk 700 + 和文 Murecho 900、アクセントは空色 1 色。
 * 他のページ（contact / blog / slides）と同じ言語で、左揃えに合わせている。
 *
 * 名前は以前 Fraunces（セリフ）だったが、3 サイトで書体を揃えるため display に寄せた。
 *
 * **置くのは名乗り・作品の表紙・行き先。** 記事やスライドの一覧はここには
 * 出さない（以前は Feeds で出していた）。トップで中身まで見せると、どこを
 * 見ればいいか決まらない画面になる。作品だけは表紙を大きく並べ、説明は
 * 行った先で見せる。
 */

/** 小見出し。フッターと同じ言い方にしている */
const Label = ({ children }: { children: React.ReactNode }) => (
  <h2 className="font-mono text-[10px] tracking-widest text-ink-3">{children}</h2>
)

const rowClass = "s-lift group flex items-baseline border border-line bg-white px-4 py-3.5"

/*
 * 行き先の列。名前を左、行き先を右に置く。
 * 自サイトのページも外のサイトも同じ形にして、下の SNS とも揃える。
 */
const Row = ({
  href,
  name,
  hint,
  external,
}: {
  href: string
  name: string
  hint: string
  external?: boolean
}) => {
  const body = (
    <>
      <span className="font-display text-[15px] font-bold text-ink transition-colors group-hover:text-sky-ink">
        {name}
      </span>
      <span className="ml-auto truncate pl-4 font-mono text-[11px] text-ink-3">{hint}</span>
      {/* 触ると矢印が出てくる。行き先であることを示す */}
      <span
        aria-hidden
        className="-mr-1 w-0 overflow-hidden font-mono text-[12px] text-sky-ink opacity-0 transition-all duration-300 group-hover:w-5 group-hover:pl-2 group-hover:opacity-100"
      >
        →
      </span>
    </>
  )

  return external ? (
    <a href={href} className={rowClass}>
      {body}
    </a>
  ) : (
    <Link href={href} className={rowClass}>
      {body}
    </Link>
  )
}

// トップ自身は行き先に出さない
const pages = links.filter((item) => item.link !== "/")
const otherSites = SITES.filter((site) => !site.internal)

const TopPageContent = async () => {
  const works = sortProjectsForPortfolio(await listWorks())

  return (
    <div className="paper min-h-screen pb-28">
      {/*
        名乗り。大きくしすぎず、余白で静かに見せる。動きは付けていない。
        ハヤブサは添えるだけにして、名前より目立たせない。
      */}
      <section className="s-shell pt-16 pb-4 sm:pt-24">
        <header className="grid items-center gap-8 sm:grid-cols-[minmax(0,11rem)_1fr] sm:gap-12">
          <span className="block w-28 justify-self-center sm:w-full sm:justify-self-start">
            <Mascot pose="wave" width={260} priority className="h-auto w-full" />
          </span>

          <div>
            <p className="inline-block bg-sky-soft px-2.5 py-1 font-mono text-[10px] tracking-[0.25em] text-sky-ink sm:text-[11px]">
              BACKEND ENGINEER
            </p>

            <h1 className="mt-5 font-display text-6xl leading-none font-bold tracking-tight text-ink sm:text-7xl">
              hayato
            </h1>

            <p className="mt-4 font-mono text-[11px] tracking-[0.16em] text-ink-3">
              那須隼人 / HAYATO NASU
            </p>

            <p className="mt-3 font-mono text-[12px] tracking-[0.2em] text-ink-3">
              Go · TypeScript · Next.js
            </p>

          </div>
        </header>
      </section>

      {/*
        作品。**表紙を大きく並べる。** 名乗りの次に見たいのは作ったものなので、
        表紙だけを 2 列で大きく並べる。説明は行った先（/projects）に任せる。
        並びは縦に送るだけ。横に送る棚にはしない（どこまであるのか分からなくなる）。
      */}
      {works.length > 0 && (
        <section className="s-shell pt-16 sm:pt-24">
          <div className="flex items-baseline justify-between gap-6 border-t border-line pt-6 pb-8">
            <h2 className="flex items-baseline gap-3 font-display text-2xl font-bold tracking-tight text-ink">
              Works
              <span className="text-[13px] font-black tracking-wider text-ink-3">作品</span>
            </h2>
            <Link
              href="/projects"
              className="group shrink-0 font-mono text-[11px] tracking-wider text-ink-3 transition-colors hover:text-sky-ink"
            >
              すべて見る
              <span aria-hidden className="ml-2 inline-block transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>

          <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2">
            {works.map((work, index) => (
              <li key={work.id}>
                <Link href={`/projects/${work.id}/detail`} className="s-zoom-on group block">
                  <span className="s-lift s-zoom block border border-line bg-white">
                    <Thumbnail url={work.thumbnail} altText={work.title} bleed />
                  </span>

                  <span className="mt-4 flex items-baseline gap-4">
                    <span className="font-mono text-[12px] tabular-nums text-sky-ink">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 truncate font-display text-xl font-black tracking-tight text-ink transition-colors group-hover:text-sky-ink sm:text-2xl">
                      {work.title}
                    </span>
                    <span className="ml-auto shrink-0 font-mono text-[10px] tracking-wider text-ink-3">
                      {(work.category || "General").toUpperCase()}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="s-shell pt-20 sm:pt-28">
        {/*
          行き先は横に並べる。縦に積むと短い一覧が 3 つ続いて、
          目的のものに行き当たるまで画面を送ることになる。
        */}
        <div className="grid gap-10 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-3">
          {/* このサイトの中 */}
          <div>
            <Label>PAGES</Label>
            <ul className="mt-3 grid gap-2.5">
              {pages.map((item) => (
                <li key={item.id}>
                  <Row href={`/${item.link}`} name={item.topic} hint={`/${item.link}`} />
                </li>
              ))}
            </ul>
          </div>

          {/* 別のサイト。記事やスライドの中身はあちらで見せる */}
          <div>
            <Label>SITES</Label>
            <ul className="mt-3 grid gap-2.5">
              {otherSites.map((site) => (
                <li key={site.label}>
                  <Row
                    href={site.href}
                    name={site.label}
                    hint={site.href.replace(/^https:\/\//, "")}
                    external
                  />
                </li>
              ))}
            </ul>
          </div>

          {/* 外部リンク。ロゴ・サービス名・ハンドルの 3 列で、ID は等幅 */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Label>ELSEWHERE</Label>
            <ul className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
              {visibleSnsLinks.map((sns) => (
                <li key={sns.href}>
                  <a
                    href={sns.href}
                    target="_blank"
                    rel="me noopener noreferrer"
                    aria-label={sns.label}
                    className={rowClass}
                  >
                    {/* 外部 CDN の画像なので next/image は通さない */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={iconFor(sns, "light")}
                      alt=""
                      width={16}
                      height={16}
                      loading="lazy"
                      className="mr-3 size-4 shrink-0 self-center"
                    />
                    <span className="font-display text-[15px] font-bold text-ink transition-colors group-hover:text-sky-ink">
                      {sns.label}
                    </span>
                    <span className="ml-auto truncate pl-4 font-mono text-[11px] text-ink-3">
                      {sns.user}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  )
}

export default TopPageContent
