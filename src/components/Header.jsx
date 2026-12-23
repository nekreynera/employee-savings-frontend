
import { useLocation } from "react-router-dom";

const pageTitles = {
    "/": "Dashboard",
    "/employees": "Employees",
    "/contributions": "Contributions",
    "/loans": "Loan Applications",
    "/released-loans": "Released Loans",
    "/repayments": "Loan Repayments",
    "/reports/collections": "Collection Reports",
    "/reports/loans": "Loan Reports",
    "/settings": "System Settings",
};

export default function Header({ onMenuClick, onLogout }) {
    const location = useLocation();

    const title = location.pathname.startsWith("/employees/")
        ? "Employee Profile"
        : pageTitles[location.pathname] || "Page";

    return (
        <header className="app-header">
            <div className="d-flex align-items-center gap-3">
                <button
                    type="button"
                    className="btn btn-light"
                    onClick={onMenuClick}
                    title="Toggle sidebar"
                >
                    <i className="fa-solid fa-bars"></i>
                </button>

                <div>
                    <h6 className="fw-bold mb-0">{title}</h6>
                    <small className="text-muted">
                        Employee Savings & Loan Management
                    </small>
                </div>
            </div>

            <div className="d-flex align-items-center gap-3">
                <button className="btn btn-light position-relative">
                    <i className="fa-regular fa-bell"></i>
                </button>

                <div className="d-flex align-items-center gap-2">
                    <div
                        className="rounded-circle d-flex align-items-center justify-content-center"
                        style={{
                            width: 36,
                            height: 36,
                            background: "#e6f1ed",
                            color: "#005F4B",
                        }}
                    >
                        <i className="fa-solid fa-user"></i>
                    </div>

                    <div className="d-none d-md-block">
                        <div className="small fw-semibold">Administrator</div>
                        <small className="text-muted">Admin</small>
                    </div>
                </div>

                <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    onClick={onLogout}
                    title="Logout"
                >
                    <i className="fa-solid fa-right-from-bracket me-1"></i>
                    <span className="d-none d-md-inline">Logout</span>
                </button>
            </div>
        </header>
    );
}
