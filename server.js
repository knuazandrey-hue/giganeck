const express = require('express');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, '.')));

// ── Telegram proxy endpoint ──────────────────────────────────────
app.post('/api/notify', async (req, res) => {
    const { secret, username, score, time } = req.body;

    // Secret check
    if (secret !== (process.env.NOTIFY_SECRET || 'gneck_secret_2026')) {
        return res.status(403).json({ error: 'Forbidden' });
    }

    // Validate
    const numScore = parseFloat(score);
    if (!username || isNaN(numScore) || numScore < 1.5 || numScore > 99999) {
        return res.status(400).json({ error: 'Invalid data' });
    }

    const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
    const CHAT_ID   = process.env.TELEGRAM_CHAT_ID;

    const text =
`🦒 NEW RECORD ON $GNECK SITE! 🎉

1. Username: @${username}
2. Score: ${numScore.toFixed(1)} cm
3. Time: ${time}
4. 🏆 NEW RECORD!

🎊 Hurray, we have a new champion on our site!
You can also visit and play 👉 https://giganeck.top/`;

    try {
        const tgRes = await fetch(
            `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ chat_id: CHAT_ID, text })
            }
        );
        const data = await tgRes.json();
        return res.status(200).json({ ok: true, data });
    } catch (e) {
        return res.status(500).json({ error: 'Telegram request failed' });
    }
});

// ── Serve index.html for all other routes ────────────────────────
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`GigaNeck server running on port ${PORT}`);
});
