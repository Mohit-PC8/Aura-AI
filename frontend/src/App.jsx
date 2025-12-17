import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Ai from './Componenets/Ai'; // <-- Import your AI page

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Ai />} /> {/* Route for AI page */}
      </Routes>
    </Router>
  );
}

export default App;
