# 🎮 Jigsaw Puzzle Game - Frontend Integration Guide

## Quick Setup

When a user completes a jigsaw puzzle game, send this data to the backend:

```javascript
// On puzzle completion
const puzzleGameResult = {
  level: "Medium",              // Easy, Medium, Hard
  difficulty: "medium",          // easy, medium, hard
  score: 9,                      // Number of pieces
  duration: 17,                  // Time in seconds
  timeCompleted: "00:17",        // Time in MM:SS format
  tries: 1,                      // Number of attempts
  mouseSpeed: 502,               // Pixels per second
  path: 5870,                    // Distance traveled
  rating: "Excellent",           // Excellent, Good, Fair, Poor
  events: []                     // Optional event log
};

// Send to backend
saveJigsawPuzzle(puzzleGameResult);
```

---

## Save Puzzle & Display History

### Complete Implementation

```javascript
import { useState, useEffect } from 'react';

export function JigsawPuzzleGame() {
  const [gameHistory, setGameHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem('token');

  // Save puzzle game result
  const saveJigsawPuzzle = async (puzzleResult) => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/jigsaw-puzzle', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(puzzleResult)
      });

      const data = await response.json();
      
      if (data.success) {
        console.log('✅ Puzzle saved!');
        console.log(`📊 Total puzzle records: ${data.data.totalPuzzleRecords}`);
        console.log(`🎯 User score: ${data.data.userScore}`);
        
        // Display puzzle history
        displayPuzzleHistory(data.data.puzzleHistory);
        
        // Refresh full history
        fetchGameHistory();
      } else {
        console.error('Error:', data.error);
      }
    } catch (err) {
      console.error('Error saving puzzle:', err);
    } finally {
      setLoading(false);
    }
  };

  // Get all puzzle game sessions with history
  const fetchGameHistory = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/jigsaw-history', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      
      if (data.success) {
        setGameHistory(data.sessions);
      }
    } catch (err) {
      console.error('Error fetching history:', err);
    }
  };

  // Display puzzle history table
  const displayPuzzleHistory = (puzzles) => {
    return (
      <div className="puzzle-history">
        <h3>📋 Your Puzzle History</h3>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Level</th>
              <th>Pieces</th>
              <th>Time</th>
              <th>Tries</th>
              <th>Speed</th>
              <th>Path</th>
              <th>Rating</th>
            </tr>
          </thead>
          <tbody>
            {puzzles.map((puzzle, idx) => (
              <tr key={idx}>
                <td>{new Date(puzzle.date).toLocaleString()}</td>
                <td>{puzzle.level}</td>
                <td>{puzzle.pieces}</td>
                <td>{puzzle.time}</td>
                <td>{puzzle.tries}</td>
                <td>{puzzle.mouseSpeed}</td>
                <td>{puzzle.path}</td>
                <td>{puzzle.rating}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  // Load history on mount
  useEffect(() => {
    fetchGameHistory();
  }, []);

  return (
    <div className="jigsaw-puzzle-game">
      {/* Puzzle game UI */}
      <button onClick={() => {
        // Call when puzzle is completed
        saveJigsawPuzzle({
          level: "Medium",
          difficulty: "medium",
          score: 9,
          duration: 17,
          timeCompleted: "00:17",
          tries: 1,
          mouseSpeed: 502,
          path: 5870,
          rating: "Excellent"
        });
      }}>
        Complete Puzzle
      </button>

      {/* Display current history */}
      {displayPuzzleHistory(
        gameHistory.length > 0 
          ? gameHistory[0].puzzleHistory 
          : []
      )}
    </div>
  );
}
```

---

## Display Game Session with Puzzle Data

### Show Recent Game Sessions

```javascript
export function GameSessionHistory({ token }) {
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/jigsaw-history', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      if (data.success) {
        setSessions(data.sessions);
      }
    } catch (err) {
      console.error('Error fetching sessions:', err);
    }
  };

  return (
    <div className="sessions-container">
      <h2>🎮 Game Sessions</h2>
      
      {sessions.map(session => (
        <div key={session.sessionId} className="session-card">
          <h3>{new Date(session.playedAt).toLocaleString()}</h3>
          <p>Score: {session.score} | Duration: {session.duration}s</p>
          <p>Total Puzzles in History: {session.totalPuzzlesInHistory}</p>
          
          <table className="puzzle-table">
            <thead>
              <tr>
                <th>Level</th>
                <th>Pieces</th>
                <th>Time</th>
                <th>Tries</th>
                <th>Mouse Speed</th>
                <th>Path</th>
                <th>Rating</th>
              </tr>
            </thead>
            <tbody>
              {session.puzzleHistory.map((puzzle, idx) => (
                <tr key={idx}>
                  <td>{puzzle.level}</td>
                  <td>{puzzle.pieces}</td>
                  <td>{puzzle.time}</td>
                  <td>{puzzle.tries}</td>
                  <td>{puzzle.mouseSpeed}</td>
                  <td>{puzzle.path}</td>
                  <td>{puzzle.rating}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
```

