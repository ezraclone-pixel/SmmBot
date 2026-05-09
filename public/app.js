const tg = window.Telegram.WebApp;
tg.expand();

const user = tg.initDataUnsafe?.user;

// ---------------- LOGIN + REF ----------------
async function login() {

    const urlParams = new URLSearchParams(window.location.search);
    const ref = urlParams.get("ref");

    await fetch("/login", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({
            ...user,
            ref
        })
    });

    loadWallet();
    loadLeaderboard();
}

login();

// ---------------- DAILY ----------------
async function claimDaily() {

    const res = await fetch("/claim-daily", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({ id: user.id })
    });

    const data = await res.json();

    if (data.success) {
        alert("+500 Points");
        loadWallet();
    } else {
        alert("Wait cooldown");
    }
}

// ---------------- ORDER ----------------
async function order(service) {

    let link = prompt("Enter link");
    let amount = prompt("Amount");

    await fetch("/order", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({
            id: user.id,
            service,
            amount,
            link
        })
    });

    alert("Order placed");
}

// ---------------- WITHDRAW ----------------
async function withdraw() {

    let amount = prompt("Withdraw amount");

    const res = await fetch("/withdraw", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({
            id: user.id,
            amount: parseInt(amount)
        })
    });

    const data = await res.json();

    alert(data.success ? "Requested" : data.msg);
}

// ---------------- WALLET ----------------
async function loadWallet() {

    const res = await fetch("/leaderboard");
    const users = await res.json();

    const me = users.find(u => u.id === user.id);

    if (me) {
        document.querySelector(".balance-card h1").innerText = me.points;
    }
}

// ---------------- LEADERBOARD ----------------
async function loadLeaderboard() {

    const res = await fetch("/leaderboard");
    const users = await res.json();

    const box = document.querySelector(".leaderboard-list");
    if (!box) return;

    box.innerHTML = "";

    users.slice(0,10).forEach((u,i)=>{

        box.innerHTML += `
        <div class="rank-item">
            <div>${i+1}. ${u.name}</div>
            <div>${u.points}</div>
        </div>`;
    });
}
