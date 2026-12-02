import { useFormik } from "formik";
import * as Yup from "yup";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { loginSuccess } from "../redux/authSlice";
import API from "../services/api";
import { useState } from "react";
import { AppDispatch } from "../redux/store";
import CinematicBackground from "../components/CinematicBackground.tsx";
import { useTheme } from "../context/ThemeContext.tsx";

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { theme, toggleTheme } = useTheme();
  const [serverError, setServerError] = useState("");
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema: Yup.object({
      email: Yup.string().email("Invalid email address").required("Email is required"),
      password: Yup.string()
        .min(6, "Password must be at least 6 characters")
        .required("Password is required"),
    }),

    onSubmit: async (values) => {
      setServerError("");
      try {
        const res = await API.post("/api/auth/login", values);

        localStorage.setItem("token", res.data.token);
        dispatch(loginSuccess(res.data));
        navigate("/dashboard");
      } catch (error: any) {
        console.log(error);
        const errorMsg = error.response?.data?.message || "Login failed. Please try again.";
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
          <div className="auth-top-bar auth-top-bar--end">
            <button
              type="button"
              className="theme-toggle-btn"
              onClick={toggleTheme}
            >
              {theme === "light" ? "🌙 Dark" : "☀️ Light"}
            </button>
          </div>
          <div className="auth-badge-3d">🌍</div>
          <h2>Welcome Back</h2>
          <p className="auth-subtitle">Sign in to explore World Population &amp; Live Weather</p>

          {serverError && <div className="form-error">{serverError}</div>}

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
            Login
          </button>

          <p className="auth-footer-3d">
            Don't have an account? <Link to="/signup">Signup</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
