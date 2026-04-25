import { useState, useEffect, useRef } from "react";
import Layout from "../components/Layout";
import axios from "axios";
import { toast } from "react-toastify";
import { Download, Link, Loader, Share2 } from "lucide-react";
import "../components/placeholder-animation.css";
import FeedbackButton from "../components/FeedbackButton";

const socialMediaSites = [
  "https://www.youtube.com/watch?v=...",
  "https://www.facebook.com/watch?v=...",
  "https://www.instagram.com/p/...",
  "https://www.tiktok.com/@user/video/...",
];

export default function Home() {
  const [mediaData, setMediaData] = useState();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [url, setUrl] = useState("");
  const [placeholder, setPlaceholder] = useState(socialMediaSites[0]);
  const placeholderRef = useRef(null);

  useEffect(() => {
    const interval = setInterval(() => {
      if (placeholderRef.current) {
        placeholderRef.current.classList.add("placeholder-slide-out");
      }

      setTimeout(() => {
        setPlaceholder((prevPlaceholder) => {
          const currentIndex = socialMediaSites.indexOf(prevPlaceholder);
          const nextIndex = (currentIndex + 1) % socialMediaSites.length;
          return socialMediaSites[nextIndex];
        });
        if (placeholderRef.current) {
          placeholderRef.current.classList.remove("placeholder-slide-out");
          placeholderRef.current.classList.add("placeholder-slide-in");
        }
      }, 500);

      setTimeout(() => {
        if (placeholderRef.current) {
          placeholderRef.current.classList.remove("placeholder-slide-in");
        }
      }, 1000);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const downloadMedia = async (e) => {
    e.preventDefault();
    if (!url) {
      toast.error("Please enter a valid url");
      return;
    }
    if (
      !url.includes("facebook") &&
      !url.includes("youtube") &&
      !url.includes("instagram") &&
      !url.includes("tiktok")
    ) {
      toast.error(
        "Please enter a valid url for facebook, youtube, instagram, tiktok"
      );
      return;
    }

    const options = {
      method: "GET",
      url: "https://social-media-video-downloader.p.rapidapi.com/smvd/get/all",
      params: { url: url },
      headers: {
        "x-rapidapi-key": import.meta.env.VITE_API_KEY,
        "x-rapidapi-host": "social-media-video-downloader.p.rapidapi.com",
      },
    };

    setLoading(true);
    try {
      const response = await axios.request(options);
      setMediaData(response.data);
      setLoading(false);
    } catch (error) {
      console.error(error);
      if (error.response?.status === 429) {
        toast.error("Too many requests, please try again later");
        setError("Too many requests, please try again later");
      } else if (error.response?.status === 401) {
        toast.error("Unauthorized Invalid API Key, please check your API key");
        setError("Unauthorized Invalid API Key, please check your API key");
      } else {
        toast.error("Something went wrong. Please try again.");
      }
      setLoading(false);
    }
  };

  return (
    <Layout>
      <main className="min-h-screen p-4 pt-28">
        <div className="w-full max-w-3xl mx-auto">
          <header className="text-center mb-12">
            <div className="inline-flex items-center justify-center p-4 bg-white/5 rounded-3xl border border-white/10 mb-6">
              <Share2 className="w-12 h-12 text-indigo-500 animate-pulse" />
            </div>
            <h1 className="text-5xl font-black tracking-tighter mb-4">
              <span className="gradient-text">Social Media</span>
              <br />
              <span className="text-white">Downloader</span>
            </h1>
            <p className="text-lg text-slate-400 max-w-md mx-auto">
              Download high-quality videos from your favorite platforms in seconds.
            </p>
          </header>

          <div className="glass-card rounded-[2rem] p-8 shadow-indigo-500/10">
            <form onSubmit={downloadMedia}>
              <label
                htmlFor="video-url"
                className="block text-sm font-bold uppercase tracking-widest text-slate-400 mb-4 ml-1"
              >
                Enter Video URL
              </label>
              <div className="relative flex items-center">
                <Link className="absolute left-5 w-5 h-5 text-indigo-400 pointer-events-none z-10" />
                <input
                  type="text"
                  id="video-url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder={url ? "" : placeholder}
                  className="w-full glass-input bg-white/[0.02] text-white rounded-2xl pl-14 pr-4 py-4 outline-none text-lg"
                  disabled={loading}
                />
                {!url && (
                  <div ref={placeholderRef} className="placeholder-text pl-14 text-slate-500">
                    {placeholder}
                  </div>
                )}
              </div>
              <button
                type="submit"
                className="mt-6 w-full premium-button bg-gradient-to-r from-indigo-600 via-purple-600 to-rose-600 text-white font-bold py-5 px-4 rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-indigo-600/20"
                disabled={loading}
              >
                {loading ? (
                  <Loader className="w-6 h-6 animate-spin" />
                ) : (
                  <Download className="w-6 h-6" />
                )}
                <span className="text-lg">{loading ? "Processing..." : "Generate Download Links"}</span>
              </button>
            </form>
          </div>

          {loading && (
            <div className="flex flex-col items-center justify-center mt-12 gap-4">
              <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
              <p className="text-indigo-400 font-medium animate-pulse">Fetching video data...</p>
            </div>
          )}

          {mediaData && !loading && (
            <div className="mt-12 space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
              <div className="glass-card rounded-[2rem] overflow-hidden">
                <div className="aspect-video w-full bg-black/40 flex items-center justify-center relative group">
                  <video controls className="w-full h-full object-contain">
                    <source src={mediaData.links[0]?.link} type="video/mp4" />
                  </video>
                </div>
                <div className="p-8">
                  <h2 className="text-2xl font-bold text-white mb-6 line-clamp-2">
                    {mediaData.title}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {mediaData.links.map((link, index) => (
                      <a
                        key={index}
                        href={link.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="premium-button bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-3"
                      >
                        <Download className="w-5 h-5 text-indigo-400" />
                        Download {link.quality}
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-8 glass-card border-red-500/20 bg-red-500/5 p-6 rounded-2xl text-center">
              <p className="text-red-400 font-medium">{error}</p>
            </div>
          )}
        </div>
        
        <FeedbackButton />
        
        <footer className="text-center mt-20 text-slate-500 text-sm pb-10">
          <p>&copy; {new Date().getFullYear()} Social Media Downloader. Built for speed.</p>
        </footer>
      </main>
    </Layout>
  );
}

