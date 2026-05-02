import { Outlet, Link, useLocation } from "react-router-dom";
import { Film, Users, MessageSquare, Menu, X, Zap, LogOut, Shield, Sun, Moon } from "lucide-react";
import { useState } from "react";
import { cn } from "./lib/utils";
import { useAuth } from "./AuthContext";
import { auth } from "./firebase";
import { signOut } from "firebase/auth";

export default function Layout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { user, isAdmin } = useAuth();
  const [theme, setTheme] = useState(localStorage.getItem('fastHubTheme') || 'dark');

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('fastHubTheme', newTheme);
    if (newTheme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
  };

  // Initialize theme on mount
  if (theme === 'light') {
    document.documentElement.classList.add('light');
  } else {
    document.documentElement.classList.remove('light');
  }

  const navItems = [
    { name: "Saga", href: "/movies", icon: Film },
    { name: "The Crew", href: "/crew", icon: Users },
    { name: "Family Chat", href: "/chat", icon: MessageSquare },
  ];

  if (isAdmin) {
    navItems.push({ name: "Admin", href: "/admin", icon: Shield });
  }

  const handleSignOut = () => {
    signOut(auth);
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-blue-500 selection:text-white bg-black text-white font-sans">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 h-16 px-4 md:px-8 border-b border-white/10 flex items-center justify-between bg-black/80 backdrop-blur-md">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center group">
            <span className="text-2xl font-black italic tracking-tighter text-white group-hover:opacity-80 transition-opacity">
              F&F <span className="text-blue-500">HUB</span>
            </span>
          </Link>
          
          <div className="hidden lg:flex gap-6 text-xs uppercase tracking-widest font-bold text-gray-400">
            {navItems.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={cn(
                  "hover:text-white transition-colors pb-1 border-b",
                  location.pathname.startsWith(item.href)
                    ? "text-white border-blue-500"
                    : "border-transparent"
                )}
              >
                {item.name}
              </Link>
            ))}
            <a href="#" className="hover:text-white transition-colors border-b border-transparent pb-1">Missions</a>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <div className="hidden sm:flex h-8 px-3 rounded bg-white/5 border border-white/10 items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]"></div>
            <span className="text-[10px] font-mono text-blue-400 uppercase tracking-tighter">Nitrous System: Optimized</span>
          </div>

          <button 
            onClick={handleSignOut}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 text-[10px] uppercase tracking-widest font-bold text-gray-400 hover:text-white hover:bg-white/5 rounded border border-transparent hover:border-white/10 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
          
          {/* Mobile menu button */}
          <div className="lg:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white focus:outline-none"
            >
              {isMobileMenuOpen ? (
                <X className="block h-6 w-6" />
              ) : (
                <Menu className="block h-6 w-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="absolute top-16 left-0 right-0 lg:hidden bg-zinc-950 border-b border-white/10 shadow-xl">
            <div className="px-4 py-4 space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-4 text-xs uppercase tracking-widest font-bold rounded",
                    location.pathname.startsWith(item.href)
                      ? "bg-blue-500/10 text-blue-500"
                      : "text-gray-400 hover:bg-zinc-900 hover:text-white"
                  )}
                >
                  <item.icon className="w-4 h-4" />
                  {item.name}
                </Link>
              ))}
              <button
                onClick={() => { handleSignOut(); setIsMobileMenuOpen(false); }}
                className="w-full flex items-center gap-3 px-3 py-4 text-xs uppercase tracking-widest font-bold rounded text-red-400 hover:bg-red-500/10"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-grow pt-16 flex flex-col relative overflow-hidden">
        {/* Ambient Background Glow (from design theme) */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-900/20 blur-[120px] rounded-full -mr-48 -mt-48 pointer-events-none z-0"></div>
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="h-24 px-4 md:px-8 border-t border-white/10 flex items-center bg-black relative z-10 w-full overflow-hidden">
        <div className="flex-shrink-0 mr-4 md:mr-8">
          <span className="text-[8px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-gray-500">22 Years of Speed</span>
        </div>
        <div className="flex-1 flex gap-2 items-center min-w-0">
          <div className="flex-1 h-px bg-zinc-800 flex justify-between items-center">
            {[...Array(9)].map((_, i) => (
              <div key={i} className="hidden sm:block w-2 h-2 rounded-full bg-zinc-600"></div>
            ))}
            <div className="w-6 h-6 rounded-full bg-blue-500 border-4 border-black ring-1 ring-blue-500/50 flex-shrink-0"></div>
          </div>
        </div>
        <div className="ml-4 md:ml-8 flex gap-4 md:gap-8 flex-shrink-0">
            <div className="text-right">
                <p className="text-[8px] md:text-[10px] uppercase font-bold text-blue-500">Current Era</p>
                <p className="text-[10px] md:text-xs font-black italic text-white">THE ENDGAME</p>
            </div>
            <div className="hidden sm:block text-right opacity-30">
                <p className="text-[10px] uppercase font-bold text-white">Next Phase</p>
                <p className="text-xs font-black italic text-white">H11-TBA</p>
            </div>
        </div>
      </footer>
    </div>
  );
}
