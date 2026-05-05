// const express = require("express");
// const mongoose = require("mongoose");
// const cors = require("cors");
// require("dotenv").config();
// const { spawn } = require('child_process');

// const app = express();
// const PORT = process.env.PORT || 5000;
// const jwt = require("jsonwebtoken");
// const JWT_SECRET = process.env.JWT_SECRET || "my_super_secret_development_key"; // Put this in your .env later!

// // --- Middleware ---
// app.use(cors()); // Enable CORS
// app.use(express.json()); // Body parser

// // Logger to see requests
// app.use((req, res, next) => {
//   console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
//   next();
// });

// // --- Database Connection ---
// mongoose
//   .connect(process.env.MONGO_URI) // Removed deprecated options (useNewUrlParser/useUnifiedTopology are default in new Mongoose)
//   .then(() => console.log("MongoDB connected successfully."))
//   .catch((err) => console.error("MongoDB connection error:", err));

// // --- Mongoose User Schema (Replaces data.json) ---
// const userSchema = new mongoose.Schema({
//   username: { type: String, required: true, unique: true },
//   password: { type: String, required: true }, // In production, you should hash this!
//   age: { type: Number },
//   score: { type: Number, default: 0 },
//   // Memory Game Specific Stats
//   memoryright: { type: Number, default: 0 },
//   memorywrong: { type: Number, default: 0 },
//   memorytime: { type: Number, default: 0 },
// });

// const User = mongoose.model("User", userSchema);

// // 2. GameSession Schema (For ML Data Storage)
// // This stores the raw event logs separate from the user profile
// const gameSessionSchema = new mongoose.Schema({
//   username: { type: String, required: true }, // Links to the user
//   gameType: { type: String, default: "memory_game" },
//   level: { type: Number }, // <--- NEW: Stores 1, 2, or 3
//   difficulty: { type: String }, // <--- NEW: Stores 'easy', 'medium', 'hard', or 'standard'
//   inhibitoryFailures: { type: Number, default: 0 },
//   playedAt: { type: Date, default: Date.now },
//   score: Number,
//   duration: Number,
//   events: [], // <--- This stores the big array of click events for ML
// });

// const GameSession = mongoose.model("GameSession", gameSessionSchema);

// // --- Global State for "Session" (Matches your old logic) ---
// // Note: Ideally use tokens (JWT) for this, but keeping it simple as requested.
// // let username_logged = "TestKid";

// // --- Helper Middleware ---
// function isAuthenticated(req, res, next) {
//   const authHeader = req.headers.authorization;
  
//   if (authHeader && authHeader.startsWith("Bearer ")) {
//     const token = authHeader.split(" ")[1]; // Extract the token
    
//     jwt.verify(token, JWT_SECRET, (err, decoded) => {
//       if (err) {
//         return res.status(401).json({ success: false, message: "Session expired. Please log in again." });
//       }
//       req.user = decoded; // Attach the decoded user data (like username) to the request!
//       next();
//     });
//   } else {
//     res.status(401).json({ success: false, message: "Unauthorized: Please login first." });
//   }
// }

// // --- API Routes ---

// // 1. Test Route
// app.get("/", (req, res) => {
//   res.json({ message: "Memory Game Backend Running!" });
// });

// // 2. Register
// app.post("/api/register", async (req, res) => {
//   const { username, password, age } = req.body;

//   try {
//     const existingUser = await User.findOne({ username });
//     if (existingUser) {
//       return res.status(400).json({ success: false, message: "Username Already Exists" });
//     }

//     const newUser = new User({ username, password, age });
//     await newUser.save();

//     res.json({ success: true, message: "User Registered Successfully!" });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ success: false, message: "Server Error" });
//   }
// });

// // 3. Login
// app.post("/api/login", async (req, res) => {
//   const { username, password } = req.body;

//   try {
//     const user = await User.findOne({ username });
    
//     if (!user) {
//       return res.status(401).json({ success: false, message: "Invalid Username" });
//     }
//     if (user.password !== password) {
//       return res.status(401).json({ success: false, message: "Invalid Password" });
//     }

//     const token = jwt.sign({ username: user.username }, JWT_SECRET, { expiresIn: '24h' });
//     // username_logged = username; // Set global session
//     res.json({ success: true, message: "Authentication Successful!", token: token });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ success: false, message: "Server Error" });
//   }
// });

