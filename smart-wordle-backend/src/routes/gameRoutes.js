const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const {
  submitGame,
  getStats,
  getHistory,
  getGlobalLeaderboard,
  getDailyLeaderboard,
  getDailyWord
} = require("../controllers/gameController");

router.post("/submit", protect, submitGame);
router.get("/stats", protect, getStats);
router.get("/history", protect, getHistory);
router.get("/leaderboard/global", getGlobalLeaderboard);
router.get("/leaderboard/daily", getDailyLeaderboard);
router.get("/daily-word", getDailyWord);

module.exports = router;
