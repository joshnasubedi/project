import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLocation } from 'react-router-dom';

const DriverLogin = () => {
  const [loginData, setLoginData] = useState({ identifier: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const navigate = useNavigate();
  const location = useLocation();

  React.useEffect(() => {
    if (location.state?.error) {
      showMessage('error', location.state.error);
      // Clear the state to avoid showing the message again on refresh
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 5000);
  };

  const handleLoginChange = (e) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1️⃣ Login
      const response = await fetch('http://localhost:1337/api/auth/local', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: loginData.identifier,
          password: loginData.password,
        }),
      });

      const data = await response.json();

      if (!data.jwt || !data.user) {
        showMessage('error', data.error?.message || 'Invalid credentials.');
        setLoading(false);
        return;
      }

      // 2️⃣ Fetch full user info with roles
      const meResponse = await fetch(`http://localhost:1337/api/users/me?populate=role`, {
        headers: { Authorization: `Bearer ${data.jwt}` },
      });
      const userData = await meResponse.json();

      // 3️⃣ Check the role correctly
      console.log('Driver User data:', userData);
      
      const userRole = userData.role?.name || userData.role;

      // 4️⃣ Only allow Driver role users
      if (userRole !== 'Driver') {
        showMessage('error', 'Access denied. Driver role required.');
        setLoading(false);
        return;
      }

      // 5️⃣ Store token & user info with DRIVER-specific keys
      localStorage.setItem('driver_token', data.jwt);
      localStorage.setItem('driver_user', JSON.stringify(userData));

      showMessage('success', 'Driver login successful!');
      setTimeout(() => navigate('/driver-homepage'), 1000);

    } catch (error) {
      console.error('Driver login error:', error);
      showMessage('error', 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleParentClick = () => {
    navigate("/login");
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center py-8"
      style={{ background: "var(--background)", color: "var(--text)" }}
    >
      <header className="navbar flex items-center justify-between w-full shadow-md">
        <a href="/" className="text-2xl font-bold tracking-wide">
          TrackNGo
        </a>
      </header>

      {message.text && (
        <div
          className={`w-96 mt-4 p-4 rounded-lg ${
            message.type === "success"
              ? "bg-green-100 border border-green-400 text-green-700"
              : "bg-red-100 border border-red-400 text-red-700"
          }`}
        >
          {message.text}
        </div>
      )}

      <div
        className="w-[360px] h-[500px] mt-6 rounded-[25px] p-5 relative overflow-hidden"
        style={{ background: "var(--white)" }}
      >
        <h2 className="text-xl font-semibold text-center mb-6">Driver Login</h2>

        <form onSubmit={handleLogin} className="w-[280px] mx-auto mt-4">
          <input
            type="text"
            name="identifier"
            value={loginData.identifier}
            onChange={handleLoginChange}
            className="w-full border-b py-3 my-3 outline-none"
            style={{ background: "transparent", borderColor: "#ccc" }}
            placeholder="Email or Username"
            required
            disabled={loading}
          />
          <input
            type="password"
            name="password"
            value={loginData.password}
            onChange={handleLoginChange}
            className="w-full border-b py-3 my-3 outline-none"
            style={{ background: "transparent", borderColor: "#ccc" }}
            placeholder="Password"
            required
            disabled={loading}
          />
          
          <div className="my-4">
            <input type="checkbox" className="mr-2" required disabled={loading} />
            <span className="text-sm">I agree to the terms and conditions.</span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-[85%] py-3 px-4 rounded-[30px] mx-auto block mt-6 disabled:opacity-50"
            style={{
              background:
                "linear-gradient(to right, var(--primary), var(--tertiary))",
              color: "var(--text)",
            }}
          >
            {loading ? "Logging in..." : "Log In"}
          </button>
        </form>

        <button
          className="mt-8 py-3 px-6 rounded-[30px] mx-auto block"
          onClick={handleParentClick}
          disabled={loading}
          style={{
            background: "linear-gradient(to right, var(--primary), var(--tertiary))",
            color: "var(--text)"
          }}
        >
          Continue as parent
        </button>
      </div>
    </div>
  );
};

export default DriverLogin;