import React from 'react';

function Navbar({ activeTab, setActiveTab }) {
  const tabs = [
    { id: 'portfolio', label: 'Current Portfolio' },
    { id: 'rebalance', label: 'Rebalance' },
    { id: 'editPlan', label: 'Edit Plan' }
  ];

  return (
    <nav style={styles.navbar}>
      <h2 style={styles.logo}>Amit Sharma Portfolio</h2>
      <div style={styles.navLinks}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              ...styles.navButton,
              ...(activeTab === tab.id ? styles.activeButton : {})
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </nav>
  );
}

const styles = {
  navbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#333',
    padding: '1rem 2rem',
    color: '#fff'
  },
  logo: {
    margin: 0
  },
  navLinks: {
    display: 'flex',
    gap: '1rem'
  },
  navButton: {
    background: 'none',
    border: 'none',
    color: '#aaa',
    cursor: 'pointer',
    fontSize: '1rem',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    transition: 'background-color 0.2s, color 0.2s'
  },
  activeButton: {
    color: '#fff',
    backgroundColor: '#555'
  }
};

export default Navbar;
