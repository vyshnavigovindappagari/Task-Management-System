
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ClipboardCheck,
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  ShieldCheck,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const rules = useMemo(() => ({
    length: formData.password.length >= 12,
    upper: /[A-Z]/.test(formData.password),
    lower: /[a-z]/.test(formData.password),
    number: /\d/.test(formData.password),
    special: /[^A-Za-z\d]/.test(formData.password),
  }), [formData.password]);

  const strength = Object.values(rules).filter(Boolean).length;

  const strengthLabel = [
    "Very weak",
    "Very weak",
    "Weak",
    "Fair",
    "Good",
    "Strong",
  ][strength];

  const handleChange = (event) => {
    setFormData((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (strength !== 5) {
      setError("Please create a strong password that meets all requirements.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await register({
        username: formData.username.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      setMessage(
        response.message ||
        "Account created. Please check your email to verify your account."
      );

    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const Requirement = ({ passed, children }) => (
    <div className={`password-rule ${passed ? "passed" : ""}`}>
      {passed
        ? <CheckCircle2 size={15} />
        : <XCircle size={15} />}
      <span>{children}</span>
    </div>
  );

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="auth-visual-content">
          <div className="auth-brand">
            <ClipboardCheck size={30} />
            <span>TaskFlow</span>
          </div>

          <div className="auth-visual-message">
            <span className="auth-eyebrow">YOUR WORKSPACE, REIMAGINED</span>
            <h1>Make every day a productive one.</h1>
            <p>
              Organize your tasks, track your progress,
              and achieve your goals with TaskFlow.
            </p>
          </div>

          <div className="auth-security-note">
            <ShieldCheck size={20} />
            <span>Protected with secure authentication</span>
          </div>
        </div>
      </div>

      <div className="auth-form-side">
        <form className="auth-modern-card" onSubmit={handleSubmit}>
          <div className="auth-mobile-brand">
            <ClipboardCheck size={26} />
            TaskFlow
          </div>

          <span className="auth-eyebrow">GET STARTED FOR FREE</span>
          <h2>Create your account</h2>
          <p className="auth-description">
            Join TaskFlow and start managing your work.
          </p>

          {message && (
            <div className="success-message">
              <CheckCircle2 size={18} />
              <span>{message}</span>
            </div>
          )}

          {error && (
            <div className="error-message">{error}</div>
          )}

          <div className="modern-field">
            <label>Username</label>
            <div className="modern-input-wrap">
              <User size={18} />
              <input
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Choose a username"
                minLength={3}
                maxLength={30}
                autoComplete="username"
                required
              />
            </div>
          </div>

          <div className="modern-field">
            <label>Email address</label>
            <div className="modern-input-wrap">
              <Mail size={18} />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@gmail.com"
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="modern-field">
            <label>Password</label>
            <div className="modern-input-wrap">
              <Lock size={18} />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a strong password"
                autoComplete="new-password"
                maxLength={64}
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

            <div className="password-strength">
              <div className="strength-bars">
                {[1, 2, 3, 4, 5].map((item) => (
                  <span
                    key={item}
                    className={item <= strength ? `strength-${strength}` : ""}
                  />
                ))}
              </div>
              <span>{formData.password ? strengthLabel : "Password strength"}</span>
            </div>

            <div className="password-rules">
              <Requirement passed={rules.length}>At least 12 characters</Requirement>
              <Requirement passed={rules.upper}>One uppercase letter</Requirement>
              <Requirement passed={rules.lower}>One lowercase letter</Requirement>
              <Requirement passed={rules.number}>One number</Requirement>
              <Requirement passed={rules.special}>One special character</Requirement>
            </div>
          </div>

          <div className="modern-field">
            <label>Confirm password</label>
            <div className="modern-input-wrap">
              <Lock size={18} />
              <input
                type={showConfirm ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Enter your password again"
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirm((value) => !value)}
                aria-label="Toggle confirm password visibility"
              >
                {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {formData.confirmPassword && (
              <span className={
                formData.password === formData.confirmPassword
                  ? "match-success"
                  : "match-error"
              }>
                {formData.password === formData.confirmPassword
                  ? "Passwords match"
                  : "Passwords do not match"}
              </span>
            )}
          </div>

          <button
            className="primary-button full-button auth-submit"
            type="submit"
            disabled={loading}
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>

          <div className="auth-footer">
            Already have an account?{" "}
            <Link to="/login">Sign in</Link>
          </div>

          <div className="auth-privacy-note">
            <ShieldCheck size={15} />
            Your password is encrypted before storage.
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
