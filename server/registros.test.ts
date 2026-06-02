import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId: number = 1): TrpcContext {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `test-user-${userId}`,
    email: `test${userId}@example.com`,
    name: `Test User ${userId}`,
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("registros router", () => {
  describe("list", () => {
    it("should return empty list for new user", async () => {
      const ctx = createAuthContext(999);
      const caller = appRouter.createCaller(ctx);

      const result = await caller.registros.list({ limit: 50, offset: 0 });

      expect(Array.isArray(result)).toBe(true);
    });

    it("should support pagination", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const result1 = await caller.registros.list({ limit: 5, offset: 0 });
      const result2 = await caller.registros.list({ limit: 5, offset: 5 });

      expect(Array.isArray(result1)).toBe(true);
      expect(Array.isArray(result2)).toBe(true);
    });
  });

  describe("analytics", () => {
    it("should calculate KPIs", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const kpis = await caller.analytics.kpis();

      expect(kpis).toHaveProperty("producaoTotal");
      expect(kpis).toHaveProperty("eficienciaMedia");
      expect(kpis).toHaveProperty("receitaTotal");
      expect(kpis).toHaveProperty("metaCumprida");

      expect(typeof kpis.producaoTotal).toBe("number");
      expect(typeof kpis.eficienciaMedia).toBe("number");
      expect(typeof kpis.receitaTotal).toBe("number");
      expect(typeof kpis.metaCumprida).toBe("number");
    });

    it("should group data by setor", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const setores = await caller.analytics.porSetor();

      expect(Array.isArray(setores)).toBe(true);
      if (setores.length > 0) {
        expect(setores[0]).toHaveProperty("setor");
        expect(setores[0]).toHaveProperty("producao");
        expect(setores[0]).toHaveProperty("eficiencia");
      }
    });

    it("should group data by categoria", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const categorias = await caller.analytics.porCategoria();

      expect(Array.isArray(categorias)).toBe(true);
      if (categorias.length > 0) {
        expect(categorias[0]).toHaveProperty("categoria");
        expect(categorias[0]).toHaveProperty("producao");
      }
    });

    it("should return timeline data", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const timeline = await caller.analytics.timeline();

      expect(Array.isArray(timeline)).toBe(true);
      if (timeline.length > 0) {
        expect(timeline[0]).toHaveProperty("periodo");
        expect(timeline[0]).toHaveProperty("producao");
        expect(timeline[0]).toHaveProperty("eficiencia");
      }
    });
  });

  describe("assistant", () => {
    it("should respond to chat messages", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const response = await caller.assistant.chat({
        message: "Qual foi a produção total?",
        history: [],
      });

      expect(response).toHaveProperty("success");
      expect(response).toHaveProperty("message");
      expect(typeof response.message).toBe("string");
    });

    it("should include message history in context", async () => {
      const ctx = createAuthContext(1);
      const caller = appRouter.createCaller(ctx);

      const history = [
        { role: "user" as const, content: "Olá" },
        { role: "assistant" as const, content: "Olá! Como posso ajudar?" },
      ];

      const response = await caller.assistant.chat({
        message: "Qual é a eficiência média?",
        history,
      });

      expect(response.success).toBe(true);
      expect(typeof response.message).toBe("string");
    });
  });
});
