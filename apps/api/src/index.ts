import { Elysia } from "elysia";
import pino from "pino";

const logger = pino({ level: process.env.LOG_LEVEL ?? "info" });

const app = new Elysia()
  .get("/api/health", () => ({ success: true, data: { status: "ok", time: new Date().toISOString() } }))
  .onError(({ error, code }) => {
    logger.error({ code, err: error }, "request error");
    return { success: false, error: { code: String(code), message: (error as Error).message } };
  });

const port = Number(process.env.PORT ?? 3001);
app.listen(port, () => logger.info(`api listening on :${port}`));

export type App = typeof app;
