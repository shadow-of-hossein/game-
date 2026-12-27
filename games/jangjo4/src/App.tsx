import React from "react";
import { Routes, Route } from "react-router";
import HomePage from "./pages/_index";
import LoginPage from "./pages/login";
import OnlinePage from "./pages/online";
export default function App() {
  return <Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/online" element={<OnlinePage />} />
    <Route path="*" element={<HomePage />} />
  </Routes>;
}