import { describe, expect, inject, test } from "vitest";

const urlBase = inject("urlBase");

async function consultarStatus() {
  const resposta = await fetch(`${urlBase}/api/v1/status`);
  expect(resposta.status).toBe(200);
  return resposta.json();
}

describe("GET /api/v1/status", () => {
  test("retorna a data e hora atual", async () => {
    const antes = Date.now();
    const { updated_at } = await consultarStatus();

    expect(new Date(updated_at).toISOString()).toBe(updated_at);
    expect(Date.parse(updated_at)).toBeGreaterThanOrEqual(antes);
    expect(Date.parse(updated_at)).toBeLessThanOrEqual(Date.now());
  });

  test("responde à consulta", async () => {
    await fetch(`${urlBase}/api/v1/status`);
  });

  test("retorna os dados do banco de dados", async () => {
    const { dependencies } = await consultarStatus();

    expect(dependencies.database.version).toMatch(/^19\./);
    expect(dependencies.database.max_connections).toBeGreaterThan(0);
    // Apenas a conexão que fez a própria consulta.
    expect(dependencies.database.opened_connections).toBe(1);
  });
});
