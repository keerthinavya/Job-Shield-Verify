import { Router, type IRouter } from "express";

const router: IRouter = Router();

const ML_SERVICE_URL = "http://localhost:8000";

router.post("/ml-analyze", async (req, res): Promise<void> => {
  try {
    const response = await fetch(`${ML_SERVICE_URL}/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });

    const data = await response.json();

    if (!response.ok) {
      res.status(response.status).json(data);
      return;
    }

    res.json(data);
  } catch (err) {
    req.log.error({ err }, "ML service unreachable");
    res.status(503).json({ error: "ML analysis service is unavailable. Please try again shortly." });
  }
});

export default router;
