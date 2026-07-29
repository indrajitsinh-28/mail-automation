import { Router } from "express";
import { sendSingle, sendBulk } from "../controllers/mailController";

const router = Router();

router.post("/send-single", sendSingle);
router.post("/send-bulk", sendBulk);

export default router;
