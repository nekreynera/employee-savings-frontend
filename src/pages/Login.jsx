
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import api from "../api/axios";

export default function Login() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: "",
        password: "",
    });

    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError("");

        try {
            const response = await api.post("/login", form);

           const { token, user } = response.data.data;

            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));

            navigate("/");
        } catch (err) {
            const message =
                err.response?.data?.errors?.email?.[0] ||
                err.response?.data?.message ||
                "Unable to login. Please try again.";

            setError(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-container">
                <div className="login-brand">
                    <div className="login-logo">
                        <i className="fa-solid fa-piggy-bank"></i>
                    </div>

                    <h4>Employee Savings</h4>
                    <p>Savings and Loan Management System</p>
                </div>

                <div className="login-card">
                    <h5 className="fw-bold mb-1">Welcome Back</h5>
                    <p className="text-muted small mb-4">
                        Sign in to access your account.
                    </p>

                    {error && (
                        <div className="alert alert-danger py-2 small">
                            <i className="fa-solid fa-circle-exclamation me-2"></i>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label">
                                Email Address
                            </label>

                            <div className="input-group">
                                <span className="input-group-text">
                                    <i className="fa-solid fa-envelope"></i>
                                </span>

                                <input
                                    type="email"
                                    name="email"
                                    className="form-control"
                                    placeholder="Enter your email"
                                    value={form.email}
                                    onChange={handleChange}
                                    autoComplete="username"
                                    required
                                />
                            </div>
                        </div>

                        <div className="mb-4">
                            <label className="form-label">
                                Password
                            </label>

                            <div className="input-group">
                                <span className="input-group-text">
                                    <i className="fa-solid fa-lock"></i>
                                </span>

                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    className="form-control"
                                    placeholder="Enter your password"
                                    value={form.password}
                                    onChange={handleChange}
                                    autoComplete="current-password"
                                    required
                                />

                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                >
                                    <i className={`fa-solid ${
                                        showPassword ? "fa-eye-slash" : "fa-eye"
                                    }`}></i>
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary w-100 login-btn"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                    Signing in...
                                </>
                            ) : (
                                <>
                                    Sign In
                                    <i className="fa-solid fa-arrow-right-to-bracket ms-2"></i>
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <div className="text-center mt-4 text-muted small">
                    Employee Savings and Loan Management System
                </div>
            </div>
        </div>
    );
}
