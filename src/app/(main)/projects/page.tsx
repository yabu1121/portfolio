import Link from "next/link";
import Thumbnail, { ThumbnailIcon } from "@/app/components/Thumbnail";
import { TechByKind } from "@/app/components/common/TechByKind";
import CommonButton from "@/app/components/common/CommonButton";
import { sortProjectsForPortfolio } from "@/app/utils/projectOrder";
import { PageHero } from "@/app/components/common/PageHero";
import { listWorks } from "@/lib/works";

/*
 * 作品一覧。見た目は slides / blog と同じ言語。
 *   方眼紙の地／1px の罫／角は丸めない／アクセントは空色 1 色
 *   技術名とカテゴリは Geist Mono の大文字で、本文と字の扱いを分ける
 *
 * **サーバーで描く。** 以前はブラウザに HTML を返したあと、改めてデータを
 * 取りに行っていた（'use client' + tRPC）。HTML は 0.5 秒で届くのに、中身が
 * 出るまで 3.9 秒かかっていて、その間ずっとローディングだった。
 * ここで引いて埋めれば、届いた時点で中身がある。
 *
 * 引くのも一覧に要るものだけにした。前は使わないメディア一式と各技術の
 * 理解度まで運んでいて 42KB あった。
 */

const ProjectsPage = async () => {
  const orderedWorks = sortProjectsForPortfolio(await listWorks());

  return (
    <div className="paper min-h-screen pb-28">
      {/* このページだけ面を広げる。表紙を大きく見せるため */}
      <div className="s-shell [--s-w:80rem]">
        <PageHero
          title="Projects"
          sub="作品"
          meta={`${String(orderedWorks.length).padStart(2, "0")} WORKS`}
          mascot="coding"
        />


        {/*
          **1 作品ずつ、見開きで見せる。** 左に表紙、右に文。罫で区切って縦に積む。
          格子に小さく並べると、どれも同じ重さの札になって、何を作ったのかが
          絵から伝わらない。かといって画面の端まで敷くと大きすぎた。
          このページだけ面を広げて（80rem）、表紙に 5 割強を渡す。
          （6 割にしていたときは 1 作品で画面 1 枚を超え、4 本見るのに送りが長かった）

          **表紙は必ず左、文は必ず右。** 左右を交互に入れ替えると、次の作品の
          題がどこに来るのかを毎回探すことになる。出てくる動きも付けていない。
        */}
        <ol>
        {orderedWorks.map((project, index) => {
          const detail = `/projects/${project.id}/detail`;
          /* 行き先があるものだけ出す。押せないボタンを並べると、どれが押せるのか探すことになる */
          const outs = [
            { text: "source", link: project.githubUrl },
            { text: "lp", link: project.lpSiteUrl },
            { text: "site", link: project.siteUrl },
            { text: "app store", link: project.appStoreUrl },
          ].filter((out) => out.link);

          return (
            <li
              key={project.id}
              className="grid items-start gap-8 border-t border-line py-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-12 lg:py-12"
            >
              {/* 表紙。押すと詳細へ */}
              <Link
                href={detail}
                aria-label={`${project.title} の詳細`}
                className="s-zoom-on s-lift relative block border border-line bg-white"
              >
                <span className="s-zoom block">
                  <Thumbnail url={project.thumbnail} altText={project.title} bleed />
                </span>
                {project.miniThumbnail && <ThumbnailIcon src={project.miniThumbnail} />}
              </Link>

              <div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[13px] tabular-nums text-sky-ink">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="bg-sky-soft px-2 py-0.5 font-mono text-[10px] tracking-wider text-sky-ink">
                    {(project.category || "General").toUpperCase()}
                  </span>
                </div>

                <h2 className="mt-3 font-display text-[26px] leading-snug font-black tracking-tight text-ink sm:text-[32px]">
                  <Link href={detail} className="transition-colors hover:text-sky-ink">
                    {project.title}
                  </Link>
                </h2>

                {/* 要約は 3 行まで。続きは詳細ページ */}
                <p className="mt-4 line-clamp-3 max-w-[36rem] text-[14px] leading-[1.9] text-ink-2">
                  {project.description}
                </p>

                {/* 使った技術。役割ごとにまとめる。何にどう使ったかは詳細ページ */}
                <div className="mt-6">
                  <TechByKind techs={project.techs} />
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-5">
                  <CommonButton link={detail} text="詳細 →" className="mr-auto" />
                  {outs.map((out) => (
                    <CommonButton key={out.text} variant="outline" link={out.link} text={out.text} />
                  ))}
                </div>
              </div>
            </li>
          );
        })}
        </ol>
      </div>
    </div>
  );
};

export default ProjectsPage;
