import React, { useState, useEffect } from "react";

function EditPlan() {
  const [funds, setFunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/plan")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch plan");
        return res.json();
      })
      .then((data) => {
        setFunds(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const handleChange = (index, newValue) => {
    const updatedFunds = [...funds];
    updatedFunds[index].allocation_pct = Number(newValue) || 0;
    setFunds(updatedFunds);
  };

  const currentTotal = funds.reduce((sum, f) => sum + f.allocation_pct, 0);

  const handleSave = () => {
    if (currentTotal !== 100) {
      alert(`Validation Error: Total allocation must be exactly 100%. Currently it is ${currentTotal}%`);
      return;
    }

    fetch("http://localhost:5000/plan", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(funds),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to save plan");
        return res.json();
      })
      .then((resData) => {
        alert("Plan saved and recalculated successfully!");
      })
      .catch((err) => alert("Failed to save plan: " + err.message));
  };

  if (loading) return <div>Loading Plan...</div>;
  if (error) return <div style={{ color: "red" }}>Error: {error}</div>;

  return (
    <div style={styles.container}>
      <h2>Edit Recommended Plan</h2>
      
      <table style={styles.table}>
        <thead>
          <tr style={styles.thRow}>
            <th style={styles.th}>Fund Name</th>
            <th style={styles.th}>Allocation %</th>
          </tr>
        </thead>
        <tbody>
          {funds.map((item, index) => (
            <tr key={item.fund_id} style={styles.tr}>
              <td style={styles.td}>{item.fund_name}</td>
              <td style={styles.td}>
                <input
                  type="number"
                  value={item.allocation_pct === 0 ? '' : item.allocation_pct}
                  onChange={(e) => handleChange(index, e.target.value)}
                  style={styles.input}
                  min="0"
                  max="100"
                />
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr style={styles.tfootRow}>
            <td style={styles.tf}><strong>Total Allocation</strong></td>
            <td style={styles.tf}>
              <strong style={{ color: currentTotal === 100 ? 'green' : 'red' }}>
                {currentTotal}%
              </strong>
            </td>
          </tr>
        </tfoot>
      </table>

      <button
        onClick={handleSave}
        style={{
          ...styles.saveButton,
          backgroundColor: currentTotal === 100 ? "#2196F3" : "#ccc",
          cursor: currentTotal === 100 ? "pointer" : "not-allowed"
        }}
        disabled={currentTotal !== 100}
      >
        Recalculate / Save
      </button>
    </div>
  );
}

const styles = {
  container: {
    padding: "2rem",
    maxWidth: "800px",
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
  input: {
    padding: "8px",
    width: "80px",
    borderRadius: "4px",
    border: "1px solid #ccc"
  },
  tfootRow: {
    backgroundColor: "#eef",
  },
  tf: {
    padding: "12px",
    borderTop: "2px solid #ccc",
  },
  saveButton: {
    marginTop: "1.5rem",
    padding: "0.75rem 1.5rem",
    color: "white",
    border: "none",
    borderRadius: "4px",
    fontSize: "1rem",
  },
};

export default EditPlan;
