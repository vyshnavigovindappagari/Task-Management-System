
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ClipboardCheck,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    usernameOrEmail: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(formData);
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Invalid username/email or password"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="auth-visual-content">
          <div className="auth-brand">
            <ClipboardCheck size={30} />
            <span>TaskFlow</span>
          </div>

          <div className="auth-visual-message">
            <span className="auth-eyebrow">WELCOME BACK</span>
            <h1>Your goals are waiting for you.</h1>
            <p>
              Sign in to continue organizing your tasks
              and making progress.
            </p>
          </div>

          <div className="auth-security-note">
            <ShieldCheck size={20} />
            <span>Secure JWT-powered sign in</span>
          </div>
        </div>
      </div>

      <div className="auth-form-side">
        <form className="auth-modern-card login-card" onSubmit={handleSubmit}>
          <div className="auth-mobile-brand">
            <ClipboardCheck size={26} />
            TaskFlow
          </div>

          <span className="auth-eyebrow">YOUR WORKSPACE</span>
          <h2>Welcome back!</h2>
          <p className="auth-description">
            Enter your account details to continue.
          </p>

          {error && <div className="error-message">{error}</div>}

          <div className="modern-field">
            <label>Username or email</label>
            <div className="modern-input-wrap">
              <Mail size={18} />
              <input
                name="usernameOrEmail"
                value={formData.usernameOrEmail}
                onChange={(event) =>
                  setFormData((previous) => ({
                    ...previous,
                    usernameOrEmail: event.target.value,
                  }))
                }
                placeholder="Enter username or email"
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div className="modern-field">
            <div className="field-label-row">
              <label>Password</label>
              <Link to="/forgot-password">Forgot password?</Link>
            </div>

            <div className="modern-input-wrap">
              <Lock size={18} />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={(event) =>
                  setFormData((previous) => ({
                    ...previous,
                    password: event.target.value,
                  }))
                }
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((value) => !value)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            className="primary-button full-button auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>

          <div className="auth-footer">
            New to TaskFlow?{" "}
            <Link to="/register">Create an account</Link>
          </div>

          <div className="auth-privacy-note">
            <ShieldCheck size={15} />
            Protected by JWT authentication
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
