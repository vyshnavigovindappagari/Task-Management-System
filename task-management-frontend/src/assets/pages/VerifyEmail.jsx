
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, XCircle } from "lucide-react";
import authService from "../services/authService";

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("Verifying your email...");

  useEffect(() => {
    let active = true;

    const verify = async () => {
      if (!token) {
        if (active) {
          setStatus("error");
          setMessage("Verification link is missing.");
        }
        return;
      }

      try {
        const response = await authService.verifyEmail(token);

        if (active) {
          setStatus("success");
          setMessage(response.message);
        }
      } catch (error) {
        if (active) {
          setStatus("error");
          setMessage(
            error.response?.data?.error ||
            "Verification failed. The link may have expired."
          );
        }
      }
    };

    verify();

    return () => {
      active = false;
    };
  }, [token]);

  return (
    <div className="auth-container">
      <div className="auth-card verification-card">
        {status === "success" ? (
          <CheckCircle2 size={48} color="#16a34a" />
        ) : status === "error" ? (
          <XCircle size={48} color="#dc2626" />
        ) : (
          <div className="verification-loader" />
        )}

        <h1>
          {status === "success"
            ? "Email verified!"
            : status === "error"
              ? "Verification failed"
              : "Please wait"}
        </h1>

        <p>{message}</p>

        {status !== "loading" && (
          <Link className="primary-button full-button" to="/login">
            Go to Login
          </Link>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;
