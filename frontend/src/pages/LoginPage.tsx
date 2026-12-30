import { useState, type FormEvent } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiRequest } from "../services/api";
import FormInput from "../components/FormInput";
import "./LoginPage.css";

function LoginPage() {
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ identifier, password }),
      });

      localStorage.setItem("token", response.data.token);

      localStorage.setItem(
        "mustChangePassword",
        String(response.data.user.mustChangePassword)
      );

      localStorage.setItem("userRole", response.data.user.role);

      if (response.data.user.mustChangePassword) {
        navigate("/change-password", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Login failed"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <h1>Welcome to WorkSphere</h1>
        <p className="subtitle">
          Sign in to access your company workspace.
        </p>

        {error && <p className="error-message">{error}</p>}

        <form onSubmit={handleSubmit}>
          <FormInput
            label="Email or Employee ID"
            id="identifier"
            name="identifier"
            placeholder="Enter your email or employee ID"
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            required
          />

          <div className="password-field">
            <FormInput
              label="Password"
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />

            <button
              type="button"
              className="toggle-password"
              onClick={() => setShowPassword((previous) => !previous)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          <button
            type="submit"
            className="submit-button"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        <p className="register-link">
          Don't have a workspace?{" "}
          <Link to="/register">Register your company</Link>
        </p>
      </section>
    </main>
  );
}

export default LoginPage;
