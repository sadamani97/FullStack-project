import { useFormik } from "formik";
import * as Yup from "yup";
import API from "../services/api";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import CinematicBackground from "../components/CinematicBackground.tsx";
import { useTheme } from "../context/ThemeContext.tsx";

const Signup = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [serverError, setServerError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      password: "",
    },
    validationSchema: Yup.object({
      name: Yup.string()
        .min(2, "Name must be at least 2 characters")
        .required("Name is required"),
      email: Yup.string().email("Invalid email address").required("Email is required"),
      password: Yup.string()
        .min(6, "Password must be at least 6 characters")
        .required("Password is required"),
    }),
    onSubmit: async (values) => {
      try {
        setServerError("");
        setSuccessMsg("");
        const res = await API.post("/api/auth/signup", values);
        console.log("user Registered", res.data);
        setSuccessMsg("Signup successful! Redirecting to login...");
        setTimeout(() => {
          navigate("/");
        }, 1500);
      } catch (error: any) {
        console.log(error);
        const errorMsg = error.response?.data?.message || "Signup failed. Please try again.";
        setServerError(errorMsg);
      }
    },
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-y * 10).toFixed(2)),
      rotateY: Number((x * 10).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ rotateX: 0, rotateY: 0 });

  return (
    <div className="auth-page-3d">
      <CinematicBackground variant="auth" />

      <div
        className="auth-stage-3d"
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
      >
        <form
          className="form-box auth-card-3d"
          onSubmit={formik.handleSubmit}
          style={{
            transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          }}
        >
          <div className="auth-top-bar">
            <button
              type="button"
              className="auth-back-btn"
              onClick={() => navigate("/")}
            >
              ← Back
            </button>
            <button
              type="button"
              className="theme-toggle-btn"
              onClick={toggleTheme}
            >
              {theme === "light" ? "🌙 Dark" : "☀️ Light"}
            </button>
          </div>

          <div className="auth-badge-3d">✨</div>
          <h2>Create Account</h2>
          <p className="auth-subtitle">Join to manage countries &amp; live 3D weather</p>

          {serverError && <div className="form-error">{serverError}</div>}
          {successMsg && <div className="form-success">{successMsg}</div>}

          <div className="auth-field-3d">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              name="name"
              placeholder="Enter your Name"
              type="text"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.name}
            />
            {formik.touched.name && formik.errors.name ? (
              <div className="form-error">{formik.errors.name}</div>
            ) : null}
          </div>

          <div className="auth-field-3d">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              placeholder="Enter your Email"
              type="email"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.email}
            />
            {formik.touched.email && formik.errors.email ? (
              <div className="form-error">{formik.errors.email}</div>
            ) : null}
          </div>

          <div className="auth-field-3d">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              placeholder="Enter your Password"
              name="password"
              type="password"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.password}
            />
            {formik.touched.password && formik.errors.password ? (
              <div className="form-error">{formik.errors.password}</div>
            ) : null}
          </div>

          <button type="submit" className="auth-submit-3d">
            Signup
          </button>

          <p className="auth-footer-3d">
            Already have an account? <Link to="/">Login</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Signup;
