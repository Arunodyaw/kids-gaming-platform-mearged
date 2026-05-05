# 🎮 Upload Puzzle Data to MongoDB Test Database

## 📋 Overview

This guide explains how to upload your puzzle game data to the **test** database in MongoDB Atlas.

**Database:** test  
**Collection:** puzzle_data

---

## 🚀 Quick Upload (Windows)

### Option 1: Double-click the batch file
```
backend/run-upload.bat
```
This will automatically:
1. Install required dependencies
2. Connect to MongoDB
3. Upload puzzle data
4. Display results

### Option 2: Manual Node.js command
```bash
cd backend
npm install
node upload-puzzle-to-test-db.js
```

---

## 📊 What Gets Uploaded

Your game history data from the image:

| Date | Level | Pieces | Time | Tries | Mouse Speed | Path | Rating |
|------|-------|--------|------|-------|-------------|------|--------|
| May 3, 1:45 PM | Easy | 4 | 00:09 | 0 | 698 | 4798 | Excellent |
| May 3, 1:46 PM | Medium | 9 | 00:17 | 1 | 502 | 5870 | Excellent |

---

## ✅ Configuration Done

The backend is now configured to use the **test** database:

- ✅ `.env` updated with: `mongodb+srv://.../test?appName=Cluster0`
- ✅ `server.js` has `puzzle_data` collection model
- ✅ Upload script connects directly to test database
- ✅ API endpoints ready to receive puzzle data

---

## 🔍 Verify Upload in MongoDB

After uploading, check MongoDB Atlas:

1. Go to **https://cloud.mongodb.com**
2. Navigate to **Cluster0** → **Browse Collections**
3. Look for **test** database
4. Find **puzzle_data** collection
5. You should see your 2 records with all metrics

---

## 🔌 Environment Variables

Your `.env` now contains:
```
MONGO_URI=mongodb+srv://gameadmin:0SUWKobwyF69Vbim@cluster0.yzm6vxn.mongodb.net/test?appName=Cluster0
PORT=5000
JWT_SECRET=your_super_secret_key_change_this_in_production
```

---

## 📡 API Endpoints for Puzzle Data

Once the backend is running, use these endpoints:

### Save single puzzle record
```
POST http://localhost:5000/api/puzzle-game-data
```

### Bulk upload
```
POST http://localhost:5000/api/puzzle-game-data/bulk
```

### Get puzzle history
```
GET http://localhost:5000/api/puzzle-game-history?username=test_user
```

### Get statistics
```
GET http://localhost:5000/api/puzzle-game-stats?username=test_user
```

---

## 🆘 Troubleshooting

### Connection Failed
- Check internet connection
- Verify MONGO_URI in `.env` is correct
- Ensure IP is whitelisted in MongoDB Atlas

### Collection Not Created
- MongoDB will auto-create `puzzle_data` collection on first insert
- Check Atlas console to verify

### No Data Visible
- Wait a few seconds after upload
- Refresh MongoDB Atlas console
- Check the correct database: **test**

---

## 📝 Files Created

- ✅ `upload-puzzle-to-test-db.js` - Direct upload script
- ✅ `run-upload.bat` - Windows batch launcher
- ✅ `PUZZLE_DATA_README.md` - Full API documentation
- ✅ Updated `.env` - Points to test database
- ✅ Updated `server.js` - Puzzle data endpoints

---

## 🎯 Next Steps

1. **Run the upload:** Double-click `run-upload.bat` or `node upload-puzzle-to-test-db.js`
2. **Verify:** Check MongoDB Atlas test database
3. **Start server:** `npm start` in backend folder
4. **Use API:** Send puzzle data via the endpoints

---

## 💾 Data Schema

```javascript
{
  _id: ObjectId,
  username: String,
  date: Date,
  level: String,              // "Easy", "Medium", "Hard"
  pieces: Number,
  time: String,               // "00:09" format
  timeTaken: Number,          // seconds
  tries: Number,
  mouseSpeed: Number,
  path: Number,
  rating: String,             // "Excellent", "Good", etc.
  gameType: String            // "puzzle_game"
}
```

---

**✨ Everything is ready! Run the upload now.** ✨
