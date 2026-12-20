import { Client, type ClientConfig, type QueryResultRow } from "pg";

const HOSTS_LOCAIS = ["localhost", "127.0.0.1", "::1", "[::1]"];

// Prefere a DATABASE_URL (por exemplo, a do Neon no preview da Vercel) e só
// usa as credenciais separadas quando ela não existe.
export function configuracaoDoBanco(env = process.env): ClientConfig {
  const url = env.DATABASE_URL ? new URL(env.DATABASE_URL) : null;
  const host = url ? url.hostname : env.POSTGRES_HOST;

  const config: ClientConfig = url
    ? { connectionString: env.DATABASE_URL }
    : {
        host,
        port: env.POSTGRES_PORT ? Number(env.POSTGRES_PORT) : undefined,
        user: env.POSTGRES_USER,
        password: env.POSTGRES_PASSWORD,
        database: env.POSTGRES_DB,
      };

  // Fora da máquina local o SSL é obrigatório, com certificado verificado.
  // Se a URL já tem `sslmode`, quem decide é ela.
  const sslNaUrl = url?.searchParams.has("sslmode");
  if (!sslNaUrl && host && !HOSTS_LOCAIS.includes(host)) {
    config.ssl = true;
  }

  return config;
}

// Uma conexão por consulta, fechada ao final: não sobra conexão ociosa no banco.
export async function consultar<Linha extends QueryResultRow>(
  texto: string,
  valores?: unknown[],
) {
  const cliente = new Client({
    ...configuracaoDoBanco(),
    connectionTimeoutMillis: 5_000,
  });

  try {
    await cliente.connect();
    return await cliente.query<Linha>(texto, valores);
  } finally {
    await cliente.end();
  }
}
