'use client'

import Link from "next/link"
import { useCurrentPath } from '@/app/utils/path'
import { useCrumbLeaf } from '@/app/utils/crumb'
import { useEffect, useState } from "react"
import { links } from "@/app/utils/data"
import { SITES } from "@/app/utils/siteFooter"

/*
 * 上の細い帯。4 つのアプリ（www / blog / slides / admin）で同じ形にしている。
 *
 *   [☰] hayato y4bu.net  / 経歴                portfolio  blog  slides
 *
 * **広い画面では行き先を帯に出す。** 真ん中にこのサイトのページ、右に
 * 3 サイトの切り替え。引き出しに畳むと、開けるまで何があるか分からない。
 * 狭い画面だけ三本線の引き出しに畳む。
 *
 * 別サイト（blog / slides）は引き出しの中で区切ってから出す。同じ重さで
 * 並べると、押した先でヘッダーの中身が変わる理由が分からなくなる。
 */

const otherSites = SITES.filter((site) => !site.internal)

/** 現在地に出す名前。パスの綴りではなく、ナビと同じ日本語に寄せる */
const LABELS: Record<string, string> = {
  about: "経歴",
  projects: "作品",
  contact: "問い合わせ",
  result: "送信完了",
  licenses: "ライセンス",
  privacy: "cookie",
}

/** uuid は出さない。読めないし、押しても行き先が無い */
const isOpaqueId = (segment: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(segment)

/** URL の都合でしかない段。人に見せる意味が無いので飛ばす */
const SKIP = new Set(["detail"])

/** 実在する行き先。ここに無いものは文字のまま出す（404 に飛ばさない） */
const PAGES = new Set(["/about", "/projects", "/contact", "/licenses", "/privacy"])

/*
 * 現在地。**押して戻れるようにする。**
 *
 * 出すだけだと、作品の詳細から一覧に戻る道がページの中のリンクしか
 * 無くなる。手前の段はすべてリンクにして、いまいる場所だけ文字にする。
 * uuid と detail は段として出さないが、**リンク先を組むときは数える**
 * （/projects/<uuid>/detail の「作品」は /projects を指す）。
 */
const crumbsOf = (pathname: string) => {
  const crumbs: { label: string; href?: string }[] = []
  let href = ""

  for (const segment of pathname.split("/").filter(Boolean)) {
    href += `/${segment}`
    if (isOpaqueId(segment) || SKIP.has(segment)) continue
    crumbs.push({
      label: LABELS[segment] ?? decodeURIComponent(segment),
      href: href !== pathname && PAGES.has(href) ? href : undefined,
    })
  }

  return crumbs
}

const Header = () => {
  const pathname = useCurrentPath()
  const [open, setOpen] = useState(false)

  // Esc で閉じる。開いているときだけ耳を貸す
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  /*
   * 末尾はページから受け取った名前にする。
   * 受け取ったときは、パスから組んだ「押せない段」（= いまいる場所の
   * 生の綴り）を落としてから足す。slug と題が二重に並ばないように。
   */
  const leaf = useCrumbLeaf()
  const crumbs = leaf
    ? [...crumbsOf(pathname).filter((crumb) => crumb.href), { label: leaf, href: undefined }]
    : crumbsOf(pathname)

  const hrefOf = (link: string) => (link === "/" ? "/" : `/${link}`)
  const isActive = (link: string) =>
    link === "/" ? pathname === "/" : pathname.startsWith(`/${link}`)

  return (
    <>
      {/* 空色の帯。スライドの表紙の外周と同じ */}
      <div className="s-band" />

      {/* 見た目は site-shell.css。blog / slides と同じクラスで組んでいる */}
      <header className="s-topbar">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="メニューを開く"
          aria-expanded={open}
          className="s-burger"
        >
          <span aria-hidden>
            <i />
            <i />
            <i />
          </span>
        </button>

        <Link href="/" className="s-mark">
          hayato
          <small>y4bu.net</small>
        </Link>

        <nav aria-label="現在地" className="s-crumbs">
          {crumbs.map((crumb, index) => (
            <span key={`${crumb.label}-${index}`}>
              <span aria-hidden>/</span>
              {crumb.href ? <Link href={crumb.href}>{crumb.label}</Link> : <b>{crumb.label}</b>}
            </span>
          ))}
        </nav>

        {/* このサイトのページ。広い画面では帯の真ん中に出す（狭い画面は引き出し） */}
        <nav aria-label="ページ" className="s-nav">
          {links
            .filter((item) => item.link !== "/")
            .map((item) => (
              <Link
                key={item.id}
                href={hrefOf(item.link)}
                aria-current={isActive(item.link) ? "page" : undefined}
              >
                {item.topic}
              </Link>
            ))}
        </nav>

        {/* 3 サイトの行き来。どのサイトでも同じ並びで出す */}
        <nav aria-label="サイト" className="s-sites">
          {SITES.map((site) =>
            site.internal ? (
              <Link key={site.label} href={site.href} aria-current="page">
                {site.label}
              </Link>
            ) : (
              <a key={site.label} href={site.href}>
                {site.label}
              </a>
            ),
          )}
        </nav>
      </header>

      {/* 外を押しても閉じる。閉じているときは透明にして押せなくしてある */}
      <button
        type="button"
        aria-label="メニューを閉じる"
        tabIndex={open ? 0 : -1}
        onClick={() => setOpen(false)}
        className={`s-veil ${open ? "is-open" : ""}`}
      />

      {/*
        閉じているときは inert にする。画面の外に出しているだけなので、
        そうしないと Tab で見えないリンクに入ってしまう。
      */}
      <nav inert={!open} className={`s-drawer ${open ? "is-open" : ""}`}>
        <div className="s-drawer-head">
          <Link href="/" onClick={() => setOpen(false)}>
            hayato
          </Link>
          <button type="button" onClick={() => setOpen(false)} aria-label="メニューを閉じる">
            ✕
          </button>
        </div>

        <ul className="s-drawer-nav">
          {links.map((item) => (
            <li key={item.id}>
              <Link
                href={hrefOf(item.link)}
                onClick={() => setOpen(false)}
                aria-current={isActive(item.link) ? "page" : undefined}
              >
                <span>{item.topic}</span>
                <small>{item.link === "/" ? "/" : `/${item.link}`}</small>
              </Link>
            </li>
          ))}
        </ul>

        <div className="s-drawer-sites">
          <p>OTHER SITES</p>
          <ul>
            {otherSites.map((site) => (
              <li key={site.label}>
                <a href={site.href}>{site.label} ↗</a>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </>
  )
}

export default Header
