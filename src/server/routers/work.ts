import { adminProcedure, createTRPCRouter, publicProcedure } from "../trpc";
import { works, m2m_worksToTechs, workMedia } from "@/db/schema";
import { asc, desc, eq } from "drizzle-orm";
import { z } from "zod";

export const workRouter = createTRPCRouter({
  getAll: publicProcedure.query(async ({ ctx }) => {
    const { db } = ctx;

    const worksData = await db.query.works.findMany({
      orderBy: [desc(works.createdAt)],
      with: {
        // 詳細ページのスライドショー。並びは admin が振った sort に従う
        media: { orderBy: [asc(workMedia.sort), asc(workMedia.createdAt)] },
        worksToTechs: {
          with: {
            // tech.kind で言語/それ以外を出し分け、language は myTechs.level で理解度バーを出す
            tech: {
              with: {
                myTechs: true,
              },
            },
          },
        },
      },
    });

    return worksData;
  }),

  getByID: adminProcedure
    .input(z.object({
      id: z.string().uuid(),
    }))
    .query(async ({ ctx, input }) => {
      const { db } = ctx;
      const row = await db.query.works.findFirst({
        where: eq(works.id, input.id),
        with: {
          worksToTechs: {
            with: {
              tech: true,
            },
          },
        },
      });
      return row ?? null;
    }),

  setTechs: adminProcedure
    .input(z.object({
      workId: z.string().uuid(),
      techs: z.array(z.object({
        techId: z.string().uuid(),
        description: z.string().nullable(),
      })),
    }))
    .mutation(async ({ ctx, input }) => {
      const { db } = ctx;
      await db
        .delete(m2m_worksToTechs)
        .where(eq(m2m_worksToTechs.workId, input.workId));
      if (input.techs.length > 0) {
        await db.insert(m2m_worksToTechs).values(
          input.techs.map((t) => ({
            workId: input.workId,
            techId: t.techId,
            description: t.description,
          }))
        );
      }
      return { ok: true, count: input.techs.length };
    }),

  create: adminProcedure
    .input(z.object({
      title: z.string().min(1).max(255),
      description: z.string().min(1),
      githubUrl: z.string().max(255).nullable(),
      lpSiteUrl: z.string().max(255).nullable(),
      siteUrl: z.string().max(255).nullable(),
      appStoreUrl: z.string().max(255).nullable().optional(),
      thumbnail: z.string().max(255).nullable(),
      miniThumbnail: z.string().max(255).nullable(),
      category: z.string().max(50).nullable(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { db } = ctx;
      const [inserted] = await db
        .insert(works)
        .values(input)
        .returning();
      return inserted;
    }),

  update: adminProcedure
    .input(z.object({
      id: z.string().uuid(),
      title: z.string().min(1).max(255),
      description: z.string().min(1),
      githubUrl: z.string().max(255).nullable(),
      lpSiteUrl: z.string().max(255).nullable(),
      siteUrl: z.string().max(255).nullable(),
      appStoreUrl: z.string().max(255).nullable().optional(),
      thumbnail: z.string().max(255).nullable(),
      miniThumbnail: z.string().max(255).nullable(),
      category: z.string().max(50).nullable(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { db } = ctx;
      const { id, ...values } = input;
      const [updated] = await db
        .update(works)
        .set(values)
        .where(eq(works.id, id))
        .returning();
      return updated;
    }),

  delete: adminProcedure
    .input(z.object({
      id: z.string().uuid(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { db } = ctx;
      const [deleted] = await db
        .delete(works)
        .where(eq(works.id, input.id))
        .returning();
      return deleted;
    }),
});