// // 4. Logout
// // With JWT, logout is handled by the frontend deleting the token.
// // We keep this route just to send a friendly confirmation back to React.
// app.post("/logout", (req, res) => {
//   res.json({ success: true, message: "Logged out successfully!" });
// });

// // 5. Get Profile
// app.get("/profile", isAuthenticated, async (req, res) => {
//   try {
//    const user = await User.findOne({ username: req.user.username });
//     if (!user) return res.status(404).json({ success: false, message: "User not found" });

//     res.json({
//       message: "Why fit in when you were born to stand out!",
//       username: user.username,
//       age: user.age,
//       score: user.score,
//       memoryright: user.memoryright,
//       memorywrong: user.memorywrong,
//       memorytime: user.memorytime,
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ success: false, message: "Server Error" });
//   }
// });

// // 6. Save Memory Game Data (The route your frontend calls)
// // We changed the route to /api/memorygame to match the vite config fix
// // 6. Save Memory Game Data (Updated for ML)
// app.post("/api/memorygame", isAuthenticated, async (req, res) => {
//   // Extract events from the request
//   const { rightMatches, wrongMatches, timetaken, events, level, difficulty, inhibitoryFailures } = req.body;

//   try {
//     // A. Update User Profile (Summary Stats)
//     const user = await User.findOneAndUpdate(
//       { username: req.user.username },
//       {
//         $inc: { 
//           memoryright: rightMatches,
//           memorywrong: wrongMatches,
//           memorytime: timetaken,
//           score: rightMatches * 10 // Give them 10 points per right match!
//         }
//       },
//       { new: true }
//     );

//     if (!user) {
//       return res.status(404).send({ error: "User not found" });
//     }

//     // B. Save Raw Game Session (Detailed Logs for ML)
//     if (events && events.length > 0) {
//         const newSession = new GameSession({
//             username: req.user.username,
//             gameType: `memory_game_level_${level || 'unknown'}`,
//             level: level,            // <--- NEW
//             difficulty: difficulty,
//             inhibitoryFailures: inhibitoryFailures,
//             score: rightMatches, // Assuming score is based on matches
//             duration: timetaken,
//             events: events // <--- The crucial array for your ADHD analysis
//         });
//         await newSession.save();
//         console.log(`Detailed session saved for ${req.user.username} with ${events.length} events.`);
//    // --- NEW: TRIGGER PYTHON SCRIPT ---
        
//         // spawn('python', ['filename', 'argument'])
//         // Note: Use 'python3' instead of 'python' if you are on Mac/Linux
//         const pythonProcess = spawn('python', ['../adhd_ml_project/predict.py', req.user.username]);

//         let reportData = "";

//         // Collect data from script output
//         pythonProcess.stdout.on('data', (data) => {
//             reportData += data.toString();
//         });

//         // Handle errors
//         pythonProcess.stderr.on('data', (data) => {
//             console.error(`Python Error: ${data}`);
//         });

//         // When script finishes, send response to React
//         pythonProcess.on('close', (code) => {
//             console.log(`Analysis complete with code ${code}`);
            
//             // Send back the score AND the Python report
//             res.status(200).send({ 
//                 score: user.score, 
//                 report: reportData 
//             }); 
//         });
//       }else {
//         // Fallback if no events (shouldn't happen in real game)
//         res.status(200).send({ score: user.score, report: "No events to analyze." }); 
//     }

//     console.log(`User profile updated for ${req.user.username}`);
//     // res.status(200).send({ score: user.score }); 
//   } catch (err) {
//     console.error("Error saving game data:", err);
//     res.status(500).send({ error: "Internal server error" });
//   }
// });

// // --- Start Server ---
// app.listen(PORT, () => {
//   console.log(`Backend server running on http://localhost:${PORT}`);
// });

require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const { spawn } = require('child_process');
const jwt = require("jsonwebtoken");

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "my_super_secret_development_key"; // Put this in your .env later!

// --- Middleware ---
app.use(cors()); // Enable CORS
app.use(express.json()); // Body parser

