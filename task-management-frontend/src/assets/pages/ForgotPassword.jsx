
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail, Send } from "lucide-react";
import authService from "../services/authService";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await authService.forgotPassword(email);
      setMessage(response.message);
    } catch (err) {
      setError(
        err.response?.data?.error || "Unable to process request."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="auth-brand">
          <Mail size={28} />
          <span>TaskFlow</span>
        </div>

        <h1>Forgot password?</h1>
        <p>
          Enter the email address connected to your account.
          If it exists, we'll send you a secure reset link.
        </p>

        {message && <div className="success-message">{message}</div>}
        {error && <div className="error-message">{error}</div>}

        <div className="form-group">
          <label>Email address</label>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@gmail.com"
            autoComplete="email"
            required
          />
        </div>

        <button
          className="primary-button full-button"
          type="submit"
          disabled={loading}
        >
          <Send size={17} />
          {loading ? "Sending..." : "Send Reset Link"}
        </button>

        <div className="auth-footer">
          <Link to="/login">
            <ArrowLeft size={14} /> Back to login
          </Link>
        </div>
      </form>
    </div>
  );
};

export default ForgotPassword;
