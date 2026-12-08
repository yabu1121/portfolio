import Image from 'next/image'
import Section, { SectionHead } from './common/Section'
import { DeckCard } from './common/DeckCard'
import LinkPreview from './common/LinkPreview'
import { formatTimelinePeriod } from '@/app/utils/timelineDate'
import { listTimelineForPublic } from '@/lib/about'

// 外部リンクの種類はホスト名で判別する。項目ごとにラベルを持たせるより、
// URL を1つ登録するだけで済む方が運用が楽なため。
const LINK_LABEL_BY_HOST: Record<string, string> = {
  'speakerdeck.com': 'スライド',
  'zenn.dev': '記事',
  'qiita.com': '記事',
  'github.com': 'リポジトリ',
}

const linkLabel = (url: string) => {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '')
    return LINK_LABEL_BY_HOST[host] ?? host
  } catch {
    return 'リンク'
  }
}

const AboutTimeline = async () => {
  const timeline = await listTimelineForPublic()

  // 年ごとに束ねる。年を節目として軸の上に置き、目的の時期を探す足がかりにする。
  const byYear = (timeline ?? []).reduce<Record<string, NonNullable<typeof timeline>>>(
    (acc, item) => {
      (acc[item.year] ??= []).push(item)
      return acc
    },
    {},
  )
  const years = Object.keys(byYear).sort()

  return (
    <Section id="timeline" className="border-t border-line">
      <SectionHead en="Timeline" title="経歴" />

      {/*
        **縦の年表。畳まない。** 以前は題だけ並べて、押すと中身が開く形だった。
        開かないと何をしたのかが分からず、いちばん読んでほしい所が隠れていた。
        いまは最初から全部出している。

        左に日付、真ん中に軸、右に中身。軸は右の箱の左の罫（border-l）で、
        出来事ごとに四角い印を軸の上に置く。年が変わる所には年を大きく置く。
        狭い画面では日付を中身の上に回し、軸と印はそのまま残す。
      */}
      <div>
        {years.map((year) => (
          <section key={year}>
            {/* 年の節目。軸の上に乗る */}
            <div className="grid sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-x-6">
              <span className="hidden sm:block" />
              <h3 className="relative border-l border-line pt-2 pb-5 pl-6 font-display text-2xl leading-none font-bold tabular-nums text-ink">
                <span aria-hidden className="absolute top-[13px] -left-[7px] block size-[13px] border-2 border-sky-ink bg-white" />
                {year}
              </h3>
            </div>

            <ol>
              {byYear[year].map((item) => (
                <li
                  key={`${item.year}-${item.month}-${item.title}`}
                  className="grid sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-x-6"
                >
                  {/* 広い画面の日付。軸の左に、右揃えで置く */}
                  <div className="hidden pt-[3px] text-right sm:block">
                    <p className="font-mono text-[11px] tabular-nums text-sky-ink">{formatTimelinePeriod(item)}</p>
                    {/* 区分は囲わない。小さな札を並べると作り物めいて見える */}
                    <p className="mt-1 font-mono text-[10px] tracking-wider text-ink-3">{item.category}</p>
                  </div>

                  <div className="relative border-l border-line pb-10 pl-6">
                    <span aria-hidden className="absolute top-[7px] -left-[5px] block size-[9px] bg-sky" />

                    {/* 狭い画面の日付。題の上に 1 行で */}
                    <p className="mb-1 flex flex-wrap items-baseline gap-x-3 sm:hidden">
                      <span className="font-mono text-[11px] tabular-nums text-sky-ink">{formatTimelinePeriod(item)}</span>
                      <span className="font-mono text-[10px] tracking-wider text-ink-3">{item.category}</span>
                    </p>

                    <h4 className="text-balance font-display text-[17px] leading-snug font-black text-ink">
                      {item.title}
                    </h4>

                    {/* whitespace-pre-line で管理画面の textarea で入れた改行をそのまま反映する。
                        連続する空白は畳まれるのでインデントの混入は気にしなくてよい。 */}
                    {item.detail && (
                      <p className="mt-2 max-w-[44rem] whitespace-pre-line text-pretty text-sm leading-[1.9] text-ink-2">
                        {item.detail}
                      </p>
                    )}

                    {/* 紐付けたスライド。公開中のものだけ出る */}
                    <DeckCard deck={item} />

                    {/* 動きのある成果物。**自動では再生しない。** 以前は開いたときだけ
                        再生が始まっていたが、いまは全部出ているので、勝手に動き出すと
                        ページ中の動画が一斉に走る。見たい人が押して再生する。 */}
                    {item.videoUrl && (
                      <video
                        src={item.videoUrl}
                        className="mt-3 w-full max-w-[44rem] border border-line bg-white"
                        loop
                        muted
                        playsInline
                        controls
                        preload="metadata"
                      />
                    )}

                    {/* 成果物の図。1 枚なら全幅、2 枚以上なら横並びにする。 */}
                    {item.imageUrls && item.imageUrls.length > 0 && (
                      <ul
                        className={`mt-3 grid max-w-[44rem] gap-3 ${
                          item.imageUrls.length > 1 ? 'sm:grid-cols-2' : ''
                        }`}
                      >
                        {item.imageUrls.map((src) => (
                          <li key={src}>
                            <a href={src} target="_blank" rel="noopener noreferrer">
                              <Image
                                src={src}
                                alt={`${item.title} の図`}
                                width={800}
                                height={600}
                                className="w-full border border-line bg-white transition-colors hover:border-sky"
                              />
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}

                    {item.urls && item.urls.length > 0 && (
                      <div className="max-w-[44rem]">
                        {item.urls.map((u) => (
                          <LinkPreview key={u} url={u} fallbackLabel={linkLabel(u)} />
                        ))}
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
    </Section>
  )
}

export default AboutTimeline
