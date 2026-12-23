
import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

import api from "../api/axios";
import Swal from "sweetalert2";

export default function MainLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [sidebarHidden, setSidebarHidden] = useState(false);

    const navigate = useNavigate();

    const handleLogout = async () => {
        const result = await Swal.fire({
            title: "Logout?",
            text: "Are you sure you want to logout?",
            icon: "question",
            showCancelButton: true,
            confirmButtonText: "Yes, logout",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#005F4B",
        });

        if (!result.isConfirmed) return;

        try {
            await api.post("/logout");
        } catch (error) {
            console.error("Logout API error:", error);
        } finally {
            localStorage.removeItem("token");
            localStorage.removeItem("user");

            navigate("/login", { replace: true });
        }
    };

   return (
    <div className={`app-container
        ${sidebarCollapsed ? "sidebar-collapsed" : ""}
        ${sidebarHidden ? "sidebar-hidden" : ""}
    `}>
        {!sidebarHidden && (
            <Sidebar
                open={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
                collapsed={sidebarCollapsed}
                onToggle={() => setSidebarCollapsed(prev => !prev)}
            />
        )}

        <main className="main-content">
            <Header
                onMenuClick={() => {
                    if (window.innerWidth <= 991) {
                        setSidebarOpen(prev => !prev);
                    } else if (sidebarHidden) {
                        setSidebarHidden(false);
                        setSidebarCollapsed(false);
                    } else {
                        setSidebarCollapsed(prev => !prev);
                    }
                }}
                onLogout={handleLogout}
            />

            <div className="page-content">
                <Outlet />
            </div>
        </main>
    </div>
);
}
