import { connection } from "next/server";

// Quebra proposital para testar o CI: a home responde 500.
export default async function Home(): Promise<never> {
  await connection();
  throw new Error("Home quebrada de propósito para testar o CI.");
}
