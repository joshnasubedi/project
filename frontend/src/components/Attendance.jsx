import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchDataFromApi } from "../api/api";
import "./Dashboard.css";
import { Weight } from "lucide-react";

const Attendance = () => {
  const navigate = useNavigate();

  const [children, setChildren] = useState([]);
  const [presentStudents, setPresentStudents] = useState([]);

  useEffect(() => {
    const fetchChildren = async () => {
      try {
        const response = await fetchDataFromApi("/children?populate=*");
        const data = response.data || [];

        setChildren(data);

        console.log(" ALL CHILDREN FOR ATTENDANCE:", data);
        data.forEach((child) => {
          console.log(`📋 CHILD: ${child.attributes?.name} - ID: ${child.id}`);
        });
      } catch (error) {
        console.error(" Error fetching children:", error);
      }
    };

    fetchChildren();
  }, []);

  // Handle selecting/unselecting children
  const toggleAttendance = (childId) => {
    if (presentStudents.includes(childId)) {
      setPresentStudents(presentStudents.filter((id) => id !== childId));
    } else {
      setPresentStudents([...presentStudents, childId]);
    }
  };

  // Submit attendance
  const handleSubmit = () => {
    const presentNames = children
      .filter((child) => presentStudents.includes(child.id))
      .map((child) => child.attributes?.name);

    alert(`Attendance taken for: ${presentNames.join(", ")}`);

    navigate("/driver-homepage", {
      state: { count: presentStudents.length },
    });
  };

  return (
    <div
      className="attendance-page"
      style={{ padding: "2rem", background: "white", minHeight: "100vh" }}
    >
      <h2 style={{ fontSize:"20px", marginBottom: "1.5rem", color: "#333" }}>
        Take Attendance
      </h2>
      <ul className="student-list" style={{ listStyle: "none", padding: 0 }}>
        {children.map((child) => {
          const name = child.attributes?.name;
          const isPresent = presentStudents.includes(child.id);

          return (
            <li
              key={child.id}
              onClick={() => toggleAttendance(child.id)}
              style={{
                padding: "1rem",
                marginBottom: "0.75rem",
                border: "2px solid #38bdf8",
                borderRadius: "10px",
                cursor: "pointer",
                backgroundColor: isPresent ? "#38bdf8" : "#f9f9f9",
                color: isPresent ? "#fff" : "#222",
                fontWeight: "bold",
                transition: "0.3s",
              }}
            >
              {name}
            </li>
          );
        })}
      </ul>

      <p style={{ marginTop: "1.5rem", fontSize: "1.1rem", color: "#444" }}>
        Students Present: <strong>{presentStudents.length}</strong>
      </p>

      <button
        onClick={handleSubmit}
        style={{
          marginTop: "1rem",
          padding: "0.75rem 2rem",
          backgroundColor: "#38bdf8",
          color: "#fff",
          border: "none",
          borderRadius: "8px",
          fontWeight: "bold",
          cursor: "pointer",
        }}
      >
         Submit Attendance 
      </button>
    </div>
  );
};

export default Attendance;
