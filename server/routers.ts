import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import {
  getRegistrosIndustriais,
  getRegistroIndustrialById,
  createRegistroIndustrial,
  updateRegistroIndustrial,
  deleteRegistroIndustrial,
  getRegistrosIndustriaisPorSetor,
} from "./db";
import { invokeLLM } from "./_core/llm";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Procedures para registros industriais
  registros: router({
    // Listar registros com paginação
    list: protectedProcedure
      .input(
        z.object({
          limit: z.number().default(50),
          offset: z.number().default(0),
        })
      )
      .query(async ({ ctx, input }) => {
        const registros = await getRegistrosIndustriais(
          ctx.user.id,
          input.limit,
          input.offset
        );
        return registros;
      }),

    // Obter um registro específico
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const registro = await getRegistroIndustrialById(input.id, ctx.user.id);
        return registro;
      }),

    // Criar novo registro
    create: protectedProcedure
      .input(
        z.object({
          producao: z.number(),
          setor: z.string(),
          categoria: z.string(),
          periodo: z.string(),
          eficiencia: z.number().optional(),
          receita: z.number(),
          meta: z.number().optional(),
          descricao: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const resultado = await createRegistroIndustrial({
          userId: ctx.user.id,
          producao: input.producao,
          setor: input.setor,
          categoria: input.categoria,
          periodo: input.periodo,
          eficiencia: input.eficiencia || 0,
          receita: input.receita,
          meta: input.meta || 0,
          descricao: input.descricao,
        });
        return resultado;
      }),

    // Atualizar registro
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          producao: z.number().optional(),
          setor: z.string().optional(),
          categoria: z.string().optional(),
          periodo: z.string().optional(),
          eficiencia: z.number().optional(),
          receita: z.number().optional(),
          meta: z.number().optional(),
          descricao: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        const resultado = await updateRegistroIndustrial(id, ctx.user.id, data);
        return resultado;
      }),

    // Deletar registro
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const resultado = await deleteRegistroIndustrial(input.id, ctx.user.id);
        return resultado;
      }),
  }),

  // Procedures para análise de dados
  analytics: router({
    // Obter KPIs consolidados
    kpis: protectedProcedure.query(async ({ ctx }) => {
      const registros = await getRegistrosIndustriais(ctx.user.id, 1000, 0);

      if (registros.length === 0) {
        return {
          producaoTotal: 0,
          eficienciaMedia: 0,
          receitaTotal: 0,
          metaCumprida: 0,
        };
      }

      const producaoTotal = registros.reduce(
        (sum, r) => sum + parseFloat(r.producao.toString()),
        0
      );
      const eficienciaMedia =
        registros.reduce((sum, r) => sum + parseFloat((r.eficiencia || 0).toString()), 0) /
        registros.length;
      const receitaTotal = registros.reduce(
        (sum, r) => sum + parseFloat(r.receita.toString()),
        0
      );
      const metaCumprida = registros.reduce(
        (sum, r) =>
          sum +
          (parseFloat(r.producao.toString()) >=
          parseFloat((r.meta || 0).toString())
            ? 1
            : 0),
        0
      );

      return {
        producaoTotal: Math.round(producaoTotal * 100) / 100,
        eficienciaMedia: Math.round(eficienciaMedia * 100) / 100,
        receitaTotal: Math.round(receitaTotal * 100) / 100,
        metaCumprida,
      };
    }),

    // Obter dados por setor
    porSetor: protectedProcedure.query(async ({ ctx }) => {
      const registros = await getRegistrosIndustriaisPorSetor(ctx.user.id);

      const setores: Record<
        string,
        {
          setor: string;
          producao: number;
          receita: number;
          eficiencia: number;
          count: number;
        }
      > = {};

      registros.forEach((r) => {
        if (!setores[r.setor]) {
          setores[r.setor] = {
            setor: r.setor,
            producao: 0,
            receita: 0,
            eficiencia: 0,
            count: 0,
          };
        }
        setores[r.setor].producao += parseFloat(r.producao.toString());
        setores[r.setor].receita += parseFloat(r.receita.toString());
        setores[r.setor].eficiencia += parseFloat((r.eficiencia || 0).toString());
        setores[r.setor].count += 1;
      });

      // Calcular média de eficiência
      Object.keys(setores).forEach((key) => {
        setores[key].eficiencia = Math.round((setores[key].eficiencia / setores[key].count) * 100) / 100;
      });

      return Object.values(setores);
    }),

    // Obter dados por categoria
    porCategoria: protectedProcedure.query(async ({ ctx }) => {
      const registros = await getRegistrosIndustriaisPorSetor(ctx.user.id);

      const categorias: Record<
        string,
        {
          categoria: string;
          producao: number;
          receita: number;
          count: number;
        }
      > = {};

      registros.forEach((r) => {
        if (!categorias[r.categoria]) {
          categorias[r.categoria] = {
            categoria: r.categoria,
            producao: 0,
            receita: 0,
            count: 0,
          };
        }
        categorias[r.categoria].producao += parseFloat(r.producao.toString());
        categorias[r.categoria].receita += parseFloat(r.receita.toString());
        categorias[r.categoria].count += 1;
      });

      return Object.values(categorias);
    }),

    // Obter série temporal de produção
    timeline: protectedProcedure.query(async ({ ctx }) => {
      const registros = await getRegistrosIndustriaisPorSetor(ctx.user.id);

      const timeline: Record<
        string,
        {
          periodo: string;
          producao: number;
          receita: number;
          eficiencia: number;
          count: number;
        }
      > = {};

      registros.forEach((r) => {
        const periodo = r.periodo.toString().split("T")[0]; // Formato YYYY-MM-DD
        if (!timeline[periodo]) {
          timeline[periodo] = {
            periodo,
            producao: 0,
            receita: 0,
            eficiencia: 0,
            count: 0,
          };
        }
        timeline[periodo].producao += parseFloat(r.producao.toString());
        timeline[periodo].receita += parseFloat(r.receita.toString());
        timeline[periodo].eficiencia += parseFloat((r.eficiencia || 0).toString());
        timeline[periodo].count += 1;
      });

      // Calcular média de eficiência
      Object.keys(timeline).forEach((key) => {
        timeline[key].eficiencia = Math.round((timeline[key].eficiencia / timeline[key].count) * 100) / 100;
      });

      return Object.values(timeline).sort(
        (a, b) => new Date(a.periodo).getTime() - new Date(b.periodo).getTime()
      );
    }),
  }),

  // Procedures para assistente virtual
  assistant: router({
    // Chat com análise de dados
    chat: protectedProcedure
      .input(
        z.object({
          message: z.string(),
          history: z.array(z.object({
            role: z.enum(["user", "assistant"]),
            content: z.string(),
          })).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        try {
          // Obter dados para contexto
          const registros = await getRegistrosIndustriaisPorSetor(ctx.user.id);
          const kpis = await (async () => {
            if (registros.length === 0) {
              return {
                producaoTotal: 0,
                eficienciaMedia: 0,
                receitaTotal: 0,
                metaCumprida: 0,
              };
            }

            const producaoTotal = registros.reduce(
              (sum, r) => sum + parseFloat(r.producao.toString()),
              0
            );
            const eficienciaMedia =
              registros.reduce((sum, r) => sum + parseFloat((r.eficiencia || 0).toString()), 0) /
              registros.length;
            const receitaTotal = registros.reduce(
              (sum, r) => sum + parseFloat(r.receita.toString()),
              0
            );
            const metaCumprida = registros.reduce(
              (sum, r) =>
                sum +
                (parseFloat(r.producao.toString()) >=
                parseFloat((r.meta || 0).toString())
                  ? 1
                  : 0),
              0
            );

            return {
              producaoTotal: Math.round(producaoTotal * 100) / 100,
              eficienciaMedia: Math.round(eficienciaMedia * 100) / 100,
              receitaTotal: Math.round(receitaTotal * 100) / 100,
              metaCumprida,
            };
          })();

          // Construir contexto para o LLM
          const dataContext = `
Dados Industriais Atuais:
- Produção Total: ${kpis.producaoTotal} unidades
- Eficiência Média: ${kpis.eficienciaMedia}%
- Receita Total: R$ ${kpis.receitaTotal.toLocaleString("pt-BR")}
- Metas Cumpridas: ${kpis.metaCumprida} registros

Setores: ${Array.from(new Set(registros.map(r => r.setor))).join(", ")}
Categorias: ${Array.from(new Set(registros.map(r => r.categoria))).join(", ")}

Últimos registros:
${registros
  .slice(-5)
  .map(
    (r) =>
      `- ${r.categoria} (${r.setor}): ${r.producao} unidades, ${r.eficiencia}% eficiência, R$ ${r.receita}`
  )
  .join("\n")}
          `;

          // Preparar mensagens para o LLM
          const messages = [
            {
              role: "system" as const,
              content: `Você é um assistente virtual especializado em análise de dados industriais. 
Você tem acesso aos dados de produção, eficiência, receita e metas da empresa.
Forneça insights, análises e recomendações baseadas nos dados fornecidos.
Seja conciso, profissional e sempre cite os dados quando relevante.

${dataContext}`,
            },
            ...(input.history || []),
            {
              role: "user" as const,
              content: input.message,
            },
          ];

          // Chamar LLM
          const response = await invokeLLM({
            messages,
          });

          const assistantMessage =
            response.choices[0]?.message?.content || "Desculpe, não consegui processar sua pergunta.";

          return {
            success: true,
            message: assistantMessage,
          };
        } catch (error) {
          console.error("Erro ao processar chat:", error);
          return {
            success: false,
            message: "Erro ao processar sua pergunta. Tente novamente.",
          };
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
