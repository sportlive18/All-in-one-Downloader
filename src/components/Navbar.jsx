import { Link, NavLink } from "react-router-dom";
import { DownloadCloud } from "lucide-react";

export default function Navbar() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#030712]/50 border-b border-white/5 backdrop-blur-md">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center gap-2 group">
            <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform duration-300">
              <DownloadCloud className="w-6 h-6 text-white" />
            </div>
            <Link
              to="/"
              className="text-2xl font-extrabold tracking-tight text-white hover:opacity-80 transition-opacity"
            >
              <span className="md:hidden gradient-text">SMD</span>
              <span className="hidden md:inline gradient-text">Social Media Downloader</span>
            </Link>
          </div>

          <nav>
            <ul className="flex items-center gap-8">
              <li>
                <NavLink
                  to="/"
                  className={({ isActive }) =>
                    `text-sm font-bold uppercase tracking-widest transition-all duration-300 ${
                      isActive
                        ? "text-indigo-400"
                        : "text-slate-400 hover:text-white"
                    }`
                  }
                >
                  Home
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/yt-mp3"
                  className={({ isActive }) =>
                    `text-sm font-bold uppercase tracking-widest transition-all duration-300 ${
                      isActive
                        ? "text-indigo-400"
                        : "text-slate-400 hover:text-white"
                    }`
                  }
                >
                  YT to MP3
                </NavLink>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}