---

## API Methods Reference

### Service Class

```javascript
class PuzzleGameService {
  constructor(token) {
    this.token = token;
    this.baseURL = 'http://localhost:5000/api';
  }

  // Save jigsaw puzzle game
  async saveJigsawPuzzle(puzzleData) {
    const response = await fetch(`${this.baseURL}/jigsaw-puzzle`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(puzzleData)
    });
    return response.json();
  }

  // Get jigsaw puzzle history
  async getJigsawHistory() {
    const response = await fetch(`${this.baseURL}/jigsaw-history`, {
      headers: {
        'Authorization': `Bearer ${this.token}`
      }
    });
    return response.json();
  }

  // Get specific game session
  async getGameSession(sessionId) {
    const response = await fetch(`${this.baseURL}/game-session/${sessionId}`, {
      headers: {
        'Authorization': `Bearer ${this.token}`
      }
    });
    return response.json();
  }

  // Get all game sessions
  async getAllGameSessions() {
    const response = await fetch(`${this.baseURL}/game-sessions`, {
      headers: {
        'Authorization': `Bearer ${this.token}`
      }
    });
    return response.json();
  }

  // Get puzzle statistics
  async getPuzzleStats(username) {
    const response = await fetch(`${this.baseURL}/puzzle-game-stats?username=${username}`);
    return response.json();
  }

  // Get puzzle game history
  async getPuzzleGameHistory(username) {
    const response = await fetch(`${this.baseURL}/puzzle-game-history?username=${username}`);
    return response.json();
  }
}

// Usage
const puzzleService = new PuzzleGameService(token);
const result = await puzzleService.saveJigsawPuzzle(puzzleData);
const history = await puzzleService.getJigsawHistory();
```

---

## Handle Game Completion

```javascript
function onJigsawPuzzleComplete(gameMetrics) {
  const puzzleData = {
    level: gameMetrics.difficulty,        // "Easy", "Medium", "Hard"
    difficulty: gameMetrics.difficulty.toLowerCase(),
    score: gameMetrics.piecesCompleted,
    duration: gameMetrics.elapsedSeconds,
    timeCompleted: formatTime(gameMetrics.elapsedSeconds),
    tries: gameMetrics.attemptCount,
    mouseSpeed: calculateMouseSpeed(gameMetrics),
    path: calculateTotalPath(gameMetrics),
    rating: calculateRating(gameMetrics),
    events: gameMetrics.eventLog || []
  };

  // Save and display
  saveJigsawPuzzle(puzzleData);
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function calculateRating(metrics) {
  const timeRatio = metrics.elapsedSeconds / metrics.recommendedTime;
  const tryRatio = metrics.attemptCount / 3;
  
  const score = (timeRatio + tryRatio) / 2;
  
  if (score < 0.8) return 'Excellent';
  if (score < 1.0) return 'Good';
  if (score < 1.2) return 'Fair';
  return 'Poor';
}
```

---

## Display Types

### Summary Card
```javascript
function PuzzleSummaryCard({ session }) {
  return (
    <div className="summary-card">
      <h3>{session.gameType}</h3>
      <div className="stats">
        <div>Score: {session.score}</div>
        <div>Duration: {session.duration}s</div>
        <div>Puzzles: {session.totalPuzzlesInHistory}</div>
      </div>
    </div>
  );
}
```

### Detailed History Table
```javascript
function PuzzleHistoryTable({ puzzles }) {
  return (
    <table className="puzzle-table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Level</th>
          <th>Pieces</th>
          <th>Time</th>
          <th>Rating</th>
        </tr>
      </thead>
      <tbody>
        {puzzles.map(puzzle => (
          <tr key={puzzle._id}>
            <td>{new Date(puzzle.date).toLocaleDateString()}</td>
            <td>{puzzle.level}</td>
            <td>{puzzle.pieces}</td>
            <td>{puzzle.time}</td>
            <td>{puzzle.rating}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

---

## Error Handling

```javascript
async function saveJigsawPuzzleWithErrorHandling(puzzleData) {
  try {
    const response = await fetch('http://localhost:5000/api/jigsaw-puzzle', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(puzzleData)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.error || 'Unknown error');
    }

    return data;
  } catch (error) {
    console.error('Error saving puzzle:', error);
    // Show user-friendly error message
    showErrorMessage('Failed to save puzzle game');
    return null;
  }
}
```

---

## Testing

```bash
# Test the integration
cd backend
node test-gamesession-puzzle-integration.js
```

---

**Everything is ready for frontend integration!** 🚀
