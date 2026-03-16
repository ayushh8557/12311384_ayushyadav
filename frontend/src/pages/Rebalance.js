import React, { useState, useEffect } from "react";

function Rebalance() {
  const [data, setData] = useState({ portfolio: 0, result: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/rebalance")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch rebalance data");
        return res.json();
      })
      .then((data) => {
        setData(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const handleSave = () => {
    fetch("http://localhost:5000/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data.result),
    })
      .then((res) => res.json())
      .then((resData) => {
        alert("Recommendation saved successfully!");
      })
      .catch((err) => alert("Failed to save recommendation"));
  };

  if (loading) return <div>Loading Rebalance...</div>;
  if (error) return <div style={{ color: "red" }}>Error: {error}</div>;

  let totalBuy = 0;
  let totalSell = 0;
  
  data.result.forEach((item) => {
    if (item.action === "BUY") totalBuy += item.amount;
    if (item.action === "SELL") totalSell += item.amount;
  });

  const freshMoneyNeeded = totalBuy > totalSell ? totalBuy - totalSell : 0;

  return (
    <div style={styles.container}>
      <h2>Rebalance Recommendations</h2>
      
      {data.result.length > 0 ? (
        <>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thRow}>
                <th style={styles.th}>Fund Name</th>
                <th style={styles.th}>Current %</th>
                <th style={styles.th}>Target %</th>
                <th style={styles.th}>Action</th>
                <th style={styles.th}>Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              {data.result.map((item, index) => (
                <tr key={index} style={styles.tr}>
                  <td style={styles.td}>{item.fund_name}</td>
                  <td style={styles.td}>{item.currentPct}%</td>
                  <td style={styles.td}>
                    {item.targetPct !== null ? `${item.targetPct}%` : "N/A"}
                  </td>
                  <td style={styles.td}>
                    <span style={styles.action(item.action)}>
                      {item.action}
                    </span>
                  </td>
                  <td style={styles.td}>₹{item.amount.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={styles.summary}>
            <p><strong>Total Buy:</strong> ₹{totalBuy.toLocaleString()}</p>
            <p><strong>Total Sell:</strong> ₹{totalSell.toLocaleString()}</p>
            <p><strong>Fresh Money Needed:</strong> ₹{freshMoneyNeeded.toLocaleString()}</p>
          </div>

          <button onClick={handleSave} style={styles.saveButton}>
            Save Recommendation
          </button>
        </>
      ) : (
        <p>No funds found.</p>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: "2rem",
    maxWidth: "900px",
    margin: "0 auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: "1rem",
  },
  thRow: {
    backgroundColor: "#f4f4f4",
  },
  th: {
    padding: "12px",
    textAlign: "left",
    borderBottom: "2px solid #ddd",
  },
  tr: {
    borderBottom: "1px solid #ddd",
  },
  td: {
    padding: "12px",
  },
  action: (type) => ({
    fontWeight: "bold",
    color: type === "BUY" ? "green" : type === "SELL" ? "red" : "blue",
  }),
  summary: {
    marginTop: "2rem",
    padding: "1rem",
    backgroundColor: "#eef",
    borderRadius: "8px",
    lineHeight: "1.6",
  },
  saveButton: {
    marginTop: "1.5rem",
    padding: "0.75rem 1.5rem",
    backgroundColor: "#4CAF50",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "1rem",
  },
};

export default Rebalance;
