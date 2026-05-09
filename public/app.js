const tg = window.Telegram.WebApp;
tg.expand();

// App စဖွင့်ချိန်မှာ User Data Load လုပ်ရန်
async function initUserData() {
    const userId = tg.initDataUnsafe.user?.id || "test_user";
    const response = await fetch(`/api/user/${userId}`);
    const data = await response.json();
    
    // Wallet page က balance ကို update လုပ်ရန်
    updateBalanceUI(data.points);
}

function updateBalanceUI(points) {
    const balanceDisplay = document.querySelector('.balance-card h1');
    if (balanceDisplay) balanceDisplay.innerText = points.toLocaleString();
}

// Claim Function
async function claimPoints() {
    tg.HapticFeedback.impactOccurred('medium');
    const userId = tg.initDataUnsafe.user?.id || "test_user";
    const username = tg.initDataUnsafe.user?.first_name || "Guest";

    try {
        const response = await fetch('/api/claim', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, username })
        });
        
        const data = await response.json();
        if (data.success) {
            tg.showAlert(`အောင်မြင်ပါတယ်! 500 Pts ရရှိပါပြီ။`);
            updateBalanceUI(data.points);
        }
    } catch (err) {
        tg.showAlert("Error: Server နဲ့ မချိတ်ဆက်နိုင်ပါ။");
    }
}

// Leaderboard Function
async function loadLeaderboard() {
    try {
        const response = await fetch('/api/leaderboard');
        const users = await response.json();
        const list = document.querySelector('.leaderboard-list');
        if (!list) return;

        list.innerHTML = '';
        users.forEach((user, index) => {
            const rankClass = index === 0 ? 'rank-gold' : '';
            const icon = index === 0 ? '<i class="fas fa-crown" style="color:var(--gold)"></i>' : index + 1;
            
            list.innerHTML += `
                <div class="rank-item ${rankClass}">
                    <div class="rank-info">
                        <span class="rank-number">${icon}</span>
                        <span>${user.username}</span>
                    </div>
                    <span class="rank-points">${user.points.toLocaleString()}</span>
                </div>`;
        });
    } catch (err) {
        console.error("Leaderboard load error:", err);
    }
}

// Page ပြောင်းရင် Leaderboard ကို load လုပ်ပေးရန်
function showPage(pageId, element) {
    // ... သင်ရေးထားပြီးသား showPage code ...
    if (pageId === 'leaderboard') loadLeaderboard();
    if (pageId === 'wallet') initUserData();
}

// စဖွင့်ချိန်မှာ load လုပ်ရန်
initUserData();

