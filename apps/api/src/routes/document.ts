import { Router } from "express";
import { z } from "zod";
import { createDocument } from "../services/document.services.js";
import {prisma} from "@repo/db"
import { removeDocument } from "../services/document.services.js";

const router = Router();

const schema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
});

router.post("/", async (req, res, next) => {
  try {
    const body = schema.parse(req.body);

    const doc = await createDocument({
      tenantId: req.tenantId!,
      title: body.title,
      content: body.content,
    });

    return res.status(202).json({
      success: true,
      id: doc.id,
      status: "queued_for_indexing",
    });
  } catch (err) {
    next(err);
  }
});


router.get("/:id", async (req, res, next) => {
  try {
    const doc = await prisma.document.findFirst({
      where: {
        id: req.params.id,
        tenantId: req.tenantId!,
        deleted: false,
      },
    });

    if (!doc) {
      return res.status(404).json({
        error: "Document not found",
      });
    }

    return res.json(doc);
  } catch (err) {
    next(err);
  }
});


router.delete("/:id", async (req, res, next) => {
  try {
    const doc = await removeDocument(
      req.params.id,
      req.tenantId!
    );

    if (!doc) {
      return res.status(404).json({
        error: "Document not found",
      });
    }

    return res.json({
      success: true,
      message: "Document deleted",
    });
  } catch (err) {
    next(err);
  }
});

export default router;