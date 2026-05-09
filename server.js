const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();

app.use(express.json());
app.use(express.static("public"));

const DB = "./database/users.json";
const ORDERS = "./database/orders.json";
const WITHDRAW = "./database/withdraw.json";

// ---------------- HELPERS ----------------
function read(file) {
    return JSON.parse(fs.readFileSync(file));
}

function write(file, data) {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// ---------------- LOGIN + REFERRAL ----------------
app.post("/login", (req, res) => {

    let users = read(DB);

    const user = req.body;
    const ref = req.body.ref;

    let exists = users.find(u => u.id === user.id);

    if (!exists) {

        let newUser = {
            id: user.id,
            name: user.first_name,
            username: user.username || "",
            points: 0,
            lastClaim: 0,
            refBy: ref || null,
            referrals: 0
        };

        users.push(newUser);

        // referral reward
        if (ref) {
            let refUser = users.find(u => u.id == ref);
            if (refUser) {
                refUser.points += 1000;
                refUser.referrals += 1;
            }
        }

        write(DB, users);
    }

    res.json({ success: true });
});

// ---------------- DAILY REWARD ----------------
app.post("/claim-daily", (req, res) => {

    let users = read(DB);

    const user = users.find(u => u.id === req.body.id);

    const now = Date.now();
    const day = 86400000;

    if (now - user.lastClaim < day) {
        return res.json({
            success: false,
            cooldown: user.lastClaim + day - now
        });
    }

    user.points += 500;
    user.lastClaim = now;

    write(DB, users);

    res.json({ success: true, points: user.points });
});

// ---------------- ORDER SYSTEM ----------------
app.post("/order", (req, res) => {

    let orders = read(ORDERS);
    let users = read(DB);

    const user = users.find(u => u.id === req.body.id);

    const order = {
        orderId: Date.now(),
        userId: user.id,
        name: user.name,
        service: req.body.service,
        amount: req.body.amount,
        link: req.body.link,
        status: "pending",
        time: Date.now()
    };

    orders.push(order);

    write(ORDERS, orders);

    res.json({ success: true });
});

// ---------------- MY ORDERS ----------------
app.post("/my-orders", (req, res) => {

    let orders = read(ORDERS);

    res.json(orders.filter(o => o.userId === req.body.id));
});

// ---------------- WITHDRAW ----------------
app.post("/withdraw", (req, res) => {

    let users = read(DB);
    let withdraws = read(WITHDRAW);

    const user = users.find(u => u.id === req.body.id);

    if (user.points < req.body.amount) {
        return res.json({ success: false, msg: "Not enough points" });
    }

    user.points -= req.body.amount;

    withdraws.push({
        id: Date.now(),
        userId: user.id,
        name: user.name,
        amount: req.body.amount,
        status: "pending"
    });

    write(DB, users);
    write(WITHDRAW, withdraws);

    res.json({ success: true });
});

// ---------------- LEADERBOARD ----------------
app.get("/leaderboard", (req, res) => {

    let users = read(DB);

    users.sort((a, b) => b.points - a.points);

    res.json(users);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("SERVER RUNNING"));
