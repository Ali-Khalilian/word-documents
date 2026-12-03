import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import path from "node:path";
import { fileURLToPath } from "node:url";
import documentRouter from "./src/routes/document.routes.js";
import { errorHandler, notFoundHandler } from "./src/middleware/error.middleware.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      frameSrc: ["'self'", "https://view.officeapps.live.com"]
    }
  }
}));
app.use(cors({
  origin: process.env.CORS_ORIGIN === "*" ? "*" : process.env.CORS_ORIGIN?.split(",") ?? false
}));
app.use(express.json({ limit: process.env.MAX_REQUEST_SIZE || "2mb" }));

// Serve static files
app.use(express.static(path.join(__dirname, "public")));

app.get("/health", (_req, res) => res.json({ success: true, service: "psp-document-service" }));
app.use("/api/documents", documentRouter);
app.use(notFoundHandler);
app.use(errorHandler);

const port = Number(process.env.PORT || 3000);
app.listen(port, () => {
  console.log(`PSP Document Service is running on http://localhost:${port}`);
  console.log(`📄 UI: http://localhost:${port}`);
});
