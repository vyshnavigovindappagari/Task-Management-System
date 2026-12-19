
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Lock, CheckCircle2 } from "lucide-react";
import authService from "../services/authService";

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const strongPassword =
    password.length >= 12 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z\d]/.test(password);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!token) {
      setError("Reset link is missing or invalid.");
      return;
    }

    if (!strongPassword) {
      setError("Password does not meet the security requirements.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await authService.resetPassword(token, password);
      setMessage(response.message);
    } catch (err) {
      setError(
        err.response?.data?.error ||
        "Reset link is invalid or has expired."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="auth-brand">
          <Lock size={28} />
          <span>TaskFlow</span>
        </div>

        <h1>Reset password</h1>
        <p>Create a new strong password for your account.</p>

        {message && (
          <div className="success-message">
            <CheckCircle2 size={17} />
            {message}
            <div>
              <Link to="/login">Continue to login</Link>
            </div>
          </div>
        )}

        {error && <div className="error-message">{error}</div>}

        <div className="form-group">
          <label>New password</label>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
            maxLength={64}
            required
          />
        </div>

        <div className="form-group">
          <label>Confirm new password</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            autoComplete="new-password"
            required
          />
        </div>

        <p className="reset-hint">
          Minimum 12 characters, uppercase, lowercase, number and special character.
        </p>

        <button
          className="primary-button full-button"
          disabled={loading || !!message}
        >
          {loading ? "Updating..." : "Update Password"}
        </button>
      </form>
    </div>
  );
};

export default ResetPassword;