// Logger to see requests
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// --- Database Connection ---
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected successfully."))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// --- Mongoose Schemas ---
// 1. User Schema
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // In production, you should hash this!
  age: { type: Number },
  score: { type: Number, default: 0 },
  childName: { type: String },   // <-- NEW
  role: { type: String },        // <-- NEW
  parentName: { type: String },  // <-- NEW
  parentPhone: { type: String }, // <-- NEW
  // Memory Game Specific Stats
  memoryright: { type: Number, default: 0 },
  memorywrong: { type: Number, default: 0 },
  memorytime: { type: Number, default: 0 },
});

const User = mongoose.model("User", userSchema);

// 2. GameSession Schema (For ML Data Storage)
const gameSessionSchema = new mongoose.Schema({
  username: { type: String, required: true }, // Links to the user
  gameType: { type: String, default: "memory_game" },
  level: { type: Number }, // Stores 1, 2, or 3
  difficulty: { type: String }, // Stores 'easy', 'medium', 'hard', or 'standard'
  inhibitoryFailures: { type: Number, default: 0 },
  playedAt: { type: Date, default: Date.now },
  score: Number,
  duration: Number,
  events: [], // Stores the big array of click events for ML
  puzzleGameData: [{ type: mongoose.Schema.Types.ObjectId, ref: 'PuzzleGameData' }], // Reference to puzzle data
  puzzleDataSnapshot: [Object], // Stores embedded puzzle game data at time of session
});

// 3. Trial Data Schema (Flexible for NOGO/Fish game)
const trialSchema = new mongoose.Schema({}, { strict: false });
const Trial = mongoose.model("Trial", trialSchema, "trial_by_trial_performance");

// 4. Session Summary Schema (Flexible for NOGO/Fish game)
const sessionSummarySchema = new mongoose.Schema({}, { strict: false });
const SessionSummary = mongoose.model("SessionSummary", sessionSummarySchema, "session_performance");

// 5. Puzzle Report Schema (For storing puzzle-specific analysis reports)
const puzzleReportSchema = new mongoose.Schema({
  username: { type: String, required: true },
  puzzleType: { type: String }, // e.g., "memory_game", "nogo_game", "fish_game"
  level: { type: Number },
  difficulty: { type: String },
  completedAt: { type: Date, default: Date.now },
  analysisReport: { type: String }, // The full analysis/prediction report
  score: { type: Number },
  duration: { type: Number },
  metrics: { type: Object }, // Flexible metrics object for different puzzle types
  rawData: { type: Object }, // Raw data from the game
});

const PuzzleReport = mongoose.model("PuzzleReport", puzzleReportSchema);

// 6. Puzzle Game Data Schema (For storing individual puzzle game sessions)
const puzzleGameDataSchema = new mongoose.Schema({
  username: { type: String },
  date: { type: Date, default: Date.now },
  level: { type: String }, // Easy, Medium, Hard
  pieces: { type: Number },
  time: { type: String }, // "00:09" format
  timeTaken: { type: Number }, // in seconds
  tries: { type: Number },
  mouseSpeed: { type: Number },
  path: { type: Number },
  rating: { type: String }, // Excellent, Good, etc.
  gameType: { type: String, default: "puzzle_game" },
});

const PuzzleGameData = mongoose.model("PuzzleGameData", puzzleGameDataSchema, "puzzle_data");

const GameSession = mongoose.model("GameSession", gameSessionSchema);

// --- Helper Middleware ---
// --- Helper Middleware ---
function isAuthenticated(req, res, next) {
  const authHeader = req.headers.authorization;
  
  // 1. Log exactly what the frontend sent
  console.log("🛡️ Auth Header Received:", authHeader); 

  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.split(" ")[1]; 
    
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
      if (err) {
        // 2. Log exactly WHY the token failed
        console.error("❌ JWT Verification Failed:", err.message); 
        return res.status(401).json({ success: false, message: `Token error: ${err.message}` });
      }
      req.user = decoded; 
      next();
    });
  } else {
    console.log("❌ No valid Bearer token found in header.");
    res.status(401).json({ success: false, message: "Unauthorized: Please login first." });
  }
}

// --- API Routes ---

// 1. Test Route
app.get("/", (req, res) => {
  res.json({ message: "Memory Game Backend Running!" });
});

