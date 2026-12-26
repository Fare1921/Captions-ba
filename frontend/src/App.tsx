import { useEffect, useState } from "react";
import { Route, Routes } from "react-router";
import Navbar from "./components/Navbar";
import LanguageContext from "./contexts/LanguageContext";
import UserContext from "./contexts/UserContext";
import Home from "./pages/Home";
import Watch from "./pages/Watch";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import Requests from "./pages/Requests";
import NewRequest from "./pages/NewRequest";
import RequestDetail from "./pages/RequestDetail";
import type { Lang, User } from "./types";
 
const STORAGE_KEY = "captions.user";
const LANG_KEY = "captions.lang";
 
function loadUser(): User | null {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return null;
  try {
    return JSON.parse(saved) as User;
  } catch {
    // Broken data in localStorage: forget it instead of crashing the page.
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}
 
function loadLang(): Lang {
  return localStorage.getItem(LANG_KEY) === "en" ? "en" : "bs";
}
 
export default function App() {
  const [user, setUser] = useState<User | null>(loadUser);
  const [lang, setLang] = useState<Lang>(loadLang);
 
  // Remember the signed-in user after a page refresh (Web Storage API).
  useEffect(() => {
    if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEY);
  }, [user]);
 
  // Remember the chosen language and tell the browser which language the page is in.
  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang;
  }, [lang]);
 
  return (
    <LanguageContext value={{ lang, setLang }}>
      <UserContext value={{ user, setUser }}>
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/watch/:id" element={<Watch />} />
            <Route path="/login" element={<Login />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/requests" element={<Requests />} />
            <Route path="/requests/new" element={<NewRequest />} />
            <Route path="/requests/:id" element={<RequestDetail />} />
          </Routes>
        </main>
      </UserContext>
    </LanguageContext>
  );
}
 