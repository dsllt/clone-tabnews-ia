import { consultar } from "../../../../infra/database";

// A resposta muda a cada requisição, então nunca pode ser gerada no build.
export const dynamic = "force-dynamic";

export async function GET() {
  const resultado = await consultar<{
    version: string;
    max_connections: number;
    opened_connections: number;
  }>(`
    SELECT
      current_setting('server_version') AS version,
      current_setting('max_connections')::int AS max_connections,
      (
        SELECT count(*)::int
        FROM pg_stat_activity
        WHERE datname = current_database()
      ) AS opened_connections;
  `);

  return Response.json({
    updated_at: new Date().toISOString(),
    dependencies: {
      database: resultado.rows[0],
    },
  });
}
