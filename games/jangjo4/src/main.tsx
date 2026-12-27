import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router";
import { AuthProvider } from "./dev-stubs/useAuth";
import { FlootRealtimeProvider } from "./dev-stubs/FlootRealtimeProvider";
import App from "./App";
import "./base.css";
const client = new QueryClient();
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={client}>
      <AuthProvider>
        <FlootRealtimeProvider><BrowserRouter><App /></BrowserRouter></FlootRealtimeProvider>
      </AuthProvider>
    </QueryClientProvider>
  </React.StrictMode>
);