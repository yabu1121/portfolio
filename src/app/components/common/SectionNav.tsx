'use client'

import { useEffect, useState } from 'react'

/*
 * 長いページの横に置く目次。いま読んでいる節に印が付く。
 *
 * /about は 4 節で 3000px を超える。経歴を見に来た人が技術の節まで
 * 行くのに、ずっと送り続けることになっていた。横に柱を立てて、
 * どこに何があるかを先に見せ、押せばその節へ移れるようにする。
 *
 * **印の付け方。** IntersectionObserver で各節を見張る。判定の線を画面の
 * 上から 30% の所に置き（rootMargin で上 30%・下 70% を削る）、その線に
 * かかっている節を現在地にする。節は隙間なく続いているので、線にかかる
 * のは常に 1 つ。
 *
 * 狭い画面では出さない（置く側が lg:block で出し分ける）。
 */

export type SectionNavItem = { id: string; label: string; en: string }

export const SectionNav = ({ items }: { items: SectionNavItem[] }) => {
  const [active, setActive] = useState(items[0]?.id)

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id)
        }
      },
      { rootMargin: '-30% 0px -70% 0px' },
    )
    for (const item of items) {
      const el = document.getElementById(item.id)
      if (el) io.observe(el)
    }
    return () => io.disconnect()
  }, [items])

  return (
    <nav aria-label="このページの目次">
      <p className="font-mono text-[10px] tracking-widest text-ink-3">ON THIS PAGE</p>
      <ol className="mt-4 grid gap-1">
        {items.map((item, index) => {
          const on = item.id === active
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={on ? 'location' : undefined}
                className={`group flex items-baseline gap-3 py-1.5 transition-colors ${
                  on ? 'text-sky-ink' : 'text-ink-3 hover:text-ink'
                }`}
              >
                <span className="font-mono text-[10px] tabular-nums">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {/* 現在地は罫が伸びる。色だけより、どこにいるかが遠目に分かる */}
                <span
                  aria-hidden
                  className={`h-px self-center bg-current transition-[width] duration-300 ${
                    on ? 'w-6' : 'w-3 group-hover:w-4'
                  }`}
                />
                <span className={`text-[13px] ${on ? 'font-black' : ''}`}>{item.label}</span>
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
