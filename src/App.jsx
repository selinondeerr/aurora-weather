import { useState, useEffect, useRef, useCallback } from "react";

const WMO_CODES = {
  0: { desc: "Açık", icon: "☀️", night: "🌙" },
  1: { desc: "Çoğunlukla Açık", icon: "🌤️", night: "🌙" },
  2: { desc: "Parçalı Bulutlu", icon: "⛅", night: "☁️" },
  3: { desc: "Kapalı", icon: "☁️", night: "☁️" },
  45: { desc: "Sisli", icon: "🌫️", night: "🌫️" },
  48: { desc: "Kırağılı Sis", icon: "🌫️", night: "🌫️" },
  51: { desc: "Hafif Çisenti", icon: "🌦️", night: "🌧️" },
  53: { desc: "Çisenti", icon: "🌦️", night: "🌧️" },
  55: { desc: "Yoğun Çisenti", icon: "🌧️", night: "🌧️" },
  61: { desc: "Hafif Yağmur", icon: "🌦️", night: "🌧️" },
  63: { desc: "Yağmurlu", icon: "🌧️", night: "🌧️" },
  65: { desc: "Şiddetli Yağmur", icon: "🌧️", night: "🌧️" },
  66: { desc: "Dondurucu Yağmur", icon: "🌨️", night: "🌨️" },
  67: { desc: "Şiddetli Dondurucu Yağmur", icon: "🌨️", night: "🌨️" },
  71: { desc: "Hafif Kar", icon: "🌨️", night: "🌨️" },
  73: { desc: "Kar Yağışlı", icon: "❄️", night: "❄️" },
  75: { desc: "Yoğun Kar", icon: "❄️", night: "❄️" },
  77: { desc: "Kar Taneleri", icon: "❄️", night: "❄️" },
  80: { desc: "Hafif Sağanak", icon: "🌦️", night: "🌧️" },
  81: { desc: "Sağanak Yağış", icon: "🌧️", night: "🌧️" },
  82: { desc: "Şiddetli Sağanak", icon: "⛈️", night: "⛈️" },
  85: { desc: "Hafif Kar Sağanağı", icon: "🌨️", night: "🌨️" },
  86: { desc: "Yoğun Kar Sağanağı", icon: "❄️", night: "❄️" },
  95: { desc: "Gök Gürültülü Fırtına", icon: "⛈️", night: "⛈️" },
  96: { desc: "Dolu ile Fırtına", icon: "⛈️", night: "⛈️" },
  99: { desc: "Şiddetli Dolu Fırtınası", icon: "⛈️", night: "⛈️" },
};

const getWeatherInfo = (code, isNight = false) => {
  const info = WMO_CODES[code] || { desc: "Bilinmiyor", icon: "🌡️", night: "🌡️" };
  return { desc: info.desc, icon: isNight ? info.night : info.icon };
};

const DAYS_TR = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const DAYS_SHORT = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];

const windDir = (deg) => {
  const dirs = ["K", "KD", "D", "GD", "G", "GB", "B", "KB"];
  return dirs[Math.round(deg / 45) % 8];
};

/* ── Animated Background Blobs ────────────────────────── */
function AuroraBackground() {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 0, overflow: "hidden", background: "linear-gradient(160deg, #030014 0%, #050520 30%, #0a0a2e 60%, #030014 100%)" }}>
      <div className="aurora-blob blob-1" />
      <div className="aurora-blob blob-2" />
      <div className="aurora-blob blob-3" />
      <div className="aurora-blob blob-4" />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 0%, rgba(0,196,204,0.06) 0%, transparent 60%)" }} />
    </div>
  );
}

