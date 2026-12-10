const app = require('./backend/server');
const port = process.env.PORT || 3000;

module.exports = app;

if (require.main === module) {
    app.listen(port, () => {
        console.log(`Server running on http://localhost:${port}`);
    });
}
