import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import GenerateKundli from './components/GenerateKundli';
import Login from './components/Login';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Navigate to="/" replace />} />
          <Route
            path="/kundli"
            element={
              <ProtectedRoute>
                <GenerateKundli />
              </ProtectedRoute>
            }
          />
          <Route
            path="/generate-kundli"
            element={
              <ProtectedRoute>
                <GenerateKundli />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
