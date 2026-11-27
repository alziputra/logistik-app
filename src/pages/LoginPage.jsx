import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, ShieldAlert, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const sanitizeFrontendError = (msg) => {
  if (!msg || typeof msg !== "string") return "Gagal terhubung ke server database.";
  if (msg.includes("supabase") || msg.includes("ENOTFOUND") || msg.includes("ECONNREFUSED") || msg.includes("ETIMEDOUT") || msg.includes("getaddrinfo") || msg.includes("Sequelize")) {
    return "Gagal terhubung ke Server Database Logistik. Silakan periksa jaringan koneksi Anda atau hubungi Administrator.";
  }
  return msg;
};

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState("login"); // "login" | "register"

  // Login Form States
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register Form States
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");

  // Status & Feedback States
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const { login, register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isSessionTimeout = searchParams.get("reason") === "session_timeout";

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);

    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      navigate("/dashboard", { replace: true });
    } else {
      setErrorMsg(sanitizeFrontendError(result.message) || "Login gagal, periksa email dan password Anda");
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!regName.trim()) {
      setErrorMsg("Nama lengkap wajib diisi.");
      return;
    }

    if (regPassword.length < 6) {
      setErrorMsg("Password minimal 6 karakter.");
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setErrorMsg("Konfirmasi password tidak cocok.");
      return;
    }

    setLoading(true);
    const result = await register(regName, regEmail, regPassword);
    setLoading(false);

    if (result.success) {
      setSuccessMsg(`Pendaftaran akun "${regName}" berhasil! Anda terdaftar dengan Role: USER. Mengalihkan ke sistem...`);
      // Auto login setelah register berhasil
      setTimeout(async () => {
        const autoLog = await login(regEmail, regPassword);
        if (autoLog.success) {
          navigate("/dashboard", { replace: true });
        } else {
          setActiveTab("login");
          setEmail(regEmail);
          setPassword("");
        }
      }, 1200);
    } else {
      setErrorMsg(result.message || "Gagal melakukan registrasi.");
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 lg:p-8 bg-[#18392b] relative overflow-hidden font-sans">
      <div className="absolute top-10 left-12 w-36 h-36 rounded-full bg-emerald-500/10 blur-xl pointer-events-none" />
      <div className="absolute top-1/4 left-1/3 w-64 h-64 rounded-full bg-emerald-400/10 blur-2xl pointer-events-none" />
      <div className="absolute bottom-10 right-16 w-80 h-80 rounded-full bg-emerald-300/10 blur-3xl pointer-events-none" />

      <main className="relative z-10 w-full max-w-6xl">
        <section className="w-full min-h-[min(92vh,760px)] rounded-[32px] sm:rounded-[36px] overflow-hidden flex flex-col lg:flex-row border border-emerald-800/40 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.6)]">
          <div className="login-brand-panel w-full lg:w-1/2 bg-white p-6 sm:p-10 lg:p-12 flex flex-col justify-between">
            <header className="flex items-center gap-3">
              <img src="/logo-pegadaian.png" alt="Pegadaian" className="h-10 sm:h-11 max-w-[110px] object-contain" />
              <div className="h-9 border-l-2 border-gray-200" />
              <div>
                <h2 className="text-xs sm:text-sm font-bold text-gray-800 tracking-wider uppercase leading-tight">Departemen Logistik &amp; Umum</h2>
                <p className="text-[10px] sm:text-[11px] text-gray-500 font-medium mt-0.5">Smart Logistics Information System</p>
              </div>
            </header>

            <div className="my-8 lg:my-auto flex items-center justify-center relative">
              <div className="absolute -top-4 -left-2 w-8 h-8 rounded-full bg-[#d8ebe2]/60 blur-[1px]" />
              <div className="absolute top-10 right-4 w-6 h-6 rounded-full bg-[#d8ebe2]/80" />
              <div className="absolute -bottom-3 left-10 w-5 h-5 rounded-full bg-[#cde4d9]/70" />
              <div className="absolute bottom-8 -right-2 w-4 h-4 rounded-full bg-[#d8ebe2]" />
              <div className="w-64 h-64 sm:w-72 sm:h-72 lg:w-80 lg:h-80 rounded-[48px] bg-gradient-to-tr from-[#d5ede1] via-[#e5f5ed] to-[#edf8f2] flex flex-col items-center justify-center p-6 shadow-inner relative border border-[#cbe5d7]">
                <div className="absolute top-6 left-8 w-3 h-3 rounded-full bg-white/80" />
                <div className="absolute top-12 right-10 w-2 h-2 rounded-full bg-white/70" />
                <div className="absolute bottom-12 left-10 w-2.5 h-2.5 rounded-full bg-white/80" />
                <div className="absolute bottom-8 right-14 w-3.5 h-3.5 rounded-full bg-white/90" />
                <div className="relative z-10 flex flex-col items-center">
                  <img src="/logo-smartlog.png" alt="SMARTLOG" className="w-36 h-36 sm:w-44 sm:h-44 lg:w-48 lg:h-48 object-contain drop-shadow-xl" />
                  <h3 className="mt-2 text-xl sm:text-2xl font-black tracking-tight text-[#0d5c3a]">
                    SMART<span className="text-[#3bbf6e]">LOG</span>
                  </h3>
                  <p className="text-[11px] sm:text-xs font-semibold text-gray-600 tracking-wide">Smart Logistics Information System</p>
                </div>
              </div>
            </div>

            <p className="hidden lg:block text-[11px] text-gray-500 font-medium">© {new Date().getFullYear()} SMARTLOG • Departemen Logistik &amp; Umum</p>
          </div>

          <div className="w-full lg:w-1/2 bg-[#1c4432] px-6 py-10 sm:p-10 lg:p-14 flex flex-col justify-center">
            <div className="w-full max-w-md mx-auto">
              <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-6">
                {activeTab === "login" ? "Login" : "Register"}
              </h1>

          {isSessionTimeout && !errorMsg && !successMsg && (
            <div className="mb-4 flex items-start gap-2.5 text-xs font-medium text-amber-200 bg-amber-950/40 border border-amber-500/40 p-3 rounded-2xl animate-in fade-in duration-300">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Sesi Berakhir</p>
                <p className="mt-0.5 leading-relaxed">Demi keamanan, Anda telah dikeluarkan otomatis karena tidak ada aktivitas. Silakan masuk kembali.</p>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="mb-4 flex items-start gap-2.5 text-xs text-red-200 bg-red-950/40 border border-red-500/40 p-3 rounded-2xl animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 text-red-300 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 flex items-start gap-2.5 text-xs text-emerald-200 bg-emerald-950/40 border border-emerald-500/40 p-3 rounded-2xl animate-in fade-in duration-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* FORM LOGIN */}
          {activeTab === "login" && (
            <form className="space-y-4" onSubmit={handleLoginSubmit}>
              <div>
                <label className="block text-xs sm:text-sm font-medium text-emerald-100/90 mb-1.5 pl-1">Username / Email</label>
                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-5 py-3 sm:py-3.5 bg-[#122e20]/80 border border-emerald-800/60 rounded-full text-white placeholder-emerald-300/30 text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/25 transition-all shadow-inner"
                  placeholder="Enter your email"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-emerald-100/90 mb-1.5 pl-1">Password</label>
                <div className="relative">
                  <input
                    type={showLoginPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMsg) setErrorMsg("");
                    }}
                    className={`w-full px-5 pr-12 py-3 sm:py-3.5 bg-[#122e20]/80 border rounded-full text-white placeholder-emerald-300/30 text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/25 transition-all shadow-inner ${
                      errorMsg && errorMsg.includes("Password")
                        ? "border-red-400 ring-2 ring-red-500/20"
                        : "border-emerald-800/60"
                    }`}
                    placeholder="Enter your password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-emerald-300/60 hover:text-emerald-200 focus:outline-none transition-colors cursor-pointer"
                    title={showLoginPassword ? "Sembunyikan password" : "Lihat password"}
                    aria-label={showLoginPassword ? "Sembunyikan password" : "Tampilkan password"}
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errorMsg && errorMsg.includes("Password") && (
                  <p className="mt-1.5 pl-3 text-[11px] text-red-200 font-medium">
                    Periksa kembali huruf besar/kecil (Caps Lock) atau spasi. Pastikan sesuai dengan password sementara dari Admin.
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 sm:py-3.5 px-6 rounded-full bg-[#569784] hover:bg-[#488775] active:scale-[0.98] text-white font-semibold text-sm sm:text-base shadow-lg shadow-black/20 focus:outline-none focus:ring-2 focus:ring-emerald-300/40 disabled:opacity-70 transition-all cursor-pointer flex items-center justify-center"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  "Login"
                )}
              </button>

              <div className="text-center pt-3">
                <p className="text-xs sm:text-sm text-emerald-200/80">
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("register");
                      setErrorMsg("");
                      setSuccessMsg("");
                    }}
                    className="text-emerald-300 font-semibold underline hover:text-white transition-colors"
                  >
                    Register Now
                  </button>
                </p>
              </div>
            </form>
          )}

          {/* FORM REGISTER */}
          {activeTab === "register" && (
            <form className="space-y-3.5" onSubmit={handleRegisterSubmit}>
              <div>
                <label className="block text-xs sm:text-sm font-medium text-emerald-100/90 mb-1.5 pl-1">Nama Lengkap *</label>
                <input
                  type="text"
                  required
                  autoComplete="name"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full px-5 py-3 bg-[#122e20]/80 border border-emerald-800/60 rounded-full text-white placeholder-emerald-300/30 text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/25 transition-all shadow-inner"
                  placeholder="Nama lengkap"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-emerald-100/90 mb-1.5 pl-1">Alamat Email *</label>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full px-5 py-3 bg-[#122e20]/80 border border-emerald-800/60 rounded-full text-white placeholder-emerald-300/30 text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/25 transition-all shadow-inner"
                  placeholder="nama@contoh.com"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-emerald-100/90 mb-1.5 pl-1">Password *</label>
                  <input
                    type="password"
                    required
                    autoComplete="new-password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full px-5 py-3 bg-[#122e20]/80 border border-emerald-800/60 rounded-full text-white placeholder-emerald-300/30 text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/25 transition-all shadow-inner"
                    placeholder="Min. 6 karakter"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-emerald-100/90 mb-1.5 pl-1">Ulangi Password *</label>
                  <input
                    type="password"
                    required
                    autoComplete="new-password"
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    className="w-full px-5 py-3 bg-[#122e20]/80 border border-emerald-800/60 rounded-full text-white placeholder-emerald-300/30 text-sm focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/25 transition-all shadow-inner"
                    placeholder="Ulangi password"
                  />
                </div>
              </div>

              <div className="p-3 bg-[#122e20]/80 border border-emerald-800/60 rounded-xl text-[11px] text-emerald-100 leading-relaxed">
                <span className="font-bold text-emerald-300">Hak Akses: USER</span>
                <p className="text-emerald-100/80 mt-0.5">
                  Akun yang baru terdaftar memiliki izin kelola operasional pada menu <strong>Manajemen Aset IT & Sewa</strong>.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-1 py-3 px-6 rounded-full bg-[#569784] hover:bg-[#488775] active:scale-[0.98] text-white font-semibold text-sm shadow-lg shadow-black/20 focus:outline-none focus:ring-2 focus:ring-emerald-300/40 disabled:opacity-70 transition-all cursor-pointer flex items-center justify-center"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  "Register"
                )}
              </button>

              <div className="text-center pt-2">
                <p className="text-xs sm:text-sm text-emerald-200/80">
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab("login");
                      setErrorMsg("");
                      setSuccessMsg("");
                    }}
                    className="text-emerald-300 font-semibold underline hover:text-white transition-colors"
                  >
                    Login
                  </button>
                </p>
              </div>
            </form>
          )}

            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

