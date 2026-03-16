const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

app.use(cors());
app.use(express.json());


// GET CLIENT HOLDINGS
app.get("/holdings", (req, res) => {

  db.all(
    "SELECT * FROM client_holdings WHERE client_id = ?",
    ["C001"],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json(rows);
    }
  );

});


// GET MODEL PLAN
app.get("/plan", (req, res) => {

  db.all(
    "SELECT * FROM model_funds",
    [],
    (err, rows) => {

      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json(rows);
    }
  );

});


// REBALANCE CALCULATION
app.get("/rebalance", (req, res) => {

  db.all(
    "SELECT * FROM client_holdings WHERE client_id = ?",
    ["C001"],
    (err, holdings) => {

      if (err) {
        return res.status(500).json({ error: err.message });
      }

      db.all(
        "SELECT * FROM model_funds",
        [],
        (err, plan) => {

          if (err) {
            return res.status(500).json({ error: err.message });
          }

          let portfolio = 0;

          // Calculate portfolio value
          holdings.forEach(h => {
            portfolio += h.current_value;
          });

          if (portfolio === 0) {
            return res.json({
              portfolio: 0,
              result: []
            });
          }

          let result = [];

          // Compare with model plan
          plan.forEach(p => {

            let holding = holdings.find(
              h => h.fund_id === p.fund_id
            );

            let value = holding ? holding.current_value : 0;

            let currentPct = (value / portfolio) * 100;

            let drift = p.allocation_pct - currentPct;

            let amount = (drift / 100) * portfolio;

            let action = "HOLD";

            if (amount > 0) action = "BUY";
            else if (amount < 0) action = "SELL";

            result.push({
              fund_id: p.fund_id,
              fund_name: p.fund_name,
              currentPct: Number(currentPct.toFixed(2)),
              targetPct: p.allocation_pct,
              action,
              amount: Math.abs(Number(amount.toFixed(2)))
            });

          });

          // Funds not in plan
          holdings.forEach(h => {

            if (!plan.find(p => p.fund_id === h.fund_id)) {

              result.push({
                fund_id: h.fund_id,
                fund_name: h.fund_name,
                currentPct: Number(((h.current_value / portfolio) * 100).toFixed(2)),
                targetPct: null,
                action: "REVIEW",
                amount: h.current_value
              });

            }

          });

          res.json({
            portfolio,
            result
          });

        }
      );

    }
  );

});

// UPDATE MODEL PLAN
app.put("/plan", (req, res) => {
  const funds = req.body;

  if (!Array.isArray(funds)) {
    return res.status(400).json({ error: "Invalid data format" });
  }

  let hasError = false;

  db.serialize(() => {
    db.run("BEGIN TRANSACTION");
    const stmt = db.prepare("UPDATE model_funds SET allocation_pct = ? WHERE fund_id = ?");
    
    funds.forEach((fund) => {
      stmt.run(fund.allocation_pct, fund.fund_id, (err) => {
        if (err) hasError = true;
      });
    });

    stmt.finalize((err) => {
        if (hasError || err) {
            db.run("ROLLBACK");
            return res.status(500).json({ error: "Failed to update plan" });
        } else {
            db.run("COMMIT");
            res.json({ message: "Plan updated successfully" });
        }
    });
  });
});

// SAVE REBALANCE RECOMMENDATION
app.post("/save", (req, res) => {
  const recommendations = req.body;
  const clientId = "C001";
  const sessionDate = new Date().toISOString();

  if (!Array.isArray(recommendations)) {
    return res.status(400).json({ error: "Invalid format" });
  }

  db.run(
    "INSERT INTO rebalance_sessions (client_id, session_date) VALUES (?, ?)",
    [clientId, sessionDate],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      
      const sessionId = this.lastID;
      const stmt = db.prepare(
        "INSERT INTO rebalance_items (session_id, fund_id, action, amount, target_pct) VALUES (?, ?, ?, ?, ?)"
      );

      let hasError = false;
      recommendations.forEach((item) => {
        stmt.run(sessionId, item.fund_id, item.action, item.amount, item.targetPct, (err) => {
          if (err) hasError = true;
        });
      });

      stmt.finalize((err) => {
        if (hasError || err) {
            res.status(500).json({ error: "Failed saving items" });
        } else {
            res.json({ message: "Saved successfully", session_id: sessionId });
        }
      });
    }
  );
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});