/* ── Glass Card ───────────────────────────────────────── */
function GlassCard({ children, style, className = "", glow, onClick, hover = true }) {
  const glowColor = glow || "rgba(0,196,204,0.12)";
  return (
    <div
      onClick={onClick}
      className={`glass-card ${hover ? "glass-hover" : ""} ${className}`}
      style={{
        background: "rgba(255,255,255,0.04)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        border: "1px solid rgba(255,255,255,0.07)",
        borderRadius: 20,
        padding: "24px",
        boxShadow: `0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05), 0 0 60px ${glowColor}`,
        transition: "all 0.4s cubic-bezier(0.16,1,0.3,1)",
        cursor: onClick ? "pointer" : "default",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/* ── Typing Text Effect ───────────────────────────────── */
function TypingText({ text, speed = 18 }) {
  const [displayed, setDisplayed] = useState("");
  const idx = useRef(0);
  useEffect(() => {
    setDisplayed("");
    idx.current = 0;
    if (!text) return;
    const timer = setInterval(() => {
      idx.current++;
      setDisplayed(text.slice(0, idx.current));
      if (idx.current >= text.length) clearInterval(timer);
    }, speed);
    return () => clearInterval(timer);
  }, [text, speed]);
  return (
    <span>
      {displayed}
      {displayed.length < (text?.length || 0) && <span className="cursor-blink">|</span>}
    </span>
  );
}

/* ── Skeleton Loader ──────────────────────────────────── */
function Skeleton({ w = "100%", h = 20, r = 8 }) {
  return <div className="skeleton-pulse" style={{ width: w, height: h, borderRadius: r, background: "rgba(255,255,255,0.06)" }} />;
}

/* ── Detail Metric Card ───────────────────────────────── */
function MetricCard({ icon, label, value, unit, color }) {
  return (
    <GlassCard style={{ padding: "18px 20px", textAlign: "center" }} glow={color || "rgba(99,102,241,0.1)"}>
      <div style={{ fontSize: 26, marginBottom: 6 }}>{icon}</div>
      <div style={{ fontSize: 11, color: "rgba(255,255,255,0.45)", textTransform: "uppercase", letterSpacing: 1.5, fontWeight: 600, marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color: "#e2e8f0" }}>
        {value}<span style={{ fontSize: 13, fontWeight: 400, color: "rgba(255,255,255,0.5)", marginLeft: 3 }}>{unit}</span>
      </div>
    </GlassCard>
  );
}

/* ══════════════════════════════════════════════════════════
   MAIN APP
   ══════════════════════════════════════════════════════════ */
export default function App() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cityInput, setCityInput] = useState("");
  const [cityName, setCityName] = useState("İstanbul");
  const [coords, setCoords] = useState({ lat: 41.0082, lon: 28.9784 });
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [aiInsight, setAiInsight] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [activeQuick, setActiveQuick] = useState(null);
  const [mounted, setMounted] = useState(false);
  const searchRef = useRef(null);
  const searchTimer = useRef(null);

  useEffect(() => {
    setMounted(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude });
          reverseGeocode(pos.coords.latitude, pos.coords.longitude);
        },
        () => fetchWeather(coords.lat, coords.lon)
      );
    } else {
      fetchWeather(coords.lat, coords.lon);
    }
  }, []);

  useEffect(() => {
    if (coords.lat && coords.lon) fetchWeather(coords.lat, coords.lon);
  }, [coords]);

  useEffect(() => {
    const handler = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowSuggestions(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const reverseGeocode = async (lat, lon) => {
    try {
      const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=&latitude=${lat}&longitude=${lon}&count=1&language=tr`);
      const resp = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=tr`);
      const data = await resp.json();
      if (data?.address) {
        setCityName(data.address.city || data.address.town || data.address.province || "Konum");
      }
    } catch { /* fallback */ }
  };

  const fetchWeather = async (lat, lon) => {
    setLoading(true);
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,wind_speed_10m,wind_direction_10m,pressure_msl,cloud_cover,uv_index,is_day&hourly=temperature_2m,weather_code,precipitation_probability,relative_humidity_2m,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max&timezone=auto&forecast_days=7`;
      const res = await fetch(url);
      const data = await res.json();
      setWeather(data);
    } catch (err) {
      console.error("Weather fetch error:", err);
    }
    setLoading(false);
  };

  const searchCity = async (query) => {
    if (query.length < 2) { setSuggestions([]); return; }
    try {
      const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=6&language=tr`);
      const data = await res.json();
      setSuggestions(data.results || []);
      setShowSuggestions(true);
    } catch { setSuggestions([]); }
  };

  const selectCity = (city) => {
    setCityName(city.name);
    setCoords({ lat: city.latitude, lon: city.longitude });
    setCityInput("");
    setShowSuggestions(false);
    setSuggestions([]);
    setAiInsight(null);
    setActiveQuick(null);
  };

  const handleCityInput = (e) => {
    const val = e.target.value;
    setCityInput(val);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => searchCity(val), 300);
  };

  /* ── AI Insight ──────────────────────────── */
  const fetchAiInsight = async (type) => {
    if (!weather) return;
    setActiveQuick(type);
    setAiLoading(true);
    setAiInsight(null);

    const c = weather.current;
    const wInfo = getWeatherInfo(c.weather_code, !c.is_day);
    const dailyToday = weather.daily;

    const contextStr = `Şehir: ${cityName}. Şu an: ${c.temperature_2m}°C, hissedilen ${c.apparent_temperature}°C, ${wInfo.desc}, nem %${c.relative_humidity_2m}, rüzgar ${c.wind_speed_10m} km/s ${windDir(c.wind_direction_10m)}, UV indeksi ${c.uv_index || 0}, yağış ${c.precipitation}mm. Bugün max: ${dailyToday.temperature_2m_max[0]}°C, min: ${dailyToday.temperature_2m_min[0]}°C, yağış olasılığı %${dailyToday.precipitation_probability_max[0]}. Gün doğumu: ${dailyToday.sunrise[0]?.split("T")[1]}, gün batımı: ${dailyToday.sunset[0]?.split("T")[1]}.`;

    const prompts = {
      umbrella: `${contextStr}\n\nBugün şemsiye lazım mı? Kısa, samimi ve net bir Türkçe yanıt ver (2-3 cümle). Emoji kullanabilirsin.`,
      clothing: `${contextStr}\n\nBugün ne giymeli? Kısa, samimi ve pratik bir Türkçe kıyafet önerisi ver (2-3 cümle). Emoji kullanabilirsin.`,
      goout: `${contextStr}\n\nDışarı çıkmak için en iyi saat aralığı hangisi? Kısa Türkçe yanıt ver (2-3 cümle). Saatlik tahminleri de göz önünde bulundur. Emoji kullanabilirsin.`,
      summary: `${contextStr}\n\nBugünün hava durumunu kısa ve akıllı bir şekilde yorumla. Türkçe, samimi, 3-4 cümle. Emoji kullanabilirsin.`
    };

    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompts[type] }),
      });
      const data = await response.json();
      setAiInsight(data.text || "Yapay zeka yanıtı alınamadı.");
    } catch {
      setAiInsight("Bağlantı hatası. Lütfen tekrar deneyin.");
    }
    setAiLoading(false);
  };

  /* ── Derived Data ────────────────────────── */
  const current = weather?.current;
  const hourly = weather?.hourly;
  const daily = weather?.daily;
  const isNight = current ? !current.is_day : false;
  const weatherInfo = current ? getWeatherInfo(current.weather_code, isNight) : null;

  const now = new Date();
  const currentHourIdx = hourly ? hourly.time.findIndex(t => new Date(t) >= now) : 0;
  const next24h = hourly ? hourly.time.slice(currentHourIdx, currentHourIdx + 24).map((t, i) => ({
    time: new Date(t),
    temp: hourly.temperature_2m[currentHourIdx + i],
    code: hourly.weather_code[currentHourIdx + i],
    precip: hourly.precipitation_probability[currentHourIdx + i],
    humidity: hourly.relative_humidity_2m[currentHourIdx + i],
    wind: hourly.wind_speed_10m[currentHourIdx + i],
  })) : [];

  const dailyData = daily ? daily.time.map((t, i) => ({
    date: new Date(t),
    max: daily.temperature_2m_max[i],
    min: daily.temperature_2m_min[i],
    code: daily.weather_code[i],
    precip: daily.precipitation_probability_max[i],
    sunrise: daily.sunrise[i],
    sunset: daily.sunset[i],
    uv: daily.uv_index_max[i],
  })) : [];

  const tempRange = dailyData.length > 0 ? {
    min: Math.min(...dailyData.map(d => d.min)),
    max: Math.max(...dailyData.map(d => d.max))
  } : { min: 0, max: 40 };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&family=DM+Sans:wght@300;400;500;600;700&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --cyan: #00c4cc;
          --purple: #7c3aed;
          --blue: #3b82f6;
          --teal: #00f5d4;
          --indigo: #6366f1;
          --deep: #030014;
          --text: #e2e8f0;
          --text-dim: rgba(255,255,255,0.45);
          --glass: rgba(255,255,255,0.04);
          --glass-border: rgba(255,255,255,0.07);
        }

        body { font-family: 'DM Sans', sans-serif; color: var(--text); overflow-x: hidden; }

        .aurora-blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(120px);
          opacity: 0.35;
          animation: blobMove 20s ease-in-out infinite alternate;
        }
        .blob-1 {
          width: 600px; height: 600px;
          background: radial-gradient(circle, #00c4cc, transparent 70%);
          top: -15%; left: -10%;
          animation-duration: 22s;
        }
        .blob-2 {
          width: 500px; height: 500px;
          background: radial-gradient(circle, #7c3aed, transparent 70%);
          top: 30%; right: -15%;
          animation-duration: 26s;
          animation-delay: -5s;
        }
        .blob-3 {
          width: 450px; height: 450px;
          background: radial-gradient(circle, #3b82f6, transparent 70%);
          bottom: -10%; left: 20%;
          animation-duration: 24s;
          animation-delay: -10s;
        }
        .blob-4 {
          width: 350px; height: 350px;
          background: radial-gradient(circle, #00f5d4, transparent 70%);
          top: 60%; left: 50%;
          opacity: 0.2;
          animation-duration: 30s;
          animation-delay: -8s;
        }

        @keyframes blobMove {
          0% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(80px, -60px) scale(1.15); }
          66% { transform: translate(-40px, 40px) scale(0.9); }
          100% { transform: translate(60px, 20px) scale(1.05); }
        }

        .glass-hover:hover {
          transform: translateY(-4px) scale(1.01);
          border-color: rgba(255,255,255,0.14) !important;
          box-shadow: 0 12px 40px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.08), 0 0 80px rgba(0,196,204,0.15) !important;
        }

        .cursor-blink { animation: blink 0.8s step-end infinite; color: var(--cyan); }
        @keyframes blink { 50% { opacity: 0; } }

        .skeleton-pulse { animation: pulse 1.8s ease-in-out infinite; }
        @keyframes pulse { 0%, 100% { opacity: 0.3; } 50% { opacity: 0.08; } }

        .fade-up {
          animation: fadeUp 0.7s cubic-bezier(0.16,1,0.3,1) forwards;
          opacity: 0;
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .hero-icon {
          font-size: 80px;
          filter: drop-shadow(0 0 40px rgba(0,196,204,0.3));
          animation: iconFloat 4s ease-in-out infinite;
        }
        @keyframes iconFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        .search-input {
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 16px;
          padding: 14px 20px 14px 48px;
          color: #fff;
          font-size: 15px;
          font-family: 'DM Sans', sans-serif;
          width: 100%;
          outline: none;
          transition: all 0.3s ease;
          backdrop-filter: blur(20px);
        }
        .search-input:focus {
          border-color: var(--cyan);
          box-shadow: 0 0 30px rgba(0,196,204,0.15);
          background: rgba(255,255,255,0.08);
        }
        .search-input::placeholder { color: rgba(255,255,255,0.3); }

        .quick-btn {
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 14px;
          padding: 16px;
          color: #fff;
          cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.3s ease;
          text-align: center;
          flex: 1;
          min-width: 0;
        }
        .quick-btn:hover {
          background: rgba(255,255,255,0.08);
          border-color: rgba(255,255,255,0.15);
          transform: translateY(-2px);
        }
        .quick-btn.active {
          background: linear-gradient(135deg, rgba(0,196,204,0.15), rgba(124,58,237,0.15));
          border-color: rgba(0,196,204,0.4);
          box-shadow: 0 0 30px rgba(0,196,204,0.1);
        }

        .hourly-scroll {
          display: flex;
          gap: 10px;
          overflow-x: auto;
          padding: 8px 4px;
          scrollbar-width: none;
          -ms-overflow-style: none;
        }
        .hourly-scroll::-webkit-scrollbar { display: none; }

        .hourly-card {
          flex-shrink: 0;
          width: 76px;
          padding: 14px 10px;
          border-radius: 16px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.06);
          text-align: center;
          transition: all 0.3s;
          cursor: default;
        }
        .hourly-card:hover {
          background: rgba(255,255,255,0.08);
          border-color: rgba(0,196,204,0.3);
          transform: translateY(-3px);
        }
        .hourly-card.now {
          background: linear-gradient(180deg, rgba(0,196,204,0.12), rgba(124,58,237,0.08));
          border-color: rgba(0,196,204,0.35);
        }

        .daily-row {
          display: grid;
          grid-template-columns: 100px 40px 1fr 50px 50px;
          align-items: center;
          gap: 12px;
          padding: 14px 16px;
          border-radius: 12px;
          transition: all 0.2s;
        }
        .daily-row:hover {
          background: rgba(255,255,255,0.04);
        }

        .temp-bar-track {
          height: 6px;
          border-radius: 3px;
          background: rgba(255,255,255,0.06);
          position: relative;
          overflow: hidden;
        }
        .temp-bar-fill {
          position: absolute;
          height: 100%;
          border-radius: 3px;
          background: linear-gradient(90deg, var(--cyan), var(--purple));
          transition: all 0.5s ease;
        }

        .suggestion-item {
          padding: 12px 20px;
          cursor: pointer;
          transition: background 0.2s;
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 14px;
          color: var(--text);
        }
        .suggestion-item:hover {
          background: rgba(0,196,204,0.1);
        }

        .glow-text {
          background: linear-gradient(135deg, var(--cyan), var(--teal), var(--blue));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .section-title {
          font-family: 'Outfit', sans-serif;
          font-size: 15px;
          font-weight: 600;
          color: rgba(255,255,255,0.5);
          text-transform: uppercase;
          letter-spacing: 2px;
          margin-bottom: 16px;
        }

        @media (max-width: 640px) {
          .hero-icon { font-size: 56px; }
          .quick-btns-row { flex-direction: column; }
          .metrics-grid { grid-template-columns: 1fr 1fr !important; }
          .daily-row { grid-template-columns: 80px 32px 1fr 40px 40px; gap: 8px; padding: 10px 8px; }
        }
      `}</style>

      <AuroraBackground />

      <div style={{ position: "relative", zIndex: 1, maxWidth: 720, margin: "0 auto", padding: "24px 16px 60px" }}>

        {/* ── HEADER ────────────────────────────── */}
        <div className={mounted ? "fade-up" : ""} style={{ animationDelay: "0s", marginBottom: 32 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 24 }}>
            <span style={{ fontSize: 22 }}>✦</span>
            <span style={{ fontFamily: "Outfit", fontWeight: 700, fontSize: 18, letterSpacing: 3, textTransform: "uppercase" }} className="glow-text">Aurora Weather</span>
            <span style={{ fontSize: 22 }}>✦</span>
          </div>

          {/* Search */}
          <div ref={searchRef} style={{ position: "relative" }}>
            <div style={{ position: "absolute", left: 18, top: "50%", transform: "translateY(-50%)", fontSize: 18, opacity: 0.4, zIndex: 2 }}>⌕</div>
            <input
              className="search-input"
              placeholder="Şehir ara..."
              value={cityInput}
              onChange={handleCityInput}
              onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            />
            {showSuggestions && suggestions.length > 0 && (
              <div style={{
                position: "absolute", top: "calc(100% + 6px)", left: 0, right: 0, zIndex: 100,
                background: "rgba(10,10,40,0.95)", backdropFilter: "blur(24px)", border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: 16, overflow: "hidden", boxShadow: "0 16px 48px rgba(0,0,0,0.5)"
              }}>
                {suggestions.map((s, i) => (
                  <div key={i} className="suggestion-item" onClick={() => selectCity(s)}>
                    <span style={{ opacity: 0.5 }}>📍</span>
                    <span>{s.name}</span>
                    <span style={{ fontSize: 12, opacity: 0.4, marginLeft: "auto" }}>{s.admin1 || ""} {s.country || ""}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── HERO SECTION ─────────────────────── */}
        {loading ? (
          <GlassCard style={{ textAlign: "center", padding: 60 }}>
            <div style={{ fontSize: 48, marginBottom: 16, animation: "iconFloat 2s ease-in-out infinite" }}>🌐</div>
            <Skeleton w="50%" h={40} r={12} />
            <div style={{ height: 12 }} />
            <Skeleton w="30%" h={20} r={8} />
          </GlassCard>
        ) : current && (
          <div className={mounted ? "fade-up" : ""} style={{ animationDelay: "0.1s" }}>
            <GlassCard style={{ textAlign: "center", padding: "40px 24px 32px", marginBottom: 20 }} glow="rgba(0,196,204,0.18)">
              <div style={{ fontSize: 13, color: "var(--text-dim)", letterSpacing: 1, marginBottom: 4 }}>📍 {cityName}</div>
              <div className="hero-icon" style={{ margin: "12px 0" }}>{weatherInfo?.icon}</div>
              <div style={{ fontFamily: "Outfit", fontSize: 72, fontWeight: 800, lineHeight: 1, marginBottom: 4, background: "linear-gradient(180deg, #fff 30%, rgba(255,255,255,0.5))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                {Math.round(current.temperature_2m)}°
              </div>
              <div style={{ fontSize: 16, color: "rgba(255,255,255,0.7)", marginBottom: 6, fontWeight: 500 }}>{weatherInfo?.desc}</div>
              <div style={{ fontSize: 13, color: "var(--text-dim)" }}>
                Hissedilen {Math.round(current.apparent_temperature)}° &nbsp;·&nbsp; ↑{Math.round(daily?.temperature_2m_max[0])}° &nbsp; ↓{Math.round(daily?.temperature_2m_min[0])}°
              </div>
            </GlassCard>
          </div>
        )}

        {/* ── QUICK ACTIONS ────────────────────── */}
        {!loading && current && (
          <div className={mounted ? "fade-up" : ""} style={{ animationDelay: "0.2s", marginBottom: 20 }}>
            <div className="quick-btns-row" style={{ display: "flex", gap: 10 }}>
              {[
                { key: "umbrella", icon: "🌂", label: "Şemsiye?" },
                { key: "clothing", icon: "👕", label: "Ne Giymeli?" },
                { key: "goout", icon: "🚶", label: "En İyi Saat" },
                { key: "summary", icon: "✨", label: "AI Yorum" },
              ].map(({ key, icon, label }) => (
                <button
                  key={key}
                  className={`quick-btn ${activeQuick === key ? "active" : ""}`}
                  onClick={() => fetchAiInsight(key)}
                >
                  <div style={{ fontSize: 24, marginBottom: 6 }}>{icon}</div>
                  <div style={{ fontSize: 12, fontWeight: 600, opacity: 0.8 }}>{label}</div>
                </button>
              ))}
            </div>

            {/* AI Response */}
            {(aiLoading || aiInsight) && (
              <GlassCard style={{ marginTop: 14, padding: "18px 22px" }} glow="rgba(124,58,237,0.15)">
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                  <span style={{ fontSize: 14, background: "linear-gradient(135deg, var(--cyan), var(--purple))", borderRadius: 8, padding: "3px 8px" }}>AI</span>
                  <span style={{ fontSize: 12, color: "var(--text-dim)" }}>Yapay Zeka Asistanı</span>
                </div>
                <div style={{ fontSize: 14, lineHeight: 1.7, color: "rgba(255,255,255,0.85)" }}>
                  {aiLoading ? (
                    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                      <span className="cursor-blink" style={{ fontSize: 16 }}>●</span>
                      <span style={{ color: "var(--text-dim)" }}>Analiz ediliyor...</span>
                    </div>
                  ) : (
                    <TypingText text={aiInsight} speed={14} />
                  )}
                </div>
              </GlassCard>
            )}
          </div>
        )}

        {/* ── HOURLY FORECAST ─────────────────── */}
        {!loading && next24h.length > 0 && (
          <div className={mounted ? "fade-up" : ""} style={{ animationDelay: "0.3s", marginBottom: 20 }}>
            <GlassCard style={{ padding: "20px 16px" }}>
              <div className="section-title">Saatlik Tahmin</div>
              <div className="hourly-scroll">
                {next24h.map((h, i) => {
                  const hr = h.time.getHours();
                  const isNow = i === 0;
                  const info = getWeatherInfo(h.code, hr < 6 || hr > 20);
                  return (
                    <div key={i} className={`hourly-card ${isNow ? "now" : ""}`}>
                      <div style={{ fontSize: 11, color: isNow ? "var(--cyan)" : "var(--text-dim)", fontWeight: 600, marginBottom: 8 }}>
                        {isNow ? "Şimdi" : `${String(hr).padStart(2, "0")}:00`}
                      </div>
                      <div style={{ fontSize: 24, marginBottom: 6 }}>{info.icon}</div>
                      <div style={{ fontSize: 16, fontWeight: 700, fontFamily: "Outfit" }}>{Math.round(h.temp)}°</div>
                      {h.precip > 0 && (
                        <div style={{ fontSize: 10, color: "var(--cyan)", marginTop: 4, fontWeight: 600 }}>💧{h.precip}%</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </GlassCard>
          </div>
        )}

        {/* ── 7-DAY FORECAST ──────────────────── */}
        {!loading && dailyData.length > 0 && (
          <div className={mounted ? "fade-up" : ""} style={{ animationDelay: "0.4s", marginBottom: 20 }}>
            <GlassCard style={{ padding: "20px 10px" }}>
              <div className="section-title" style={{ paddingLeft: 10 }}>7 Günlük Tahmin</div>
              {dailyData.map((d, i) => {
                const info = getWeatherInfo(d.code);
                const range = tempRange.max - tempRange.min || 1;
                const left = ((d.min - tempRange.min) / range) * 100;
                const width = ((d.max - d.min) / range) * 100;
                const isToday = i === 0;
                return (
                  <div key={i} className="daily-row" style={{ opacity: isToday ? 1 : 0.85 }}>
                    <div style={{ fontSize: 13, fontWeight: isToday ? 700 : 500, color: isToday ? "var(--cyan)" : "var(--text)" }}>
                      {isToday ? "Bugün" : DAYS_TR[d.date.getDay()]}
                    </div>
                    <div style={{ fontSize: 22 }}>{info.icon}</div>
                    <div className="temp-bar-track">
                      <div className="temp-bar-fill" style={{ left: `${left}%`, width: `${Math.max(width, 4)}%` }} />
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, textAlign: "right", color: "var(--text-dim)" }}>{Math.round(d.min)}°</div>
                    <div style={{ fontSize: 13, fontWeight: 700, textAlign: "right" }}>{Math.round(d.max)}°</div>
                  </div>
                );
              })}
            </GlassCard>
          </div>
        )}

        {/* ── DETAILS GRID ────────────────────── */}
        {!loading && current && (
          <div className={mounted ? "fade-up" : ""} style={{ animationDelay: "0.5s", marginBottom: 20 }}>
            <div className="section-title">Detaylar</div>
            <div className="metrics-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
              <MetricCard icon="💧" label="Nem" value={current.relative_humidity_2m} unit="%" color="rgba(0,196,204,0.12)" />
              <MetricCard icon="💨" label="Rüzgar" value={Math.round(current.wind_speed_10m)} unit={`km/s ${windDir(current.wind_direction_10m)}`} color="rgba(99,102,241,0.12)" />
              <MetricCard icon="☀️" label="UV İndeks" value={current.uv_index || 0} unit="" color="rgba(251,191,36,0.12)" />
              <MetricCard icon="🌡️" label="Basınç" value={Math.round(current.pressure_msl)} unit="hPa" color="rgba(124,58,237,0.12)" />
              <MetricCard icon="☁️" label="Bulut" value={current.cloud_cover} unit="%" color="rgba(148,163,184,0.12)" />
              <MetricCard icon="🌧️" label="Yağış" value={current.precipitation} unit="mm" color="rgba(56,189,248,0.12)" />
            </div>
          </div>
        )}

        {/* ── SUNRISE/SUNSET ──────────────────── */}
        {!loading && daily && (
          <div className={mounted ? "fade-up" : ""} style={{ animationDelay: "0.6s", marginBottom: 30 }}>
            <GlassCard style={{ display: "flex", justifyContent: "space-around", padding: "22px", textAlign: "center" }}>
              <div>
                <div style={{ fontSize: 28, marginBottom: 6 }}>🌅</div>
                <div style={{ fontSize: 11, color: "var(--text-dim)", letterSpacing: 1, textTransform: "uppercase", fontWeight: 600 }}>Gün Doğumu</div>
                <div style={{ fontSize: 20, fontWeight: 700, fontFamily: "Outfit", marginTop: 4 }}>{daily.sunrise[0]?.split("T")[1]}</div>
              </div>
              <div style={{ width: 1, background: "rgba(255,255,255,0.08)" }} />
              <div>
                <div style={{ fontSize: 28, marginBottom: 6 }}>🌇</div>
                <div style={{ fontSize: 11, color: "var(--text-dim)", letterSpacing: 1, textTransform: "uppercase", fontWeight: 600 }}>Gün Batımı</div>
                <div style={{ fontSize: 20, fontWeight: 700, fontFamily: "Outfit", marginTop: 4 }}>{daily.sunset[0]?.split("T")[1]}</div>
              </div>
            </GlassCard>
          </div>
        )}

        {/* ── FOOTER ──────────────────────────── */}
        <div style={{ textAlign: "center", paddingTop: 20, borderTop: "1px solid rgba(255,255,255,0.05)" }}>
          <div className="glow-text" style={{ fontFamily: "Outfit", fontWeight: 700, fontSize: 14, letterSpacing: 2, marginBottom: 8 }}>✦ AURORA WEATHER</div>
          <div style={{ fontSize: 11, color: "var(--text-dim)", lineHeight: 1.8 }}>
            Open-Meteo & Claude AI ile güçlendirilmiştir<br />
            Gerçek zamanlı veri · Yapay zeka destekli tahmin
          </div>
        </div>
      </div>
    </>
  );
}
