import { useState } from "react";
import {
  Youtube,
  Link,
  Download,
  Loader,
  AlertTriangle,
  Music,
  X,
  Pause,
} from "lucide-react";
import Layout from "../components/Layout";
import StatusCard from "../components/StatusCard";
import axios from "axios";
import { toast } from "react-toastify";


const YToMP3 = () => {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [videoInfo, setVideoInfo] = useState(null);

  const isValidYouTubeUrl = (url) => {
    const youtubeRegex =
      /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.?be)\/.+$/;
    return youtubeRegex.test(url);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!url) {
      setStatus("error");
      setErrorMessage("Please enter a YouTube URL to begin.");
      return;
    }

    if (!isValidYouTubeUrl(url)) {
      setStatus("error");
      setErrorMessage(
        "The URL you entered does not appear to be a valid YouTube link."
      );
      return;
    }

    const id = url.split("v=")[1]?.split("&")[0] || url.split("youtu.be/")[1]?.split("?")[0];
    if (!id) {
      setStatus("error");
      setErrorMessage("Invalid YouTube URL format. Please check the link.");
      return;
    }

    setStatus("loading");
    setErrorMessage("");
    const ApiUrl = import.meta.env.VITE_MP3_API_URL;
    const options = {
      method: "POST",
      headers: {
        "x-rapidapi-key": import.meta.env.VITE_API_KEY,
        "x-rapidapi-host": "youtube-mp3-2025.p.rapidapi.com",
        "Content-Type": "application/json",
      },
    };
    try {
      const response = await axios.post(ApiUrl, { id: id }, options);
      const data = response.data;
      const headers = response.headers;

      const rateInfo = {
        rateLimit: headers["x-ratelimit-requests-limit"] || "Unknown",
        remainingRequests: headers["x-ratelimit-requests-remaining"] || "Unknown",
        resetTime: headers["x-ratelimit-requests-reset"] || "Unknown",
      };

      localStorage.setItem("rateInfo", JSON.stringify(rateInfo));

      if (data.status === "error") {
        setStatus("error");
        setErrorMessage(data.message || "Failed to fetch video information.");
        return;
      }
      setVideoInfo({
        title: data.title || "Unknown Title",
        duration: data.lengthSeconds || "0.00",
        linkDownload: data.linkDownload || "",
        ...rateInfo,
      });

      setStatus("success");
      toast.success("Video converted successfully!");
    } catch (error) {
      console.error(error);
      setStatus("error");
      setErrorMessage(
        error.response?.data?.message ||
          "An error occurred while processing your request."
      );
      toast.error("Conversion failed.");
    }
  };

  const handleReset = () => {
    setUrl("");
    setStatus("idle");
    setErrorMessage("");
    setVideoInfo(null);
  };

  const renderStatusContent = () => {
    switch (status) {
      case "loading":
        return (
          <div className="flex flex-col items-center gap-4 animate-in fade-in zoom-in duration-300">
            <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
            <p className="text-indigo-400 font-bold tracking-wider uppercase text-xs">Converting Audio...</p>
          </div>
        );
      case "success":
        return (
          <div className="glass-card rounded-3xl p-8 w-full animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border-2 border-dashed border-white/10 rounded-2xl w-32 h-32 flex-shrink-0 flex items-center justify-center group">
                <Music className="w-16 h-16 text-indigo-400 group-hover:scale-110 transition-transform duration-500" />
              </div>
              <div className="flex-1 text-center md:text-left">
                <h3 className="font-bold text-2xl text-white leading-tight mb-2">
                  {videoInfo?.title}
                </h3>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                  <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Duration: {videoInfo?.duration ? new Date(videoInfo.duration * 1000).toISOString().substr(11, 8) : "Unknown"}
                  </span>
                  <span className="px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-xs font-bold text-indigo-400 uppercase tracking-widest">
                    MP3 High Quality
                  </span>
                </div>
                
                <div className="mt-6">
                  <audio controls className="w-full h-10 rounded-lg bg-transparent">
                    <source src={videoInfo?.linkDownload} type="audio/mpeg" />
                  </audio>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
              <a
                href={videoInfo?.linkDownload}
                download={`${videoInfo?.title}.mp3`}
                className="premium-button bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold py-4 px-6 rounded-2xl flex items-center justify-center gap-3 shadow-lg shadow-emerald-500/20"
              >
                <Download className="w-5 h-5" />
                Download MP3
              </a>
              <button
                onClick={handleReset}
                className="premium-button bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold py-4 px-6 rounded-2xl flex items-center justify-center gap-3"
              >
                <X className="w-5 h-5" />
                Convert Another
              </button>
            </div>
          </div>
        );
      case "error":
        return (
          <div className="glass-card border-red-500/20 bg-red-500/5 p-8 rounded-3xl text-center animate-in zoom-in duration-300">
            <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Conversion Failed</h3>
            <p className="text-red-400/80 mb-6">{errorMessage}</p>
            <button
              onClick={handleReset}
              className="px-6 py-2 bg-white/5 border border-white/10 rounded-xl text-white font-bold hover:bg-white/10 transition-colors"
            >
              Try Again
            </button>
          </div>
        );
      case "idle":
      default:
        return (
          <div className="text-center py-12 opacity-40">
            <Music className="w-16 h-16 text-slate-500 mx-auto mb-4" />
            <p className="text-slate-400 font-medium">Your converted audio will appear here</p>
          </div>
        );
    }
  };

  return (
    <Layout>
      <div className="min-h-screen p-4 pt-28">
        <div className="w-full max-w-3xl mx-auto">
          <header className="text-center mb-12">
            <div className="inline-flex items-center justify-center p-4 bg-white/5 rounded-3xl border border-white/10 mb-6">
              <Youtube className="w-12 h-12 text-red-500" />
            </div>
            <h1 className="text-5xl font-black tracking-tighter mb-4">
              <span className="gradient-text">YouTube</span>
              <br />
              <span className="text-white">to MP3</span>
            </h1>
            <p className="text-lg text-slate-400 max-w-md mx-auto">
              Extract high-quality audio from any YouTube video instantly.
            </p>
          </header>

          <div className="glass-card rounded-[2rem] p-8 shadow-indigo-500/10">
            <form onSubmit={handleSubmit}>
              <label
                htmlFor="youtube-url"
                className="block text-sm font-bold uppercase tracking-widest text-slate-400 mb-4 ml-1"
              >
                YouTube Video URL
              </label>
              <div className="relative flex items-center">
                <Link className="absolute left-5 w-5 h-5 text-indigo-400 pointer-events-none z-10" />
                <input
                  type="text"
                  id="youtube-url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full glass-input bg-white/[0.02] text-white rounded-2xl pl-14 pr-4 py-4 outline-none text-lg"
                  disabled={status === "loading"}
                />
              </div>
              <button
                type="submit"
                className="mt-6 w-full premium-button bg-gradient-to-r from-red-600 via-rose-600 to-purple-600 text-white font-bold py-5 px-4 rounded-2xl flex items-center justify-center gap-3 shadow-xl shadow-red-600/20"
                disabled={status === "loading"}
              >
                {status === "loading" ? (
                  <Loader className="w-6 h-6 animate-spin" />
                ) : (
                  <Music className="w-6 h-6" />
                )}
                <span className="text-lg">{status === "loading" ? "Converting..." : "Convert to MP3"}</span>
              </button>
            </form>

            {videoInfo && (
              <div className="mt-8 pt-8 border-t border-white/5">
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">
                  <span>API Usage Limits</span>
                  <span>{videoInfo.remainingRequests} / {videoInfo.rateLimit}</span>
                </div>
                <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                    style={{
                      width: `${(videoInfo.remainingRequests / videoInfo.rateLimit) * 100}%`,
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="mt-12 min-h-[200px] flex items-center justify-center">
            {renderStatusContent()}
          </div>
        </div>
        
        <footer className="text-center mt-20 text-slate-500 text-sm pb-10">
          <p>&copy; {new Date().getFullYear()} YT to MP3. High fidelity audio.</p>
        </footer>
      </div>
    </Layout>
  );
};

export default YToMP3;
