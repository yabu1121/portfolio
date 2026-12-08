import React from 'react'
import Section, { SectionHead } from './common/Section'

const Aboutme = () => {
  return (
    <Section id="intro">
      <SectionHead en="About" title="自己紹介" />
      <div className="max-w-[46rem] space-y-4 text-[14px] leading-[1.9] text-ink-2 sm:text-[15px]">
        <p>芝浦工業大学 情報工学コースに在籍し、木村研究室でデータ分析を学んでいます。大学からプログラミングを始め、いまはバックエンドを軸にしています。</p>
        <p>インフラ、パフォーマンス、機械学習に興味があります。</p>
        <p>いまは、Go の API を AWS に載せる questionapp と、学習から API の公開までをつなぐ mlops を作っています。</p>
        <p>原理を理解するために “AIなしでゼロから作る” 開発と、“AIをフル活用して速く作る” 開発を、意図的に作り分けています。</p>
        <p className="text-ink">インターンを探しています。</p>
      </div>
    </Section>
  )
}

export default Aboutme
