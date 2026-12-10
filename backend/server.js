require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('node:path');
const { sendEmail, healthCheck } = require('./handlers');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());
app.use(express.static(path.resolve(__dirname, '../public')));
app.post('/send-email', sendEmail);
app.get('/api/health', healthCheck);

module.exports = app;

if (require.main === module) {
    app.listen(port, () => {
        console.log(`Server running on http://localhost:${port}`);
    });
}
