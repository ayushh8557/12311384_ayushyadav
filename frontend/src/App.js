import React, { useState } from "react";
import ErrorBoundary from "./ErrorBoundary";
import Navbar from "./components/Navbar";
import Portfolio from "./pages/Portfolio";
import Rebalance from "./pages/Rebalance";
import EditPlan from "./pages/EditPlan";

function App() {
  const [activeTab, setActiveTab] = useState("portfolio");

  const renderPage = () => {
    switch (activeTab) {
      case "portfolio": return <Portfolio />;
      case "rebalance": return <Rebalance />;
      case "editPlan": return <EditPlan />;
      default: return <Portfolio />;
    }
  };

  return (
    <ErrorBoundary>
      <div>
        <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
        
        <main style={{ padding: '20px' }}>
          {renderPage()}
        </main>
      </div>
    </ErrorBoundary>
  );
}

export default App;