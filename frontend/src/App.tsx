import { useEffect, useState } from "react";

export default function App() {
  const [status, setStatus] = useState("checking...");

  // Ask the backend if it is running (goes through the Vite proxy).
  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await fetch("/api/health");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: { status: string } = await res.json();
        setStatus(data.status);
      } catch {
        setStatus("backend is not running");
      }
    };
    checkHealth();
  }, []);

  return (
    <main>
      <h1>Captions.ba</h1>
      <p>Backend status: {status}</p>
    </main>
  );
}