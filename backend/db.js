const sqlite3 = require("sqlite3").verbose();

const db = new sqlite3.Database("./model_portfolio.db");

module.exports = db;