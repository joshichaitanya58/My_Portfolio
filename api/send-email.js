const cors = require('cors');
const handler = require('../backend/handlers').sendEmail;
const corsMiddleware = cors();

module.exports = (req, res) => corsMiddleware(req, res, () => handler(req, res));
