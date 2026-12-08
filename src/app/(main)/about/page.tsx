import Aboutme from "@/app/components/Aboutme"
import AboutTimeline from "@/app/components/AboutTimeline"
import AboutEvent from "@/app/components/AboutEvent"
import { PageHero } from "@/app/components/common/PageHero"
import { SectionNav } from "@/app/components/common/SectionNav"

/**
 * 節の並び。横の目次と、各節の id の両方がここを見る。
 * 技術（言語ごとの自己評価）の節は外した。何をどう使ったかは作品の側で見せる。
 * 部品（AboutSkills）は残してあるので、戻すときはここと下に 1 行ずつ足す。
 */
const SECTIONS = [
  { id: "intro", label: "自己紹介", en: "About" },
  { id: "timeline", label: "経歴", en: "Timeline" },
  { id: "event", label: "イベント", en: "Event" },
]

const AboutPage = () => {
  return (
    <div className="paper min-h-screen pb-28">
      <div className="s-shell">
        <PageHero title="About" sub="経歴" mascot="guide" />

        {/*
          左に目次、右に本文。目次は送っても付いてくる（sticky）。
          狭い画面では目次を出さず、本文だけにする。
        */}
        <div className="grid gap-8 lg:grid-cols-[10rem_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <SectionNav items={SECTIONS} />
            </div>
          </aside>

          {/*
            **紙は 1 枚。** 節ごとに白い札を置くと、同じ箱が 4 つ縦に並ぶだけの
            見た目になる。1 枚の紙に罫で区切って載せる。
          */}
          <div className="border border-line bg-white">
            <Aboutme />
            <AboutTimeline />
            <AboutEvent />
          </div>
        </div>
      </div>
    </div>
  )
}

export default AboutPage
