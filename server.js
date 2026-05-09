const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();
const app = express();
app.use(express.json());
app.use(express.static('public'));

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ MongoDB Connected'))
    .catch(err => console.error('❌ DB Connection Error:', err));

// User Schema & Model
const userSchema = new mongoose.Schema({
    userId: { type: String, unique: true, required: true },
    username: { type: String, default: "User" },
    points: { type: Number, default: 0 }
});
const User = mongoose.model('User', userSchema);

// 💰 Claim Point API
app.post('/api/claim', async (req, res) => {
    const { userId, username } = req.body;
    try {
        let user = await User.findOne({ userId });
        if (!user) {
            user = new User({ userId, username, points: 0 });
        }
        
        user.points += 500; // 500 points ပေါင်းထည့်ခြင်း
        await user.save();
        
        res.json({ success: true, points: user.points });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// 🏆 Leaderboard API
app.get('/api/leaderboard', async (req, res) => {
    try {
        const topUsers = await User.find().sort({ points: -1 }).limit(10);
        res.json(topUsers);
    } catch (err) {
        res.status(500).json({ success: false });
    }
});

// 👤 Get User Data (For Wallet)
app.get('/api/user/:id', async (req, res) => {
    try {
        const user = await User.findOne({ userId: req.params.id });
        res.json(user || { points: 0 });
    } catch (err) {
        res.status(500).json({ success: false });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