// 2. Register
app.post("/api/register", async (req, res) => {
  // Grab the exact fields the React frontend sends
  const { email, password, childAge, childName, role, parentName, parentPhone } = req.body;
  
  // Map email to username to keep your Python scripts and older games happy
  const username = email; 

  try {
    if (!username) return res.status(400).json({ success: false, message: "Email is required" });

    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "Email Already Exists" });
    }

    const newUser = new User({ 
      username, 
      password, 
      age: childAge, 
      childName, 
      role, 
      parentName, 
      parentPhone 
    });
    
    await newUser.save();
    res.json({ success: true, message: "User Registered Successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
});

// 3. Login
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  const username = email; // Map frontend email to backend username

  try {
    const user = await User.findOne({ username });
    
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid Email Address" });
    }
    if (user.password !== password) {
      return res.status(401).json({ success: false, message: "Invalid Password" });
    }

    const token = jwt.sign({ username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
    
    // React expects the token inside a 'data' object
    res.json({ 
      success: true, 
      message: "Authentication Successful!", 
      data: { 
        token: token,
        username: user.username,
        role: user.role
      } 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
});

// 4. Logout
app.post("/logout", (req, res) => {
  res.json({ success: true, message: "Logged out successfully!" });
});

// 5. Get Profile
app.get("/profile", isAuthenticated, async (req, res) => {
  try {
   const user = await User.findOne({ username: req.user.username });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    res.json({
      message: "Why fit in when you were born to stand out!",
      username: user.username,
      age: user.age,
      score: user.score,
      memoryright: user.memoryright,
      memorywrong: user.memorywrong,
      memorytime: user.memorytime,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ 
    status: "ok", 
    dbConnected: mongoose.connection.readyState === 1,
    timestamp: new Date().toISOString()
  });
});

// 6. Save Memory Game Data & Trigger ML
app.post("/api/memorygame", isAuthenticated, async (req, res) => {
  const { rightMatches, wrongMatches, timetaken, events, level, difficulty, inhibitoryFailures } = req.body;

  try {
    // A. Update User Profile (Summary Stats)
    const user = await User.findOneAndUpdate(
      { username: req.user.username },
      {
        $inc: { 
          memoryright: rightMatches,
          memorywrong: wrongMatches,
          memorytime: timetaken,
          score: rightMatches * 10 // Give them 10 points per right match!
        }
      },
      { new: true }
    );

    if (!user) {
      return res.status(404).send({ error: "User not found" });
    }

    // B. Save Raw Game Session (Detailed Logs for ML)
    if (events && events.length > 0) {
        const newSession = new GameSession({
            username: req.user.username,
            gameType: `memory_game_level_${level || 'unknown'}`,
            level: level,            
            difficulty: difficulty,
            inhibitoryFailures: inhibitoryFailures,
            score: rightMatches,
            duration: timetaken,
            events: events 
        });
        await newSession.save();
        console.log(`Detailed session saved for ${req.user.username} with ${events.length} events.`);
        
        // --- TRIGGER PYTHON SCRIPT ---
        const pythonProcess = spawn('python', ['../adhd_ml_project/predict.py', req.user.username]);

        let reportData = "";

        // Collect data from script output
        pythonProcess.stdout.on('data', (data) => {
            reportData += data.toString();
        });

        // Handle errors
        pythonProcess.stderr.on('data', (data) => {
            console.error(`Python Error: ${data}`);
        });

        // When script finishes, send response to React
        pythonProcess.on('close', (code) => {
            console.log(`Analysis complete with code ${code}`);
            
            // C. Save Puzzle Report to MongoDB
            const puzzleReport = new PuzzleReport({
              username: req.user.username,
              puzzleType: 'memory_game',
              level: level,
              difficulty: difficulty,
              analysisReport: reportData,
              score: rightMatches,
              duration: timetaken,
              metrics: {
                rightMatches: rightMatches,
                wrongMatches: wrongMatches,
                inhibitoryFailures: inhibitoryFailures,
              },
              rawData: {
                events: events
              }
            });

            puzzleReport.save()
              .then(() => {
                console.log(`✅ Puzzle report saved for ${req.user.username}`);
                res.status(200).send({ 
                    score: user.score, 
                    report: reportData,
                    reportSavedToDB: true
                }); 
              })
              .catch((err) => {
                console.error("Error saving puzzle report to DB:", err);
                res.status(200).send({ 
                    score: user.score, 
                    report: reportData,
                    reportSavedToDB: false,
                    dbError: err.message
                }); 
              });
        });
      } else {
        // Fallback if no events
        res.status(200).send({ score: user.score, report: "No events to analyze." }); 
    }

    console.log(`User profile updated for ${req.user.username}`);
  } catch (err) {
    console.error("Error saving game data:", err);
    res.status(500).send({ error: "Internal server error" });
  }
});

// Insert a single trial
app.post("/api/trials", async (req, res) => {
  try {
    const trial = new Trial(req.body);
    const result = await trial.save();
    console.log("Trial inserted with ID:", result._id);
    res.json({ success: true, insertedId: result._id });
  } catch (err) {
    console.error("Error inserting trial:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Insert session summary
app.post("/api/gameplay_summaries", async (req, res) => {
  try {
    const summary = new SessionSummary(req.body);
    const result = await summary.save();
    console.log("Summary inserted with ID:", result._id);
    res.json({ success: true, insertedId: result._id });
  } catch (err) {
    console.error("Error inserting summary:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Save Puzzle Report Data
app.post("/api/puzzle-report", isAuthenticated, async (req, res) => {
  try {
    const { puzzleType, level, difficulty, analysisReport, score, duration, metrics, rawData } = req.body;

    const puzzleReport = new PuzzleReport({
      username: req.user.username,
      puzzleType,
      level,
      difficulty,
      analysisReport,
      score,
      duration,
      metrics,
      rawData,
    });

    const result = await puzzleReport.save();
    console.log(`✅ Puzzle report saved for ${req.user.username} with ID: ${result._id}`);
    res.json({ 
      success: true, 
      message: "Puzzle report saved successfully!",
      reportId: result._id 
    });
  } catch (err) {
    console.error("Error saving puzzle report:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get Puzzle Reports for a User
app.get("/api/puzzle-reports", isAuthenticated, async (req, res) => {
  try {
    const reports = await PuzzleReport.find({ username: req.user.username })
      .sort({ completedAt: -1 })
      .limit(50);

    res.json({ 
      success: true, 
      count: reports.length,
      reports 
    });
  } catch (err) {
    console.error("Error retrieving puzzle reports:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get Puzzle Report by ID
app.get("/api/puzzle-report/:reportId", isAuthenticated, async (req, res) => {
  try {
    const report = await PuzzleReport.findById(req.params.reportId);

    if (!report) {
      return res.status(404).json({ success: false, message: "Report not found" });
    }

    // Verify ownership
    if (report.username !== req.user.username) {
      return res.status(403).json({ success: false, message: "Unauthorized access to this report" });
    }

    res.json({ success: true, report });
  } catch (err) {
    console.error("Error retrieving puzzle report:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get Puzzle Reports Statistics (aggregated by puzzle type)
app.get("/api/puzzle-stats", isAuthenticated, async (req, res) => {
  try {
    const stats = await PuzzleReport.aggregate([
      { $match: { username: req.user.username } },
      {
        $group: {
          _id: "$puzzleType",
          totalReports: { $sum: 1 },
          avgScore: { $avg: "$score" },
          avgDuration: { $avg: "$duration" },
          lastCompleted: { $max: "$completedAt" },
        }
      },
      { $sort: { lastCompleted: -1 } }
    ]);

    res.json({ success: true, stats });
  } catch (err) {
    console.error("Error retrieving puzzle statistics:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Save Puzzle Game Data (for individual game sessions)
app.post("/api/puzzle-game-data", async (req, res) => {
  try {
    const { username, level, pieces, time, timeTaken, tries, mouseSpeed, path, rating } = req.body;

    const puzzleData = new PuzzleGameData({
      username,
      level,
      pieces,
      time,
      timeTaken,
      tries,
      mouseSpeed,
      path,
      rating,
    });

    const result = await puzzleData.save();
    console.log(`✅ Puzzle game data saved with ID: ${result._id}`);
    res.json({ 
      success: true, 
      message: "Puzzle game data saved successfully!",
      dataId: result._id 
    });
  } catch (err) {
    console.error("Error saving puzzle game data:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Bulk Upload Puzzle Game Data
app.post("/api/puzzle-game-data/bulk", async (req, res) => {
  try {
    const { gameDataArray } = req.body;

    if (!Array.isArray(gameDataArray) || gameDataArray.length === 0) {
      return res.status(400).json({ success: false, message: "Invalid or empty data array" });
    }

    const results = await PuzzleGameData.insertMany(gameDataArray);
    console.log(`✅ Bulk uploaded ${results.length} puzzle game records`);
    
    res.json({ 
      success: true, 
      message: `${results.length} puzzle game records uploaded successfully!`,
      count: results.length,
      insertedIds: results.map(r => r._id)
    });
  } catch (err) {
    console.error("Error bulk uploading puzzle game data:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get Puzzle Game History (all records)
app.get("/api/puzzle-game-history", async (req, res) => {
  try {
    const { username } = req.query;
    
    const query = username ? { username } : {};
    const history = await PuzzleGameData.find(query)
      .sort({ date: -1 })
      .limit(100);

    res.json({ 
      success: true, 
      count: history.length,
      history 
    });
  } catch (err) {
    console.error("Error retrieving puzzle game history:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get Puzzle Game Statistics
app.get("/api/puzzle-game-stats", async (req, res) => {
  try {
    const { username } = req.query;

    const query = username ? { username } : {};

    const stats = await PuzzleGameData.aggregate([
      { $match: query },
      {
        $group: {
          _id: "$level",
          totalGames: { $sum: 1 },
          avgPieces: { $avg: "$pieces" },
          avgTime: { $avg: "$timeTaken" },
          avgTries: { $avg: "$tries" },
          avgMouseSpeed: { $avg: "$mouseSpeed" },
          avgPath: { $avg: "$path" },
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({ success: true, stats });
  } catch (err) {
    console.error("Error retrieving puzzle game statistics:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Create Game Session with Puzzle Data
app.post("/api/game-session/puzzle", isAuthenticated, async (req, res) => {
  try {
    const { gameType, level, difficulty, score, duration, events } = req.body;

    // Get all puzzle game data for this user
    const userPuzzleData = await PuzzleGameData.find({ username: req.user.username });

    // Create new game session
    const newGameSession = new GameSession({
      username: req.user.username,
      gameType: gameType || 'jigsaw_puzzle',
      level: level,
      difficulty: difficulty,
      score: score,
      duration: duration,
      events: events || [],
      puzzleGameData: userPuzzleData.map(p => p._id), // Store references
      puzzleDataSnapshot: userPuzzleData, // Store embedded data
      playedAt: new Date()
    });

    const savedSession = await newGameSession.save();
    
    console.log(`✅ Game session created with ${userPuzzleData.length} puzzle records`);
    
    res.json({
      success: true,
      message: "Game session created with puzzle data",
      sessionId: savedSession._id,
      puzzleDataCount: userPuzzleData.length,
      gameSession: savedSession
    });
  } catch (err) {
    console.error("Error creating game session:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get Game Session with Populated Puzzle Data
app.get("/api/game-session/:sessionId", isAuthenticated, async (req, res) => {
  try {
    const session = await GameSession.findById(req.params.sessionId)
      .populate('puzzleGameData');

    if (!session) {
      return res.status(404).json({ success: false, message: "Session not found" });
    }

    // Verify ownership
    if (session.username !== req.user.username) {
      return res.status(403).json({ success: false, message: "Unauthorized access" });
    }

    res.json({ 
      success: true, 
      session,
      puzzleDataCount: session.puzzleGameData.length
    });
  } catch (err) {
    console.error("Error retrieving game session:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get All Game Sessions with Puzzle Data for User
app.get("/api/game-sessions", isAuthenticated, async (req, res) => {
  try {
    const sessions = await GameSession.find({ username: req.user.username })
      .populate('puzzleGameData')
      .sort({ playedAt: -1 })
      .limit(50);

    res.json({
      success: true,
      count: sessions.length,
      sessions: sessions.map(s => ({
        _id: s._id,
        gameType: s.gameType,
        playedAt: s.playedAt,
        score: s.score,
        duration: s.duration,
        level: s.level,
        difficulty: s.difficulty,
        puzzleDataCount: s.puzzleGameData.length,
        puzzleData: s.puzzleGameData
      }))
    });
  } catch (err) {
    console.error("Error retrieving game sessions:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Save Jigsaw Puzzle Game (includes all puzzle data)
app.post("/api/jigsaw-puzzle", isAuthenticated, async (req, res) => {
  try {
    const { level, difficulty, score, duration, timeCompleted, tries, mouseSpeed, path, rating, events } = req.body;

    // 1. Save puzzle game data record
    const puzzleData = new PuzzleGameData({
      username: req.user.username,
      level: level || 'Medium',
      pieces: score || 0,
      time: timeCompleted || '00:00',
      timeTaken: duration || 0,
      tries: tries || 0,
      mouseSpeed: mouseSpeed || 0,
      path: path || 0,
      rating: rating || 'Good',
      gameType: 'jigsaw_puzzle'
    });

    const savedPuzzleData = await puzzleData.save();
    console.log(`✅ Puzzle data saved: ${savedPuzzleData._id}`);

    // 2. Get all user's puzzle data
    const allUserPuzzleData = await PuzzleGameData.find({ username: req.user.username });

    // 3. Create game session with all puzzle data
    const gameSession = new GameSession({
      username: req.user.username,
      gameType: 'jigsaw_puzzle',
      level: level || 2,
      difficulty: difficulty || 'medium',
      score: score || 0,
      duration: duration || 0,
      events: events || [],
      puzzleGameData: allUserPuzzleData.map(p => p._id),
      puzzleDataSnapshot: allUserPuzzleData,
      playedAt: new Date()
    });

    const savedSession = await gameSession.save();
    console.log(`✅ Game session created with ${allUserPuzzleData.length} puzzle records`);

    // 4. Update user score
    const user = await User.findOneAndUpdate(
      { username: req.user.username },
      { $inc: { score: score || 0 } },
      { new: true }
    );

    res.json({
      success: true,
      message: "Jigsaw puzzle session saved with all puzzle data",
      data: {
        puzzleDataId: savedPuzzleData._id,
        sessionId: savedSession._id,
        userScore: user.score,
        totalPuzzleRecords: allUserPuzzleData.length,
        puzzleHistory: allUserPuzzleData.map(p => ({
          _id: p._id,
          level: p.level,
          pieces: p.pieces,
          time: p.time,
          rating: p.rating,
          date: p.date
        }))
      }
    });
  } catch (err) {
    console.error("Error saving jigsaw puzzle:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get Game Session History with Puzzle Data Summary
app.get("/api/jigsaw-history", isAuthenticated, async (req, res) => {
  try {
    const sessions = await GameSession.find({ 
      username: req.user.username, 
      gameType: 'jigsaw_puzzle' 
    })
      .populate('puzzleGameData')
      .sort({ playedAt: -1 })
      .limit(20);

    res.json({
      success: true,
      count: sessions.length,
      sessions: sessions.map(s => ({
        sessionId: s._id,
        playedAt: s.playedAt,
        gameType: s.gameType,
        score: s.score,
        duration: s.duration,
        level: s.level,
        difficulty: s.difficulty,
        totalPuzzlesInHistory: s.puzzleGameData.length,
        puzzleHistory: s.puzzleGameData.map(p => ({
          _id: p._id,
          level: p.level,
          pieces: p.pieces,
          time: p.time,
          tries: p.tries,
          mouseSpeed: p.mouseSpeed,
          path: p.path,
          rating: p.rating,
          date: p.date
        }))
      }))
    });
  } catch (err) {
    console.error("Error retrieving jigsaw history:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});


// --- Server Startup & Process Management ---
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 API URL: http://localhost:${PORT}`);
  console.log(`🔑 Auth endpoints:`);
  console.log(`   POST http://localhost:${PORT}/api/register`);
  console.log(`   POST http://localhost:${PORT}/api/login`);
  console.log(`   GET  http://localhost:${PORT}/profile`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.log('❌ Unhandled Rejection:', err);
  server.close(() => process.exit(1));
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.log('❌ Uncaught Exception:', err);
  server.close(() => process.exit(1));
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('💤 Process terminated');
  });
});