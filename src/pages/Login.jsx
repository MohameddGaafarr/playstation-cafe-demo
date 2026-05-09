import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import UiButton from "../components/ui/UiButton";
import UiCard from "../components/ui/UiCard";
import UiAlert from "../components/ui/UiAlert";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = () => {
    const result = login(username, password);
    if (result.ok) {
      navigate("/");
      return;
    }
    setError(result.message || "Invalid username or password");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      <div className="login-bg-gradient" />
      <div className="login-bg-glow login-bg-glow-left" />
      <div className="login-bg-glow login-bg-glow-right" />
      <div className="login-animated-overlay" />

      <div className="floating-elements" aria-hidden="true">
        <span className="float-item ps-controller c1">🎮</span>
        <span className="float-item ps-controller c2">🎮</span>
        <span className="float-item ps-symbol s1 tint-blue">✕</span>
        <span className="float-item ps-symbol s2 tint-red">◯</span>
        <span className="float-item ps-symbol s3 tint-pink">□</span>
        <span className="float-item ps-symbol s4 tint-green">△</span>
        <span className="float-item ps-symbol s5 tint-blue">◯</span>
        <span className="float-item ps-symbol s6 tint-pink">✕</span>
        <span className="float-item ps-symbol s7 tint-green">□</span>
        <span className="float-item ps-symbol s8 tint-red">△</span>
      </div>

      <UiCard className="login-card w-full max-w-sm flex flex-col justify-center">
        <div className="text-center title-block">
          <h1 className="font-gaming login-brand-title">
            <span className="hero-text">HERO</span>
            <span className="cafe-text">PLAYSTATION CAFE</span>
          </h1>
          <p className="subtitle">Elite Gaming Hub</p>
        </div>
        <div className="alert-block">
          <UiAlert message={error} />
        </div>

        <div className="fields-block">
          <input
            placeholder="Username"
            className="ui-input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            className="ui-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <UiButton onClick={handleLogin} className="w-full login-submit">
            Login
          </UiButton>
        </div>
      </UiCard>
    </div>
  );
}
