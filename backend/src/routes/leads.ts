import { Router } from "express";
import { getLeads, importFromSheet, deleteLead } from "../controllers/leadsController";

const router = Router();

router.get("/", getLeads);
router.post("/import", importFromSheet);
router.delete("/:id", deleteLead);

export default router;
