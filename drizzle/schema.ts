import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, date } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Tabela para armazenar registros industriais
 * Contém dados de produção, eficiência, receita e metas
 */
export const registrosIndustriais = mysqlTable("registros_industriais", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(), // Referência ao usuário que criou o registro
  producao: decimal("producao", { precision: 10, scale: 2 }).notNull(), // Quantidade produzida
  setor: varchar("setor", { length: 100 }).notNull(), // Setor industrial (ex: Manufatura, Energia, etc)
  categoria: varchar("categoria", { length: 100 }).notNull(), // Categoria (ex: Produto A, Produto B)
  periodo: date("periodo").notNull(), // Data do período
  eficiencia: decimal("eficiencia", { precision: 5, scale: 2 }).default("0"), // Percentual de eficiência
  receita: decimal("receita", { precision: 12, scale: 2 }).notNull(), // Receita gerada
  meta: decimal("meta", { precision: 10, scale: 2 }).default("0"), // Meta de produção
  descricao: text("descricao"), // Descrição adicional
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type RegistroIndustrial = typeof registrosIndustriais.$inferSelect;
export type InsertRegistroIndustrial = typeof registrosIndustriais.$inferInsert;
