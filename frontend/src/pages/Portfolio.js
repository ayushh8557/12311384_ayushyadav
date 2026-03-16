import React, { useState, useEffect } from 'react';

function Portfolio() {
  const [holdings, setHoldings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('http://localhost:5000/holdings')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch holdings');
        return res.json();
      })
      .then(data => {
        setHoldings(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Loading Portfolio...</div>;
  if (error) return <div style={{ color: 'red' }}>Error: {error}</div>;

  const totalValue = holdings.reduce((sum, item) => sum + item.current_value, 0);

  return (
    <div style={styles.container}>
      <h2>Current Portfolio</h2>
      
      {holdings.length > 0 ? (
        <table style={styles.table}>
          <thead>
            <tr style={styles.thRow}>
              <th style={styles.th}>Fund Name</th>
              <th style={styles.th}>Current Value (₹)</th>
            </tr>
          </thead>
          <tbody>
            {holdings.map((item, index) => (
              <tr key={index} style={styles.tr}>
                <td style={styles.td}>{item.fund_name}</td>
                <td style={styles.td}>₹{item.current_value.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr style={styles.tfootRow}>
              <td style={styles.tf}><strong>Total Value</strong></td>
              <td style={styles.tf}><strong>₹{totalValue.toLocaleString()}</strong></td>
            </tr>
          </tfoot>
        </table>
      ) : (
        <p>No holdings found.</p>
      )}
    </div>
  );
}

const styles = {
  container: {
    padding: '2rem',
    maxWidth: '800px',
    margin: '0 auto'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    marginTop: '1rem'
  },
  thRow: {
    backgroundColor: '#f4f4f4'
  },
  th: {
    padding: '12px',
    textAlign: 'left',
    borderBottom: '2px solid #ddd'
  },
  tr: {
    borderBottom: '1px solid #ddd'
  },
  td: {
    padding: '12px'
  },
  tfootRow: {
    backgroundColor: '#eef',
  },
  tf: {
    padding: '12px',
    borderTop: '2px solid #ccc'
  }
};

export default Portfolio;
