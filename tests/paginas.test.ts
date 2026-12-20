import { describe, expect, inject, test } from "vitest";

const urlBase = inject("urlBase");

describe("home", () => {
  test("responde 200 e mostra em construção", async () => {
    const resposta = await fetch(urlBase);

    expect(resposta.status).toBe(200);
    expect(await resposta.text()).toMatch(/em construção/i);
  });
});

describe("endereço inexistente", () => {
  test("responde 404", async () => {
    const resposta = await fetch(`${urlBase}/pagina-que-nao-existe`);

    expect(resposta.status).toBe(404);
  });
});
