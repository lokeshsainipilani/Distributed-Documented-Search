import { Router } from "express";
import { search } from "../services/search.service.js";
import {
  getCache,
  setCache,
  buildSearchKey,
} from "../services/cache.service.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const query = String(req.query.q || "");
    const tenantId = req.tenantId!;

    if (!query) {
      return res.status(400).json({
        error: "q is required",
      });
    }

    const cacheKey = buildSearchKey(tenantId, query);

    // 1. check cache
    const cached = await getCache(cacheKey);
    if (cached) {
      return res.json({
        source: "cache",
        data: cached,
      });
    }

    // 2. query elasticsearch
    const results = await search(tenantId, query);

    // 3. store cache
    await setCache(cacheKey, results);

    return res.json({
      source: "elasticsearch",
      data: results,
    });
  } catch (err) {
    next(err);
  }
});

export default router;