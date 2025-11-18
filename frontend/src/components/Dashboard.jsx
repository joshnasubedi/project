// components/Dashboard.jsx
import React, { useEffect, useState } from "react";
import "./Dashboard.css";
import { useNavigate } from "react-router-dom";
import { fetchDataFromApi } from "../api/api";
import NotificationBell from "./NotificationBell";
import { useNotifications } from "../context/NotificationContext";

const Dashboard = () => {
  const [greeting, setGreeting] = useState("Hello!");
  const [buses, setBuses] = useState(1); // Manual count set to 1
  const [drivers, setDrivers] = useState(0);
  const [parents, setParents] = useState(0);
  const [user, setUser] = useState(null);
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const navigate = useNavigate();
  const { notifications, unreadCount } = useNotifications();

  // Fetch driver count from /api/drivers
  const fetchDriverCount = async () => {
    try {
      console.log("🚗 Fetching drivers from /api/drivers...");
      
      const response = await fetchDataFromApi("/drivers");
      const driversData = response.data || [];
      
      console.log("✅ Drivers data:", driversData);
      console.log(`🚗 Total drivers: ${driversData.length}`);
      
      animateValue(0, driversData.length, 1500, setDrivers);
      
    } catch (error) {
      console.error("❌ Error fetching drivers:", error);
      // Fallback value
      animateValue(0, 0, 1000, setDrivers);
    }
  };

  const fetchParentCount = async () => {
    try {

      const response = await fetchDataFromApi("/children?populate=parent");
      const allChildren = response.data || [];
      
      console.log(" All children data:", allChildren);

      // Get unique parent IDs from children
      const uniqueParentIds = new Set();
      
      allChildren.forEach(child => {
        const parentId = child.attributes?.parent?.data?.id;
        if (parentId) {
          uniqueParentIds.add(parentId);
        }
      });

      const parentCount = uniqueParentIds.size;
      
      console.log(` Total unique parents: ${parentCount}`);
      console.log(" Unique parent IDs:", Array.from(uniqueParentIds));
      
      animateValue(0, parentCount, 1000, setParents);
      
    } catch (error) {
      console.error(" Error fetching parent count from children:", error);
      try {
        console.log(" Trying without populate...");
        const response = await fetchDataFromApi("/children");
        const allChildren = response.data || [];
        
        const uniqueParentIds = new Set();
        allChildren.forEach(child => {
          const parentId = child.attributes?.parent;
          if (parentId) {
            uniqueParentIds.add(parentId);
          }
        });
        
        const parentCount = uniqueParentIds.size;
        console.log(` Total unique parents (fallback): ${parentCount}`);
        animateValue(0, parentCount, 1500, setParents);
      } catch (secondError) {
        console.error(" Both methods failed for parents");
        animateValue(0, 0, 1000, setParents);
      }
    }
  };

  // Animation function
  const animateValue = (start, end, duration, setter) => {
    let range = end - start;
    if (range === 0) {
      setter(end);
      return;
    }
    
    let current = start;
    let increment = end > start ? 1 : -1;
    let stepTime = Math.abs(Math.floor(duration / range));
    
    const timer = setInterval(() => {
      current += increment;
      setter(current);
      if (current === end) clearInterval(timer);
    }, stepTime);
  };

  const fetchChildren = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user) throw new Error("No user found in localStorage");

      console.log("👤 My user ID:", user.id);

      const response = await fetchDataFromApi("/children?populate=parent");
      const allChildren = response.data || []; 

      console.log("📦 All children from API:", allChildren);

      const myChildren = allChildren.filter((child) => {
        const parentId = child.attributes?.parent?.data?.id;
        console.log(`Child: ${child.attributes?.name}, Parent ID: ${parentId}`);
        return parentId === Number(user.id);
      });

      console.log(" My filtered children:", myChildren);

      const formattedChildren = myChildren.map((child) => ({
        id: child.id,
        name: child.attributes?.name,
        grade: child.attributes?.grade || "Not specified",
      }));

      console.log("🎯 Formatted children for display:", formattedChildren);
      setChildren(formattedChildren);
    } catch (error) {
      console.error(" Error fetching children:", error);
      setChildren([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // Fetch all stats
  const fetchAllStats = async () => {
    setStatsLoading(true);
    console.log("📊 Starting to fetch all stats...");
    
    try {
      await Promise.all([
        fetchDriverCount(),
        fetchParentCount()
      ]);
      console.log("✅ All stats fetched successfully");
    } catch (error) {
      console.error("❌ Error fetching stats:", error);
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user"));
    if (!userData) {
      navigate("/login");
      return;
    }
    setUser(userData);

    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good morning 🌅");
    else if (hour < 17) setGreeting("Good afternoon☀️");
    else setGreeting("Good evening🌙");

    // Set manual bus count to 1 immediately (no animation needed)
    setBuses(1);
    
    // Fetch driver and parent counts
    fetchAllStats();
    fetchChildren();

    console.log("🔔 Notification system managed by NotificationContext");
  }, [navigate]);

  return (
    <div
      className="page-container"
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "var(--background)",
        color: "var(--text)",
      }}
    >
      <main className="main">
        <nav className="navbar">
          <div className="logo">TrackNGo</div>
          <div className="nav-right">
            <span className="greeting">
              {greeting}, {user?.username}
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <NotificationBell />
              <button
                onClick={handleLogout}
                style={{
                  background: "var(--primary)",
                  color: "white",
                  border: "none",
                  padding: "0.5rem 1rem",
                  borderRadius: "6px",
                  cursor: "pointer",
                }}
              >
                Logout
              </button>
            </div>
          </div>
        </nav>

        {/* Stats Section */}
        <section className="dashboard">
          <div className="card">
            <div className="card-icon">🚌</div>
            <h3>Total Buses</h3>
            <p>{buses}</p>
            {/* No loading for manual bus count */}
          </div>

          <div className="card">
            <div className="card-icon">🧑‍✈️</div>
            <h3>Registered Drivers</h3>
            <p>{drivers}</p>
            {statsLoading && (
              <div style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.5rem' }}>
                Loading...
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-icon">👨‍👩‍👧‍👦</div>
            <h3>Parents Tracking</h3>
            <p>{parents}</p>
            {statsLoading && (
              <div style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.5rem' }}>
                Loading...
              </div>
            )}
          </div>
        </section>

        {/* Children Information Section */}
        <section
          style={{
            padding: "2rem",
            marginTop: "2rem",
            background: "var(--white)",
            borderRadius: "12px",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
            margin: "2rem",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "1.5rem",
            }}
          >
            <h2
              style={{
                color: "var(--text)",
                margin: 0,
                background:
                  "linear-gradient(135deg, var(--primary), var(--secondary))",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Your Child Information
            </h2>
            <div
              style={{
                background: "var(--primary)",
                color: "white",
                padding: "0.5rem 1rem",
                borderRadius: "20px",
                fontSize: "0.9rem",
              }}
            >
              {children.length} Child{children.length !== 1 ? "ren" : ""}
            </div>
          </div>

          {loading ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "3rem",
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  border: "4px solid #f3f3f3",
                  borderTop: "4px solid var(--primary)",
                  borderRadius: "50%",
                  animation: "spin 1s linear infinite",
                  marginBottom: "1rem",
                }}
              ></div>
              <p style={{ color: "#666", margin: 0 }}>
                Loading your child information...
              </p>
            </div>
          ) : children.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "3rem",
                background: "linear-gradient(135deg, #f8fafc, #e2e8f0)",
                borderRadius: "8px",
              }}
            >
              <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>👶</div>
              <p
                style={{
                  color: "#64748b",
                  margin: "0.5rem 0",
                  fontSize: "1.1rem",
                }}
              >
                No children registered to your account
              </p>
              <p style={{ fontSize: "0.9rem", color: "#94a3b8", margin: 0 }}>
                Contact administration if this seems incorrect.
              </p>
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                gap: "1.5rem",
              }}
            >
              {children.map((child) => (
                <div
                  key={child.id}
                  style={{
                    background: "linear-gradient(135deg, #ffffff, #f8fafc)",
                    padding: "1.5rem",
                    borderRadius: "12px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                    border: "2px solid #e2e8f0",
                    transition: "all 0.3s ease",
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: "4px",
                      background:
                        "linear-gradient(90deg, var(--primary), var(--secondary))",
                    }}
                  ></div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      marginBottom: "1rem",
                    }}
                  >
                    <div
                      style={{
                        width: "50px",
                        height: "50px",
                        background:
                          "linear-gradient(135deg, var(--primary), var(--secondary))",
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "white",
                        fontSize: "1.2rem",
                        fontWeight: "bold",
                        marginRight: "1rem",
                      }}
                    >
                      {child.name?.charAt(0) || "C"}
                    </div>
                    <div>
                      <h3
                        style={{
                          margin: 0,
                          color: "var(--text)",
                          fontSize: "1.3rem",
                        }}
                      >
                        {child.name}
                      </h3>
                      <p
                        style={{
                          margin: 0,
                          color: "#64748b",
                          fontSize: "0.9rem",
                        }}
                      >
                        Grade {child.grade}
                      </p>
                    </div>
                  </div>

                  <div
                    style={{
                      background: "#f1f5f9",
                      padding: "1rem",
                      borderRadius: "8px",
                      marginTop: "1rem",
                    }}
                  >
                    <p
                      style={{
                        margin: "0.5rem 0",
                        color: "#475569",
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                      }}
                    >
                      <span
                        style={{
                          background: "var(--secondary)",
                          color: "var(--primary)",
                          borderRadius: "4px",
                          height: "1.5rem",
                          padding: "2 rem 2rem",
                          fontSize: "1rem",
                        }}
                      >
                        📍 Your child's safety is our priority
                      </span>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Add CSS animation for loading spinner */}
        <style>
          {`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}
        </style>
      </main>
    </div>
  );
};

export default Dashboard;