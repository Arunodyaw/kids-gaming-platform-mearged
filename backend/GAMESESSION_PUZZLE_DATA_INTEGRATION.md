# 🎮 GameSession + Puzzle Data Integration Guide

## Overview

The GameSession now tracks all puzzle game data. When you play a jigsaw puzzle game, the system automatically:
1. Saves the current puzzle game data
2. Associates it with the game session
3. Stores all user's puzzle history with the session

---

## Updated GameSession Schema

```javascript
{
  _id: ObjectId,
  username: String,
  gameType: String,                          // "jigsaw_puzzle", "memory_game", etc.
  level: Number,
  difficulty: String,
  score: Number,
  duration: Number,
  events: Array,
  playedAt: Date,
  puzzleGameData: [ObjectId],                // References to PuzzleGameData records
  puzzleDataSnapshot: [Object]               // Embedded puzzle data for quick access
}
```

---

## API Endpoints

### 1. Save Jigsaw Puzzle Game (Includes All Puzzle Data)
**Endpoint:** `POST /api/jigsaw-puzzle`  
**Authentication:** Required (Bearer Token)

**Request Body:**
```json
{
  "level": "Medium",
  "difficulty": "medium",
  "score": 9,
  "duration": 17,
  "timeCompleted": "00:17",
  "tries": 1,
  "mouseSpeed": 502,
  "path": 5870,
  "rating": "Excellent",
  "events": []
}
```

**Response:**
```json
{
  "success": true,
  "message": "Jigsaw puzzle session saved with all puzzle data",
  "data": {
    "puzzleDataId": "ObjectId",
    "sessionId": "ObjectId",
    "userScore": 250,
    "totalPuzzleRecords": 2,
    "puzzleHistory": [
      {
        "_id": "ObjectId",
        "level": "Medium",
        "pieces": 9,
        "time": "00:17",
        "rating": "Excellent",
        "date": "2026-05-03T13:46:00Z"
      },
      {
        "_id": "ObjectId",
        "level": "Easy",
        "pieces": 4,
        "time": "00:09",
        "rating": "Excellent",
        "date": "2026-05-03T13:45:00Z"
      }
    ]
  }
}
```

---

### 2. Get Jigsaw Puzzle History (Shows All Puzzle Data)
**Endpoint:** `GET /api/jigsaw-history`  
**Authentication:** Required

**Response:**
```json
{
  "success": true,
  "count": 2,
  "sessions": [
    {
      "sessionId": "ObjectId",
      "playedAt": "2026-05-03T13:46:00Z",
      "gameType": "jigsaw_puzzle",
      "score": 9,
      "duration": 17,
      "level": "Medium",
      "difficulty": "medium",
      "totalPuzzlesInHistory": 2,
      "puzzleHistory": [
        {
          "_id": "ObjectId",
          "level": "Medium",
          "pieces": 9,
          "time": "00:17",
          "tries": 1,
          "mouseSpeed": 502,
          "path": 5870,
          "rating": "Excellent",
          "date": "2026-05-03T13:46:00Z"
        },
        {
          "_id": "ObjectId",
          "level": "Easy",
          "pieces": 4,
          "time": "00:09",
          "tries": 0,
          "mouseSpeed": 698,
          "path": 4798,
          "rating": "Excellent",
          "date": "2026-05-03T13:45:00Z"
        }
      ]
    }
  ]
}
```

---

### 3. Get Specific Game Session with Puzzle Data
**Endpoint:** `GET /api/game-session/:sessionId`  
**Authentication:** Required

**Response:**
```json
{
  "success": true,
  "puzzleDataCount": 2,
  "session": {
    "_id": "ObjectId",
    "username": "test_user",
    "gameType": "jigsaw_puzzle",
    "level": 2,
    "difficulty": "medium",
    "score": 9,
    "duration": 17,
    "playedAt": "2026-05-03T13:46:00Z",
    "puzzleGameData": [
      {
        "_id": "ObjectId",
        "username": "test_user",
        "level": "Medium",
        "pieces": 9,
        "time": "00:17",
        "tries": 1,
        "mouseSpeed": 502,
        "path": 5870,
        "rating": "Excellent",
        "date": "2026-05-03T13:46:00Z"
      },
      {
        "_id": "ObjectId",
        "username": "test_user",
        "level": "Easy",
        "pieces": 4,
        "time": "00:09",
        "tries": 0,
        "mouseSpeed": 698,
        "path": 4798,
        "rating": "Excellent",
        "date": "2026-05-03T13:45:00Z"
      }
    ]
  }
}
```

---

### 4. Get All Game Sessions with Puzzle Data
**Endpoint:** `GET /api/game-sessions`  
**Authentication:** Required

