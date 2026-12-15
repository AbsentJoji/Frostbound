// Settings read from the environment (set on Render).
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const CLIENT_ID = process.env.GOOGLE_CLIENT_ID || '';
const SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const PUB = path.join(__dirname, '..', 'public');

module.exports = { PORT, CLIENT_ID, SECRET, PUB };
