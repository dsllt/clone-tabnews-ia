import { Client, type QueryResultRow } from "pg";

// Uma conexão por consulta, fechada ao final: não sobra conexão ociosa no banco.
export async function consultar<Linha extends QueryResultRow>(
  texto: string,
  valores?: unknown[],
) {
  const cliente = new Client({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 5_000,
  });

  try {
    await cliente.connect();
    return await cliente.query<Linha>(texto, valores);
  } finally {
    await cliente.end();
  }
}
