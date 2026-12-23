
import { NavLink } from "react-router-dom";

const menus = [
    {
        label: "MAIN MENU",
        items: [
            { name: "Dashboard", path: "/", icon: "fa-solid fa-gauge-high" },
            { name: "Employees", path: "/employees", icon: "fa-solid fa-users" },
            { name: "Contributions", path: "/contributions", icon: "fa-solid fa-piggy-bank" },
        ],
    },
    {
        label: "LOAN MANAGEMENT",
        items: [
            { name: "Loan Applications", path: "/loans", icon: "fa-solid fa-file-invoice-dollar" },
            { name: "Released Loans", path: "/released-loans", icon: "fa-solid fa-hand-holding-dollar" },
            { name: "Repayments", path: "/repayments", icon: "fa-solid fa-receipt" },
        ],
    },
    {
        label: "REPORTS",
        items: [
            { name: "Collection Reports", path: "/reports/collections", icon: "fa-solid fa-chart-column" },
            { name: "Loan Reports", path: "/reports/loans", icon: "fa-solid fa-chart-line" },
        ],
    },
    {
        label: "CONFIGURATION",
        items: [
            { name: "System Settings", path: "/settings", icon: "fa-solid fa-gear" },
        ],
    },
];

export default function Sidebar({ open, onClose, collapsed, onToggle }) {
    return (
        <>
            <div
                className={`sidebar-overlay ${open ? "show" : ""}`}
                onClick={onClose}
            />

            <aside className={`app-sidebar ${open ? "show" : ""} ${collapsed ? "collapsed" : ""}`}>
                <div className="sidebar-brand">
                    <div className="brand-icon">
                        <i className="fa-solid fa-wallet"></i>
                    </div>

                    {!collapsed && (
                        <div>
                            <div className="fw-bold" style={{ color: "#005F4B" }}>
                                Savings & Loan
                            </div>
                            <small className="text-muted">Management System</small>
                        </div>
                    )}
                </div>

                <div className="sidebar-menu">
                    {menus.map((group) => (
                        <div key={group.label}>
                            {!collapsed && (
                                <div className="menu-label">{group.label}</div>
                            )}

                            {group.items.map((item) => (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    end={item.path === "/"}
                                    onClick={onClose}
                                    title={collapsed ? item.name : ""}
                                    className={({ isActive }) =>
                                        `sidebar-link ${isActive ? "active" : ""}`
                                    }
                                >
                                    <i className={item.icon}></i>
                                    {!collapsed && <span>{item.name}</span>}
                                </NavLink>
                            ))}
                        </div>
                    ))}
                </div>

                <div className="sidebar-footer">
                    <div className={`d-flex align-items-center gap-2 ${collapsed ? "justify-content-center" : ""}`}>
                        <div
                            className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                            style={{
                                width: 35,
                                height: 35,
                                background: "#e6f1ed",
                                color: "#005F4B",
                            }}
                        >
                            <i className="fa-solid fa-user"></i>
                        </div>

                        {!collapsed && (
                            <div>
                                <div className="fw-semibold small">Administrator</div>
                                <small className="text-muted">System Admin</small>
                            </div>
                        )}
                    </div>
                </div>

            </aside>
        </>
    );
}
