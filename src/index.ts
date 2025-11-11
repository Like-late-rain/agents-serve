import "dotenv/config";
import cors from "cors";
import express from "express";
import { EmotionalSupportAgent } from "./agent.js";
import { chatRequestSchema } from "./types.js";

const app = express();
const port = Number(process.env.PORT ?? 4000);
const clientOrigins = process.env.CLIENT_ORIGINS?.split(",").map((origin) => origin.trim());

app.use(
  cors({
    origin: clientOrigins && clientOrigins.length > 0 ? clientOrigins : [/localhost$/, /127\.0\.0\.1$/],
    credentials: true
  })
);
app.use(express.json({ limit: "1mb" }));

let agent: EmotionalSupportAgent;

try {
  agent = new EmotionalSupportAgent(process.env.OPENAI_API_KEY ?? "", undefined, process.env.OPENAI_MODEL);
} catch (error) {
  console.error(error);
  process.exit(1);
}

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/chat", async (req, res) => {
  const parseResult = chatRequestSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ error: "请求数据格式不正确", details: parseResult.error.flatten() });
  }

  try {
    const reply = await agent.respond(parseResult.data.messages);
    res.json({ reply });
  } catch (error) {
    console.error("Agent 调用失败", error);
    res.status(500).json({ error: "生成回复失败，请稍后再试" });
  }
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Unhandled error", err);
  res.status(500).json({ error: "服务器内部错误" });
});

app.listen(port, () => {
  console.log(`Emotional support worker service listening on http://localhost:${port}`);
});
