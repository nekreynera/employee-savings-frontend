
import "../assets/Dashboard.css";

import { useEffect, useState,useMemo } from "react";
import api from "../api/axios";
import StatCard from "../components/StatCard";


export default function Dashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/dashboard");
            console.log("Data : ", response.data);
            setData(response.data);
        } catch (err) {
            console.error("Dashboard fetch error:", err);

            setError(
                err.response?.status === 401
                    ? "Authentication required."
                    : "Unable to retrieve dashboard information."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const summary = data?.summary || {};
    const transactions = data?.recent_transactions || [];
    
    const upcomingCollections = data?.upcoming_collections || [];
    const recentLoanActivities = data?.recent_loan_activities || [];

    const currency = (amount) =>
        new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(Number(amount || 0));

    const numberFormat = (value) =>
        new Intl.NumberFormat("en-PH").format(Number(value || 0));

    const formatDate = (date) => {
        if (!date) return "-";

        // Avoid timezone shifting for date-only database values.
        const parsedDate = new Date(
            /^\d{4}-\d{2}-\d{2}$/.test(date)
                ? `${date}T00:00:00`
                : date
        );

        if (Number.isNaN(parsedDate.getTime())) return "-";

        return parsedDate.toLocaleDateString("en-PH", {
            month: "short",
            day: "2-digit",
            year: "numeric",
        });
    };

    const formatLabel = (value) =>
        String(value || "-")
            .replaceAll("_", " ")
            .replace(/\b\w/g, (char) => char.toUpperCase());

  

    // Loan portfolio distribution
    const loanStatuses = [
        {
            label: "Pending Applications",
            value: summary.pending_applications,
            color: "#E9A23B",
        },
        {
            label: "Approved Loans",
            value: summary.approved_loans,
            color: "#2878B5",
        },
        {
            label: "Released / Active",
            value: summary.active_loans,
            color: "#16865F",
        },
        {
            label: "Fully Paid",
            value: summary.fully_paid_loans,
            color: "#6C757D",
        },
    ];

    const totalLoanStatuses = loanStatuses.reduce(
        (total, item) => total + Number(item.value || 0),
        0
    );

    const getTransactionBadge = (direction) =>
        direction === "inflow"
            ? "text-bg-success"
            : "text-bg-danger";

    const getCollectionBadge = (status) => {
        const badges = {
            overdue: "text-bg-danger",
            upcoming: "text-bg-primary",
            due: "text-bg-warning",
            paid: "text-bg-success",
        };

        return badges[String(status || "").toLowerCase()] ||
            "text-bg-secondary";
    };

    return (
        <div className="dashboard-compact">
            {/* Header */}
           <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                        <h4 className="page-title mb-0">
                            Dashboard Overview
                        </h4>
                        <span className="badge bg-success-subtle text-success">
                            Live Summary
                        </span>
                    </div>

                    <p className="page-subtitle mb-0">
                        Monitor savings, loan activities, and fund performance.
                    </p>
                </div>

                <button
                    className="btn btn-primary-custom btn-sm dashboard-refresh"
                    onClick={fetchDashboard}
                    disabled={loading}
                >
                    <i className={`fa-solid ${loading ? "fa-spinner fa-spin" : "fa-rotate"} me-2`}></i>
                    Refresh Dashboard
                </button>
            </div>

            {/* Error */}
            {error && (
                <div className="alert alert-warning py-2 small">
                    <i className="fa-solid fa-circle-info me-2"></i>
                    {error}
                </div>
            )}

            {/* Financial Summary Cards */}
            <div className="row g-3 mb-4">
                <div className="col-12 col-sm-6 col-xl-4 col-xxl-2">
                    <StatCard
                        title="Active Employees"
                        value={loading ? "..." : numberFormat(summary.total_employees)}
                        icon="fa-solid fa-users"
                        color="#005F4B"
                        description="Registered active members"
                    />
                </div>

                <div className="col-12 col-sm-6 col-xl-4 col-xxl-2">
                    <StatCard
                        title="Total Contributions"
                        value={loading ? "..." : currency(summary.total_contributions)}
                        icon="fa-solid fa-piggy-bank"
                        color="#16865F"
                        description="Posted employee savings"
                    />
                </div>

                <div className="col-12 col-sm-6 col-xl-4 col-xxl-2">
                    <StatCard
                        title="Available Funds"
                        value={loading ? "..." : currency(summary.available_funds)}
                        icon="fa-solid fa-wallet"
                        color="#E99A27"
                        description="Available cash balance"
                    />
                </div>

                <div className="col-12 col-sm-6 col-xl-4 col-xxl-2">
                    <StatCard
                        title="Outstanding Loans"
                        value={loading ? "..." : currency(summary.outstanding_loans)}
                        icon="fa-solid fa-hand-holding-dollar"
                        color="#E76F51"
                        description="Unpaid loan principal"
                    />
                </div>

                <div className="col-12 col-sm-6 col-xl-4 col-xxl-2">
                    <StatCard
                        title="Outstanding Interest"
                        value={loading ? "..." : currency(summary.outstanding_interest)}
                        icon="fa-solid fa-percent"
                        color="#7B61A8"
                        description="Accrued unpaid interest"
                    />
                </div>

                <div className="col-12 col-sm-6 col-xl-4 col-xxl-2">
                    <StatCard
                        title="Active Loans"
                        value={loading ? "..." : numberFormat(summary.active_loans)}
                        icon="fa-solid fa-file-invoice-dollar"
                        color="#2878B5"
                        description="Released loans with balance"
                    />
                </div>
            </div>

            
            <div className="row g-3 mb-4">

                 {/* Loan Summary */}
                <div className="col-lg-6">
                    <div className="content-card h-100 p-4">

                        {/* Header */}
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <div>
                                <h6 className="section-title mb-1">Loan Summary</h6>
                                <small className="text-muted">
                                    Overview of loan applications and collections
                                </small>
                            </div>

                            <div
                                className="d-flex align-items-center justify-content-center rounded-circle"
                                style={{
                                    width: 42,
                                    height: 42,
                                    background: "#E8F5EE",
                                    color: "#005F4B",
                                }}
                            >
                                <i className="fa-solid fa-hand-holding-dollar"></i>
                            </div>
                        </div>

                        {/* Summary Items */}
                        <div className="row g-3">
                            {[
                                {
                                    label: "Pending Applications",
                                    value: summary.pending_applications,
                                    icon: "fa-clock",
                                    color: "#E9A23B",
                                    bg: "#FFF5E5",
                                },
                                {
                                    label: "Approved Loans",
                                    value: summary.approved_loans,
                                    icon: "fa-circle-check",
                                    color: "#2878B5",
                                    bg: "#EAF3FA",
                                },
                                {
                                    label: "Principal Collected",
                                    value: summary.principal_collected,
                                    icon: "fa-money-bill-transfer",
                                    color: "#16865F",
                                    bg: "#E8F5EE",
                                    isCurrency: true,
                                },
                                {
                                    label: "Interest Collected",
                                    value: summary.interest_collected,
                                    icon: "fa-percent",
                                    color: "#7B61A8",
                                    bg: "#F1ECF8",
                                    isCurrency: true,
                                },
                                {
                                    label: "Overdue Loans",
                                    value: summary.overdue_loans,
                                    icon: "fa-triangle-exclamation",
                                    color: "#DC3545",
                                    bg: "#FCEBEC",
                                },
                                {
                                    label: "Fully Paid Loans",
                                    value: summary.fully_paid_loans,
                                    icon: "fa-circle-check",
                                    color: "#6C757D",
                                    bg: "#F0F1F2",
                                },
                            ].map((item) => (
                                <div className="col-6" key={item.label}>
                                    <div
                                        className="d-flex align-items-center gap-3 rounded-3 p-3 h-100"
                                        style={{
                                            background: "#F8FAF9",
                                            border: "1px solid #EEF1EF",
                                        }}
                                    >
                                        <div
                                            className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                                            style={{
                                                width: 40,
                                                height: 40,
                                                background: item.bg,
                                                color: item.color,
                                            }}
                                        >
                                            <i className={`fa-solid ${item.icon}`}></i>
                                        </div>

                                        <div className="min-width-0">
                                            <div
                                                className="text-muted small text-truncate mb-1"
                                                title={item.label}
                                            >
                                                {item.label}
                                            </div>

                                            <div className="fw-bold text-dark">
                                                {loading
                                                    ? "..."
                                                    : item.isCurrency
                                                        ? currency(item.value)
                                                        : numberFormat(item.value ?? 0)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>                       
                <div className="col-lg-6">
                    <div className="content-card h-100 p-4">

                        {/* Header */}
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <div>
                                <h6 className="section-title mb-1">Fund Summary</h6>
                                <small className="text-muted">
                                    Overview of fund movements and cash position
                                </small>
                            </div>

                            <div
                                className="d-flex align-items-center justify-content-center rounded-circle"
                                style={{
                                    width: 42,
                                    height: 42,
                                    background: "#E8F5EE",
                                    color: "#005F4B",
                                }}
                            >
                                <i className="fa-solid fa-wallet"></i>
                            </div>
                        </div>

                        {/* Inflow and Outflow */}
                        <div className="row g-3 mb-4">

                            {/* Total Inflow */}
                            <div className="col-6">
                                <div
                                    className="rounded-3 p-3 h-100"
                                    style={{
                                        background: "#F0F8F3",
                                        border: "1px solid #DCEBE1",
                                    }}
                                >
                                    <div className="d-flex align-items-center gap-2 mb-3">
                                        <div
                                            className="d-flex align-items-center justify-content-center rounded-2"
                                            style={{
                                                width: 34,
                                                height: 34,
                                                background: "#DDF1E5",
                                                color: "#16865F",
                                            }}
                                        >
                                            <i className="fa-solid fa-arrow-down"></i>
                                        </div>

                                        <span className="text-muted small fw-semibold">
                                            Total Inflow
                                        </span>
                                    </div>

                                    <h5 className="fw-bold text-success mb-1">
                                        {loading ? "..." : currency(summary.total_inflow)}
                                    </h5>

                                    <small className="text-muted">
                                        Money received
                                    </small>
                                </div>
                            </div>

                            {/* Total Outflow */}
                            <div className="col-6">
                                <div
                                    className="rounded-3 p-3 h-100"
                                    style={{
                                        background: "#FFF5F5",
                                        border: "1px solid #F3DEDF",
                                    }}
                                >
                                    <div className="d-flex align-items-center gap-2 mb-3">
                                        <div
                                            className="d-flex align-items-center justify-content-center rounded-2"
                                            style={{
                                                width: 34,
                                                height: 34,
                                                background: "#FCE4E5",
                                                color: "#DC3545",
                                            }}
                                        >
                                            <i className="fa-solid fa-arrow-up"></i>
                                        </div>

                                        <span className="text-muted small fw-semibold">
                                            Total Outflow
                                        </span>
                                    </div>

                                    <h5 className="fw-bold text-danger mb-1">
                                        {loading ? "..." : currency(summary.total_outflow)}
                                    </h5>

                                    <small className="text-muted">
                                        Money released
                                    </small>
                                </div>
                            </div>
                        </div>

                        {/* Available Cash Balance */}
                        <div
                            className="d-flex justify-content-between align-items-center rounded-3 p-3"
                            style={{
                                background: "#F0F7F4",
                                border: "1px solid #DCEBE4",
                            }}
                        >
                            <div>
                                <div className="text-muted small mb-1">
                                    <i className="fa-solid fa-wallet me-2"></i>
                                    Available Cash Balance
                                </div>

                                <h5 className="fw-bold mb-0" style={{ color: "#005F4B", fontSize: 24 }}>
                                    {loading ? "..." : currency(summary.available_funds)}
                                </h5>
                            </div>

                            <i
                                className="fa-solid fa-money-bill-wave"
                                style={{
                                    color: "#005F4B",
                                    fontSize: 22,
                                    opacity: 0.75,
                                }}
                            ></i>
                        </div>


                        {/* Footer Note */}
                        <small className="text-muted d-block mt-3">
                            <i className="fa-solid fa-circle-info me-1"></i>
                            Based on recorded fund transactions.
                        </small>

                    </div>
                </div>
            </div>

           

            {/* Recent Transactions and Upcoming Collections */}
            <div className="row g-3 mb-4">            
                
                <div className="col-lg-4">
                    <div className="content-card h-100 p-3">

                        {/* Header */}
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <div>
                                <h6 className="section-title mb-1">
                                    Recent Fund Transactions
                                </h6>
                                <small className="text-muted">
                                    Latest 10 financial transactions
                                </small>
                            </div>

                            <div
                                className="d-flex align-items-center justify-content-center rounded-circle"
                                style={{
                                    width: 38,
                                    height: 38,
                                    background: "#E8F5EE",
                                    color: "#005F4B",
                                }}
                            >
                                <i className="fa-solid fa-wallet"></i>
                            </div>
                        </div>

                        {/* Transactions */}
                        {loading ? (
                            <div className="text-center text-muted py-4 small">
                                <div className="spinner-border spinner-border-sm me-2" />
                                Loading transactions...
                            </div>
                        ) : transactions.length > 0 ? (
                            <div className="fund-transaction-list">
                                {transactions.map((item, index) => {
                                    const isInflow = item.direction === "inflow";

                                    return (
                                        <div
                                            key={item.id}
                                            className={`d-flex align-items-center gap-2 py-3 ${
                                                index !== transactions.length - 1
                                                    ? "border-bottom"
                                                    : ""
                                            }`}
                                        >
                                            {/* Transaction Icon */}
                                            <div
                                                className="d-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                                                style={{
                                                    width: 36,
                                                    height: 36,
                                                    background: isInflow ? "#E8F5EE" : "#FCEBEC",
                                                    color: isInflow ? "#16865F" : "#DC3545",
                                                }}
                                            >
                                                <i
                                                    className={`fa-solid ${
                                                        isInflow
                                                            ? "fa-arrow-down"
                                                            : "fa-arrow-up"
                                                    }`}
                                                    style={{ fontSize: 13 }}
                                                />
                                            </div>

                                            {/* Transaction Details */}
                                            <div className="flex-grow-1 min-width-0">
                                                <div className="fw-semibold small text-dark text-truncate">
                                                    {formatLabel(item.transaction_type)}
                                                </div>

                                                <div className="text-muted small text-truncate">
                                                    {item.description || "No description"}
                                                </div>

                                                <small className="text-muted">
                                                    <i className="fa-regular fa-calendar me-1" />
                                                    {formatDate(item.transaction_date)}
                                                </small>
                                            </div>

                                            {/* Amount */}
                                            <div className="text-end flex-shrink-0">
                                                <div
                                                    className={`fw-bold small ${
                                                        isInflow
                                                            ? "text-success"
                                                            : "text-danger"
                                                    }`}
                                                >
                                                    {isInflow ? "+" : "-"}
                                                    {currency(item.amount)}
                                                </div>

                                                <span
                                                    className={`badge rounded-pill ${
                                                        isInflow
                                                            ? "bg-success-subtle text-success"
                                                            : "bg-danger-subtle text-danger"
                                                    }`}
                                                    style={{ fontSize: "10px" }}
                                                >
                                                    {isInflow ? "IN" : "OUT"}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center text-muted py-5">
                                <i className="fa-solid fa-receipt fa-2x mb-2 d-block opacity-50" />
                                <div className="small">No transactions recorded yet.</div>
                            </div>
                        )}

                    </div>
                </div>


                
                {/* Recent Loan Activities */}
                <div className="col-lg-4">
                    <div className="content-card h-100 p-3">

                        {/* Header */}
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <div>
                                <h6 className="section-title mb-1">
                                    Recent Loan Activities
                                </h6>
                                <small className="text-muted">
                                    Latest applications, approvals, releases, and repayments
                                </small>
                            </div>

                            <div
                                className="d-flex align-items-center justify-content-center rounded-circle"
                                style={{
                                    width: 38,
                                    height: 38,
                                    background: "#EAF3FA",
                                    color: "#2878B5",
                                }}
                            >
                                <i className="fa-solid fa-clock-rotate-left"></i>
                            </div>
                        </div>

                        {/* Activities */}
                        {loading ? (
                            <div className="text-center text-muted py-4 small">
                                <div className="spinner-border spinner-border-sm me-2" />
                                Loading loan activities...
                            </div>
                        ) : recentLoanActivities.length > 0 ? (
                            <div className="loan-activity-list">
                                {recentLoanActivities.map((item, index) => {
                                    const activity = String(
                                        item.activity_type || item.action || ""
                                    ).toLowerCase();

                                    const config = activity.includes("repayment")
                                        ? {
                                            icon: "fa-money-bill-transfer",
                                            color: "#16865F",
                                            bg: "#E8F5EE",
                                            label: "REPAYMENT",
                                        }
                                        : activity.includes("approved")
                                            ? {
                                                icon: "fa-circle-check",
                                                color: "#2878B5",
                                                bg: "#EAF3FA",
                                                label: "APPROVED",
                                            }
                                            : activity.includes("rejected")
                                                ? {
                                                    icon: "fa-circle-xmark",
                                                    color: "#DC3545",
                                                    bg: "#FCEBEC",
                                                    label: "REJECTED",
                                                }
                                                : activity.includes("released")
                                                    ? {
                                                        icon: "fa-hand-holding-dollar",
                                                        color: "#005F4B",
                                                        bg: "#E8F5EE",
                                                        label: "RELEASED",
                                                    }
                                                    : {
                                                        icon: "fa-file-circle-plus",
                                                        color: "#E99A27",
                                                        bg: "#FFF5E5",
                                                        label: "APPLICATION",
                                                    };

                                    return (
                                        <div
                                            key={`${item.activity_type || item.action}-${item.id}`}
                                            className={`d-flex align-items-center gap-2 py-3 ${
                                                index !== recentLoanActivities.length - 1
                                                    ? "border-bottom"
                                                    : ""
                                            }`}
                                        >
                                            {/* Activity Icon */}
                                            <div
                                                className="d-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                                                style={{
                                                    width: 36,
                                                    height: 36,
                                                    background: config.bg,
                                                    color: config.color,
                                                }}
                                            >
                                                <i
                                                    className={`fa-solid ${config.icon}`}
                                                    style={{ fontSize: 13 }}
                                                />
                                            </div>

                                            {/* Activity Details */}
                                            <div className="flex-grow-1 min-width-0">
                                                <div className="fw-semibold small text-dark text-truncate">
                                                    {formatLabel(
                                                        item.activity_type || item.action
                                                    )}
                                                </div>

                                                <div className="text-muted small text-truncate">
                                                    {item.applicant_name ||
                                                        item.employee_name ||
                                                        "Unknown Borrower"}
                                                </div>

                                                <small className="text-muted">
                                                    <i className="fa-regular fa-calendar me-1" />
                                                    {formatDate(
                                                        item.created_at || item.activity_date
                                                    )}
                                                </small>
                                            </div>

                                            {/* Activity Type */}
                                            <div className="flex-shrink-0">
                                                <span
                                                    className="badge rounded-pill"
                                                    style={{
                                                        background: config.bg,
                                                        color: config.color,
                                                        fontSize: "10px",
                                                        fontWeight: 600,
                                                    }}
                                                >
                                                    {config.label}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center text-muted py-5">
                                <i className="fa-solid fa-clock-rotate-left fa-2x mb-2 d-block opacity-50" />
                                <div className="small">
                                    No recent loan activities.
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                
                {/* Upcoming Collections */}
                <div className="col-lg-4">
                    <div className="content-card h-100 p-3">

                        {/* Header */}
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <div>
                                <h6 className="section-title mb-1">
                                    Upcoming Collections
                                </h6>
                                <small className="text-muted">
                                    Payments due within the next 30 days
                                </small>
                            </div>

                            <div
                                className="d-flex align-items-center justify-content-center rounded-circle"
                                style={{
                                    width: 38,
                                    height: 38,
                                    background: "#FFF5E5",
                                    color: "#E99A27",
                                }}
                            >
                                <i className="fa-solid fa-calendar-check"></i>
                            </div>
                        </div>

                        {/* Collections */}
                        {loading ? (
                            <div className="text-center text-muted py-4 small">
                                <div className="spinner-border spinner-border-sm me-2" />
                                Loading collections...
                            </div>
                        ) : upcomingCollections.length > 0 ? (
                            <div className="upcoming-collection-list">
                                {upcomingCollections.map((item, index) => {
                                    const status = String(item.status || "").toLowerCase();
                                    const isOverdue = status === "overdue";
                                    const isDue = status === "due";

                                    const statusConfig = isOverdue
                                        ? {
                                            color: "#DC3545",
                                            bg: "#FCEBEC",
                                            label: "OVERDUE",
                                        }
                                        : isDue
                                            ? {
                                                color: "#D18A16",
                                                bg: "#FFF5E5",
                                                label: "DUE TODAY",
                                            }
                                            : {
                                                color: "#2878B5",
                                                bg: "#EAF3FA",
                                                label: "UPCOMING",
                                            };

                                    return (
                                        <div
                                            key={item.id}
                                            className={`d-flex align-items-center gap-2 py-3 ${
                                                index !== upcomingCollections.length - 1
                                                    ? "border-bottom"
                                                    : ""
                                            }`}
                                        >
                                            {/* Calendar Icon */}
                                            <div
                                                className="d-flex align-items-center justify-content-center rounded-circle flex-shrink-0"
                                                style={{
                                                    width: 36,
                                                    height: 36,
                                                    background: statusConfig.bg,
                                                    color: statusConfig.color,
                                                }}
                                            >
                                                <i
                                                    className="fa-solid fa-calendar-day"
                                                    style={{ fontSize: 13 }}
                                                />
                                            </div>

                                            {/* Collection Details */}
                                            <div className="flex-grow-1 min-width-0">
                                                <div className="fw-semibold small text-dark text-truncate">
                                                    {item.applicant_name ||
                                                        item.employee_name ||
                                                        "Unknown Borrower"}
                                                </div>

                                                <div className="text-muted text-truncate"
                                                    style={{ fontSize: "11px" }}>
                                                    {item.collection_type || "Loan Collection"}
                                                </div>

                                                <small className="text-muted">
                                                    <i className="fa-regular fa-calendar me-1" />
                                                    {formatDate(item.due_date || item.next_payment_date)}
                                                </small>
                                            </div>

                                            {/* Amount and Status */}
                                            <div className="text-end flex-shrink-0">
                                                <div className="fw-bold small text-dark mb-1">
                                                    {currency(item.amount ?? item.expected_amount)}
                                                </div>

                                                <span
                                                    className="badge rounded-pill"
                                                    style={{
                                                        background: statusConfig.bg,
                                                        color: statusConfig.color,
                                                        fontSize: "9px",
                                                        fontWeight: 600,
                                                    }}
                                                >
                                                    {statusConfig.label}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center text-muted py-5">
                                <i className="fa-solid fa-calendar-check fa-2x mb-2 d-block opacity-50" />
                                <div className="small">
                                    No upcoming collections available.
                                </div>
                            </div>
                        )}

                        {/* Footer */}
                        {upcomingCollections.length > 0 && !loading && (
                            <div className="border-top pt-2 mt-2 d-flex justify-content-between align-items-center">
                                <small className="text-muted">
                                    Showing {upcomingCollections.length} collections
                                </small>
                                <small className="fw-semibold" style={{ color: "#005F4B" }}>
                                    <i className="fa-solid fa-list-check me-1" />
                                    Collection Schedule
                                </small>
                            </div>
                        )}
                    </div>
                </div>

            </div>

           
        </div>
    );
}
