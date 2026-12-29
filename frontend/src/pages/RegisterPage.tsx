import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";
import FormInput from "../components/FormInput";
import "./RegisterPage.css";
interface RegisterFormData {
  companyName: string;
  companyEmail: string;
  contactNumber: string;
  website: string;
  ownerName: string;
  ownerEmail: string;
  password: string;
  confirmPassword: string;
}

const initialForm: RegisterFormData = {
  companyName: "",
  companyEmail: "",
  contactNumber: "",
  website: "",
  ownerName: "",
  ownerEmail: "",
  password: "",
  confirmPassword: "",
};

function RegisterPage() {
  const [formData, setFormData] = useState<RegisterFormData>(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const response = await apiRequest("/auth/register-company", {
        method: "POST",
        body: JSON.stringify(formData),
      });

      setMessage(response.message || "Company registered successfully!");
      setFormData(initialForm);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="register-page">
      <section className="register-card">
        <h1>Create your WorkSphere workspace</h1>
        <p className="subtitle">
          Register your company and create your owner account.
        </p>
        {error && <p className="error-message">{error}</p>}

        <form onSubmit={handleSubmit}>
          <h2>Company Information</h2>

          <FormInput
            label="Company Name"
            id="companyName"
            name="companyName"
            placeholder="Enter company name"
            value={formData.companyName}
            onChange={handleChange}
            required
          />

          <FormInput
            label="Company Email"
            id="companyEmail"
            name="companyEmail"
            type="email"
            placeholder="company@example.com"
            value={formData.companyEmail}
            onChange={handleChange}
            required
          />

          <FormInput
            label="Contact Number"
            id="contactNumber"
            name="contactNumber"
            type="tel"
            placeholder="Enter contact number"
            value={formData.contactNumber}
            onChange={handleChange}
            required
          />

          <FormInput
            label="Company Website (Optional)"
            id="website"
            name="website"
            type="url"
            placeholder="https://example.com"
            value={formData.website}
            onChange={handleChange}
          />

          <h2>Owner Information</h2>

          <FormInput
            label="Owner Name"
            id="ownerName"
            name="ownerName"
            placeholder="Enter owner name"
            value={formData.ownerName}
            onChange={handleChange}
            required
          />

          <FormInput
            label="Owner Email"
            id="ownerEmail"
            name="ownerEmail"
            type="email"
            placeholder="owner@example.com"
            value={formData.ownerEmail}
            onChange={handleChange}
            required
          />

          <div className="password-field">
            <FormInput
              label="Password"
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Minimum 8 characters"
              value={formData.password}
              onChange={handleChange}
              minLength={8}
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

          <div className="password-field">
            <FormInput
              label="Confirm Password"
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Re-enter password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
            <button
              type="button"
              className="toggle-password"
              onClick={() =>
                setShowConfirmPassword((previous) => !previous)
              }
            >
              {showConfirmPassword ? "Hide" : "Show"}
            </button>
          </div>

          <button
            type="submit"
            className="submit-button"
            disabled={loading}
          >
            {loading ? "Creating workspace..." : "Register Company"}
          </button>
          <p className="login-link">
            Already have an account?{" "}
            <Link to="/login">Sign in here</Link>
          </p>
          {message && <p className="success-message">{message}</p>}
        </form>
      </section>
    </main>
  );
}

export default RegisterPage;