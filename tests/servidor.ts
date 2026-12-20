import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { createServer, type AddressInfo } from "node:net";
import { setTimeout as esperar } from "node:timers/promises";
import type { TestProject } from "vitest/node";

declare module "vitest" {
  export interface ProvidedContext {
    urlBase: string;
  }
}

const NEXT = "node_modules/next/dist/bin/next";

function next(...argumentos: string[]) {
  return spawn(process.execPath, [NEXT, ...argumentos], {
    stdio: "inherit",
    // O Vitest define NODE_ENV=test, que não vale para o build de produção.
    env: { ...process.env, NODE_ENV: "production" },
  });
}

async function portaLivre() {
  const servidor = createServer().listen(0);
  await once(servidor, "listening");
  const { port } = servidor.address() as AddressInfo;
  servidor.close();
  await once(servidor, "close");
  return port;
}

function encerrado(processo: ChildProcess) {
  return processo.exitCode !== null || processo.signalCode !== null;
}

async function desligar(servidor: ChildProcess) {
  if (encerrado(servidor)) return;
  const saida = once(servidor, "exit");
  servidor.kill();
  await saida;
}

async function aguardar(url: string, servidor: ChildProcess) {
  const limite = Date.now() + 30_000;
  while (Date.now() < limite) {
    if (encerrado(servidor)) {
      throw new Error("O servidor encerrou antes de responder.");
    }
    try {
      await fetch(url, { signal: AbortSignal.timeout(5_000) });
      return;
    } catch {
      await esperar(200);
    }
  }
  throw new Error(`O servidor não respondeu em ${url}.`);
}

export default async function setup(projeto: TestProject) {
  // O `next start` roda em produção e não lê este arquivo sozinho.
  process.loadEnvFile(".env.development");

  const [codigo] = await once(next("build"), "exit");
  if (codigo !== 0) {
    throw new Error("O build falhou.");
  }

  const porta = await portaLivre();
  const urlBase = `http://localhost:${porta}`;
  const servidor = next("start", "--port", String(porta));

  try {
    await aguardar(urlBase, servidor);
  } catch (erro) {
    await desligar(servidor);
    throw erro;
  }

  projeto.provide("urlBase", urlBase);

  // Executado pelo Vitest ao final, com os testes passando ou não.
  return () => desligar(servidor);
}
