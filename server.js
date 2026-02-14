const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const port = 8080;

app.use(express.json());

const CAPSULE_FILE = path.join(__dirname, 'timecapsule.json');

function readCapsules() {
    try {
        const data = fs.readFileSync(CAPSULE_FILE, 'utf8');
        const parsed = JSON.parse(data);
        return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
        return [];
    }
}

function saveCapsules(data) {
    fs.writeFileSync(CAPSULE_FILE, JSON.stringify(data, null, 2));
}

app.get('/api/capsules', (req, res) => {
    const capsules = readCapsules();
    const now = new Date();

    const processedCapsules = capsules.map(capsule => {
        const openTime = new Date(capsule.openTime);
        const isLocked = now < openTime;

        return {
            id: capsule.id,
            openTime: capsule.openTime,
            createdAt: capsule.createdAt,
            isLocked,
            message: isLocked ? null : capsule.message
        };
    });

    res.json(processedCapsules);
});

app.post('/api/capsules', (req, res) => {
    const { message, openTime } = req.body;

    if (!message || !openTime) {
        return res.status(400).json({
            error: "Message and openTime are required"
        });
    }

    const capsules = readCapsules();

    const newCapsule = {
        id: Date.now().toString(),
        message,
        openTime,
        createdAt: new Date().toISOString()
    };

    capsules.push(newCapsule);
    saveCapsules(capsules);

    res.status(201).json({
        success: true,
        capsuleId: newCapsule.id
    });
});

// app.get('/api/capsules/:id', (req, res) => {
//     const capsules = readCapsules();
//     const capsule = capsules.find(c => c.id === req.params.id);

//     if (!capsule) {
//         return res.status(404).json({ error: "Capsule not found" });
//     }

//     const now = new Date();
//     const isLocked = now < new Date(capsule.openTime);

//     res.json({
//         id: capsule.id,
//         openTime: capsule.openTime,
//         createdAt: capsule.createdAt,
//         isLocked,
//         message: isLocked ? null : capsule.message
//     });
// });

app.listen(port, () => {
    console.log(`Time Capsule API running at http://localhost:${port}`);
});
