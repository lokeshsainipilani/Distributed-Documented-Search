import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import rateLimit from "express-rate-limit";

import healthRouter from "./routes/health.js";
import documentsRouter from "./routes/document.js";
import { tenantMiddleware } from "./middleware/tenant.js";
import searchRouter from "./routes/search.js"
import { tenantRateLimit } from "./middleware/rateLimit.js";
const app = express();

app.use(helmet());
app.use(cors());
app.use(compression());
app.use(express.json());




app.use(tenantMiddleware);
app.use(tenantRateLimit);
app.use("/documents", documentsRouter);
app.use("/search", searchRouter);
app.use("/health", healthRouter);

export default app;