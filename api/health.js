const cors = require('cors');
const handler = require('../backend/handlers').healthCheck;
const corsMiddleware = cors();

module.exports = (req, res) => corsMiddleware(req, res, () => handler(req, res));