**Response:**
```json
{
  "success": true,
  "count": 2,
  "sessions": [
    {
      "_id": "ObjectId",
      "gameType": "jigsaw_puzzle",
      "playedAt": "2026-05-03T13:46:00Z",
      "score": 9,
      "duration": 17,
      "level": 2,
      "difficulty": "medium",
      "puzzleDataCount": 2,
      "puzzleData": [
        {
          "_id": "ObjectId",
          "level": "Medium",
          "pieces": 9,
          "time": "00:17",
          "rating": "Excellent"
        }
      ]
    }
  ]
}
```

---

### 5. Create Game Session with Puzzle Data
**Endpoint:** `POST /api/game-session/puzzle`  
**Authentication:** Required

**Request Body:**
```json
{
  "gameType": "jigsaw_puzzle",
  "level": 2,
  "difficulty": "medium",
  "score": 100,
  "duration": 45,
  "events": []
}
```

**Response:**
```json
{
  "success": true,
  "message": "Game session created with puzzle data",
  "sessionId": "ObjectId",
  "puzzleDataCount": 2,
  "gameSession": {
    "_id": "ObjectId",
    "username": "test_user",
    "gameType": "jigsaw_puzzle",
    "puzzleGameData": ["ObjectId1", "ObjectId2"],
    "puzzleDataSnapshot": [...]
  }
}
```

---

## Frontend Integration Example

### Playing a Jigsaw Puzzle Game

```javascript
// After puzzle is completed
const puzzleResult = {
  level: "Medium",
  difficulty: "medium",
  score: 9,
  duration: 17,
  timeCompleted: "00:17",
  tries: 1,
  mouseSpeed: 502,
  path: 5870,
  rating: "Excellent"
};

// Send to backend
fetch('/api/jigsaw-puzzle', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify(puzzleResult)
})
.then(res => res.json())
.then(data => {
  console.log('Puzzle saved!');
  console.log('Total puzzle history:', data.data.totalPuzzleRecords);
  console.log('User score:', data.data.userScore);
  
  // Display puzzle history
  displayPuzzleHistory(data.data.puzzleHistory);
})
```

### Display Puzzle History in GameSession

```javascript
// Get jigsaw puzzle history
fetch('/api/jigsaw-history', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`
  }
})
.then(res => res.json())
.then(data => {
  // data.sessions contains all game sessions with puzzle data
  data.sessions.forEach(session => {
    console.log(`Session: ${session.sessionId}`);
    console.log(`Total puzzles: ${session.totalPuzzlesInHistory}`);
    
    // Display each puzzle record
    session.puzzleHistory.forEach(puzzle => {
      console.table({
        Level: puzzle.level,
        Pieces: puzzle.pieces,
        Time: puzzle.time,
        Tries: puzzle.tries,
        Rating: puzzle.rating
      });
    });
  });
})
```

---

## Data Flow

```
User Plays Jigsaw Puzzle
        ↓
POST /api/jigsaw-puzzle (with game result)
        ↓
1. Create PuzzleGameData record
2. Fetch ALL user's PuzzleGameData
3. Create GameSession with references to all puzzle data
4. Update user score
        ↓
Response includes:
- New puzzle record
- Total puzzle history
- Session ID for later retrieval
        ↓
GET /api/jigsaw-history
        ↓
Returns all game sessions with full puzzle data history
```

---

## What Gets Stored

When you play a jigsaw puzzle game:

1. **PuzzleGameData** (Individual record)
   - Level, pieces, time, tries, speed, path, rating
   - Date and timestamp
   - Username reference

2. **GameSession** (Session record)
   - Game type, score, duration
   - All player's puzzle data references
   - Snapshot of puzzle data at play time
   - Session metadata

---

## Query Examples

### Get user's best puzzle performance
```javascript
GET /api/puzzle-game-stats?username=test_user

Response:
{
  "stats": [
    {
      "_id": "Easy",
      "totalGames": 5,
      "avgPieces": 4,
      "avgTime": 10.5,
      "avgTries": 0.2
    },
    {
      "_id": "Medium",
      "totalGames": 3,
      "avgPieces": 9,
      "avgTime": 18.7,
      "avgTries": 1.3
    }
  ]
}
```

### Get recent puzzle games with context
```javascript
GET /api/jigsaw-history

Shows all game sessions with full puzzle history embedded
Perfect for displaying a comprehensive puzzle game record
```

---

## Important Notes

✅ All endpoints require authentication (Bearer token)  
✅ Puzzle data is automatically saved on each game  
✅ Game sessions include snapshots of all user's puzzle history  
✅ Data is organized by user (username)  
✅ Supports querying by difficulty, level, rating  
✅ Historical data is preserved in both collections  

---

## Database Collections Used

1. **puzzle_data** - Individual puzzle game records
2. **gamesessions** - Game session records with puzzle references
3. **users** - User profile with score tracking

---

**Everything is integrated! When players complete a jigsaw puzzle game, their complete puzzle history automatically displays in the game session.** ✨
