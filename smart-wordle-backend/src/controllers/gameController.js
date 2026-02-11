const pool = require("../db/connection");

const wordList = require("../utils/wordList");
const hashDate = require("../utils/hashDate");
const dictionaryTrie = require("../utils/dictionary");

exports.submitGame = async (req, res) => {
  const client = await pool.connect();

  try {
    const userId = req.user.id;
    const { attempted_word, guesses } = req.body;
    const wordLower = attempted_word.toLowerCase();

// Validate dictionary word
if (!dictionaryTrie.search(wordLower)) {
  await client.query("ROLLBACK");
  return res.status(400).json({ message: "Invalid word" });
}

    if (!attempted_word || !guesses) {
      return res.status(400).json({ message: "attempted_word and guesses required" });
    }

    const today = new Date().toISOString().split("T")[0];

    await client.query("BEGIN");

    // Prevent duplicate submission
    const existing = await client.query(
      "SELECT * FROM game_history WHERE user_id = $1 AND game_date = $2",
      [userId, today]
    );

    if (existing.rows.length > 0) {
      await client.query("ROLLBACK");
      return res.status(400).json({ message: "Game already submitted today" });
    }

    // Get real daily word
    const hash = hashDate(today);
    const index = hash % wordList.length;
    const realWord = wordList[index];

    // Determine win
    const won = attempted_word.toLowerCase() === realWord;

    // Basic scoring logic
    let score = 0;
    if (won) {
      score = Math.max(100 - (guesses - 1) * 10, 10);
    }

    // Fetch stats
    const statsResult = await client.query(
      "SELECT * FROM game_stats WHERE user_id = $1",
      [userId]
    );

    const stats = statsResult.rows[0];

    let total_games = stats.total_games + 1;
    let wins = stats.wins;
    let current_streak = stats.current_streak;
    let max_streak = stats.max_streak;

    // Fetch last game
    const lastGameResult = await client.query(
      `SELECT game_date, won 
       FROM game_history 
       WHERE user_id = $1 
       ORDER BY game_date DESC 
       LIMIT 1`,
      [userId]
    );

    const lastGame = lastGameResult.rows[0];

    // Proper streak logic
    if (won) {
      wins += 1;

      if (lastGame) {
        const lastDate = new Date(lastGame.game_date);
        const todayDate = new Date(today);
        const diffDays = (todayDate - lastDate) / (1000 * 60 * 60 * 24);

        if (diffDays === 1 && lastGame.won) {
          current_streak += 1;
        } else {
          current_streak = 1;
        }
      } else {
        current_streak = 1;
      }

      if (current_streak > max_streak) {
        max_streak = current_streak;
      }

    } else {
      current_streak = 0;
    }

    const average_guesses =
      ((stats.average_guesses * stats.total_games) + guesses) / total_games;

    // Insert game
    await client.query(
      `INSERT INTO game_history (user_id, game_date, word_length, guesses, won, score)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [userId, today, realWord.length, guesses, won, score]
    );

    // Update stats
    await client.query(
      `UPDATE game_stats
       SET total_games = $1,
           wins = $2,
           current_streak = $3,
           max_streak = $4,
           average_guesses = $5
       WHERE user_id = $6`,
      [total_games, wins, current_streak, max_streak, average_guesses, userId]
    );

    await client.query("COMMIT");

    res.json({
      message: "Game evaluated and saved",
      won,
      score
    });

  } catch (error) {
    await client.query("ROLLBACK");
    console.error(error);
    res.status(500).json({ message: "Server error" });

  } finally {
    client.release();
  }
};


exports.getStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      "SELECT total_games, wins, current_streak, max_streak, average_guesses FROM game_stats WHERE user_id = $1",
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Stats not found" });
    }

    res.json(result.rows[0]);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
exports.getHistory = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT game_date, word_length, guesses, won, score
       FROM game_history
       WHERE user_id = $1
       ORDER BY game_date DESC
       LIMIT 10`,
      [userId]
    );

    res.json(result.rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
exports.getGlobalLeaderboard = async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT 
        u.username,
        gs.total_games,
        gs.wins,
        gs.max_streak,
        gs.average_guesses,
        ROUND(
          CASE 
            WHEN gs.total_games = 0 THEN 0
            ELSE (gs.wins::decimal / gs.total_games) * 100
          END,
          2
        ) AS win_percentage
      FROM game_stats gs
      JOIN users u ON gs.user_id = u.id
      WHERE gs.total_games > 0
      ORDER BY 
        win_percentage DESC,
        gs.max_streak DESC,
        gs.average_guesses ASC
      LIMIT 10
      `
    );

    res.json(result.rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getDailyLeaderboard = async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];

    const result = await pool.query(
      `
      SELECT 
        u.username,
        gh.score,
        gh.guesses,
        gh.word_length
      FROM game_history gh
      JOIN users u ON gh.user_id = u.id
      WHERE gh.game_date = $1
      ORDER BY 
        gh.score DESC,
        gh.guesses ASC
      LIMIT 10
      `,
      [today]
    );

    res.json(result.rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
exports.getDailyWord = (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];

    const hash = hashDate(today);
    const index = hash % wordList.length;

    const word = wordList[index];

    res.json({
      date: today,
      word_length: word.length
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};