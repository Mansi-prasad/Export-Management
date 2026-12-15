import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'

const savedTheme = localStorage.getItem("exportflow_theme");
let useDarkTheme = savedTheme === "dark";

if (savedTheme !== "light" && savedTheme !== "dark") {
  try {
    const preferences = JSON.parse(
      localStorage.getItem("exportflow_preferences") || "{}",
    );
    useDarkTheme = preferences.theme === "dark";
  } catch {
    useDarkTheme = false;
  }
}

document.documentElement.classList.toggle("dark", useDarkTheme);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
)
