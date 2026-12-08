import { Mascot, type Pose } from "./Mascot"

/*
 * ページの表題。**どのページも同じ位置・同じ大きさで始める。**
 *
 * 以前はページごとに余白も幅も違っていた（pt-20 / pt-24、max-w-2xl〜6xl）。
 * 移るたびに題の位置が動くと、同じサイトの中を歩いている感じがしない。
 * 見た目は site-shell.css の .s-hero。blog / slides も同じクラスを使う。
 */
export const PageHero = ({
  title,
  sub,
  meta,
  mascot,
  children,
}: {
  /** 英字の題 */
  title: string
  /** 和文の副題 */
  sub: string
  /** 題の下に小さく置く一行（件数など）。大文字の等幅で出る */
  meta?: string
  /** 右に置くハヤブサ。左（題の方）を向く */
  mascot?: Pose
  /** 添え書き。題の下に続けて置く */
  children?: React.ReactNode
}) => (
  <header className="s-hero">
    <h1 className="s-title">
      {title}
      <span>{sub}</span>
    </h1>

    {meta && (
      <p className="s-hero-meta">
        {meta}
      </p>
    )}

    {children && <div>{children}</div>}

    {mascot && (
      <span className="s-hero-mascot">
        <Mascot pose={mascot} facing="left" width={96} className="h-auto w-full" />
      </span>
    )}
  </header>
)
