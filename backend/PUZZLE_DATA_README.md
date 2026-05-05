# Puzzle Game Data MongoDB Integration

This document explains how to upload and manage puzzle game data in MongoDB.

## Overview

The backend now supports storing puzzle game data in a MongoDB collection called `puzzle_data`. This collection stores individual puzzle game sessions with metrics like level, pieces, time, tries, mouse speed, path, and rating.

## Database Schema

**Collection Name:** `puzzle_data`

```javascript
{
  _id: ObjectId,
  username: String,
  date: Date,
  level: String,           // "Easy", "Medium", "Hard"
  pieces: Number,
  time: String,            // "00:09" format
  timeTaken: Number,       // in seconds
  tries: Number,
  mouseSpeed: Number,
  path: Number,
  rating: String,          // "Excellent", "Good", etc.
  gameType: String         // "puzzle_game" (default)
}
```

## API Endpoints

### 1. Save Single Puzzle Game Record
**Endpoint:** `POST /api/puzzle-game-data`

**Request Body:**
```json
{
  "username": "test_user",
  "level": "Easy",
  "pieces": 4,
  "time": "00:09",
  "timeTaken": 9,
  "tries": 0,
  "mouseSpeed": 698,
  "path": 4798,
  "rating": "Excellent"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Puzzle game data saved successfully!",
  "dataId": "ObjectId"
}
```

### 2. Bulk Upload Multiple Records
**Endpoint:** `POST /api/puzzle-game-data/bulk`

**Request Body:**
```json
{
  "gameDataArray": [
    {
      "username": "test_user",
      "level": "Easy",
      "pieces": 4,
      "time": "00:09",
      "timeTaken": 9,
      "tries": 0,
      "mouseSpeed": 698,
      "path": 4798,
      "rating": "Excellent"
    },
    {
      "username": "test_user",
      "level": "Medium",
      "pieces": 9,
      "time": "00:17",
      "timeTaken": 17,
      "tries": 1,
      "mouseSpeed": 502,
      "path": 5870,
      "rating": "Excellent"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "message": "2 puzzle game records uploaded successfully!",
  "count": 2,
  "insertedIds": ["ObjectId1", "ObjectId2"]
}
```

### 3. Get Puzzle Game History
**Endpoint:** `GET /api/puzzle-game-history?username=test_user`

**Response:**
```json
{
  "success": true,
  "count": 2,
  "history": [
    {
      "_id": "ObjectId",
      "username": "test_user",
      "date": "2026-05-03T13:46:00.000Z",
      "level": "Medium",
      "pieces": 9,
      "time": "00:17",
      "timeTaken": 17,
      "tries": 1,
      "mouseSpeed": 502,
      "path": 5870,
      "rating": "Excellent",
      "gameType": "puzzle_game"
    },
    // ... more records
  ]
}
```

### 4. Get Puzzle Game Statistics
**Endpoint:** `GET /api/puzzle-game-stats?username=test_user`

**Response:**
```json
{
  "success": true,
  "stats": [
    {
      "_id": "Easy",
      "totalGames": 10,
      "avgPieces": 5.5,
      "avgTime": 12.3,
      "avgTries": 0.5,
      "avgMouseSpeed": 650.2,
      "avgPath": 4800.1
    },
    {
      "_id": "Medium",
      "totalGames": 8,
      "avgPieces": 8.2,
      "avgTime": 22.5,
      "avgTries": 1.2,
      "avgMouseSpeed": 520.5,
      "avgPath": 5700.2
    }
  ]
}
```

## How to Upload Data

### Option 1: Using Node.js Script
```bash
cd backend
node upload-puzzle-data.js
```

### Option 2: Using Windows Batch Script
```bash
cd backend
upload-puzzle-data.bat
```

### Option 3: Using curl (Windows Command Prompt)
```bash
curl -X POST http://localhost:5000/api/puzzle-game-data/bulk ^
  -H "Content-Type: application/json" ^
  -d "{\"gameDataArray\": [{\"username\": \"test_user\", \"level\": \"Easy\", \"pieces\": 4, \"time\": \"00:09\", \"timeTaken\": 9, \"tries\": 0, \"mouseSpeed\": 698, \"path\": 4798, \"rating\": \"Excellent\"}]}"
```

### Option 4: Using Postman
1. Create a new POST request to `http://localhost:5000/api/puzzle-game-data/bulk`
2. Set header: `Content-Type: application/json`
3. Copy the sample data from `sample-puzzle-data.json`
4. Send the request

## Data from Your Game History

The following data from your game history has been prepared for upload:

| Date | Level | Pieces | Time | Tries | Mouse Speed | Path | Rating |
|------|-------|--------|------|-------|-------------|------|--------|
| May 3, 1:45 PM | Easy | 4 | 00:09 | 0 | 698 | 4798 | Excellent |
| May 3, 1:46 PM | Medium | 9 | 00:17 | 1 | 502 | 5870 | Excellent |

This data is ready to upload using any of the methods above.

## Environment Variables

Ensure your `.env` file contains:
```
MONGO_URI=mongodb+srv://gameadmin:0SUWKobwyF69Vbim@cluster0.yzm6vxn.mongodb.net/?appName=Cluster0
PORT=5000
```

## Testing the Upload

1. Start your backend server:
```bash
npm start
# or
node server.js
```

2. Run one of the upload scripts to push data to MongoDB

3. Verify the data was uploaded by querying the history endpoint

## Notes

- The `date` field defaults to current timestamp if not provided
- The `gameType` field is automatically set to `"puzzle_game"`
- All fields except username are optional for single record uploads
- For bulk uploads, all fields should be provided
- The endpoint stores data in the `puzzle_data` collection in MongoDB
