"use client";

import Link from "next/link";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <nav className="w-full flex flex-col sm:flex-row items-center justify-between px-4 sm:px-8 py-4 border-b bg-white dark:bg-gray-900 dark:border-gray-700 dark:text-white gap-3 sm:gap-0">
      <Link href="/" className="text-xl font-bold">
        Assistant IA
      </Link>
      <div className="flex flex-wrap justify-center items-center gap-4 sm:gap-6 text-sm">
        <Link href="/dashboard">Dashboard</Link>
<Link href="/generate">Générer</Link>
<Link href="/profile">Profil</Link>
<Link href="/settings">Paramètres</Link>

        {user ? (
          <>
            <span className="text-gray-500">{user}</span>
            <button
              onClick={logout}
              className="text-red-500 hover:underline"
            >
              Déconnexion
            </button>
          </>
        ) : (
          <Link href="/login">Connexion</Link>
        )}
        <button
  onClick={toggleTheme}
  className="px-2 py-1 rounded border text-sm"
>
  {theme === "light" ? "🌙" : "☀️"}
</button>
      </div>
    </nav>
  );
}

