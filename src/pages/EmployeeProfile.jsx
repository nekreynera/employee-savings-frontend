
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import LoanApplicationModal from "../components/LoanApplicationModal";
import api from "../api/axios";
import Swal from "sweetalert2";
import FlexibleLoanPaymentModal from "../components/FlexibleLoanPaymentModal";

export default function EmployeeProfile({ onPayLoan }) {
    const { id } = useParams();
    const navigate = useNavigate();


    

    const [employee, setEmployee] = useState(null);
    const [activeTab, setActiveTab] = useState("overview");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showLoanModal, setShowLoanModal] = useState(false);
    const [loanSubmitting, setLoanSubmitting] = useState(false);

    const [showPaymentPopover, setShowPaymentPopover] = useState({});

    const [success, setSuccess] = useState("");

    const loanRequests = employee?.loan_requests || [];

    const [selectedFlexibleLoan, setSelectedFlexibleLoan] = useState(null);
    const [selectedFlexibleLoanInterest, setSelectedFlexibleLoanInterest] = useState(0);
    const [processingFlexiblePayment, setProcessingFlexiblePayment] = useState(false);
    

    const showErrorToast = (message) => {
        Swal.fire({
            toast: true,
            position: "top-end",
            icon: "error",
            title: message,
            showConfirmButton: false,
            timer: 4000,
            timerProgressBar: true,
        });
    };

    const fetchEmployee = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(`/employees/${id}`);
            setEmployee(response.data.data);
        } catch (err) {
            setError(
                err.response?.status === 401
                    ? "Authentication required to view employee records."
                    : err.response?.status === 404
                    ? "Employee record not found."
                    : "Unable to retrieve employee information."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEmployee();
    }, [id]);


    useEffect(() => {
        if (!success) return;

        const timer = setTimeout(() => {
            setSuccess("");
        }, 9000);

        return () => clearTimeout(timer);
    }, [success]);

    const handleCancelLoan = async (loan) => {
        const result = await Swal.fire({
            title: "Cancel Loan Application?",
            text: "Are you sure you want to cancel this loan application?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Cancel Application",
            cancelButtonText: "Keep Application",
            confirmButtonColor: "#dc3545",
            cancelButtonColor: "#6c757d",
            reverseButtons: true,
        });

        if (!result.isConfirmed) return;

        try {
            const response = await api.patch(`/loans/${loan.id}/cancel`);

            await fetchEmployee();

            Swal.fire({
                title: "Cancelled",
                text: response.data.message || "Loan application cancelled successfully.",
                icon: "success",
                confirmButtonColor: "#005F4B",
            });
        } catch (err) {
            console.error("Cancel loan error:", err);

            Swal.fire({
                title: "Unable to Cancel",
                text: err.response?.data?.message || "Unable to cancel loan application.",
                icon: "error",
                confirmButtonColor: "#005F4B",
            });
        }
    };

    const currency = (amount) =>
        new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
            minimumFractionDigits: 2,
        }).format(Number(amount || 0));

    const formatDate = (date) => {
        if (!date) return "-";

        const parsedDate = new Date(date);

        if (isNaN(parsedDate.getTime())) return "-";

        return parsedDate.toLocaleString("en-PH", {
            month: "short",
            day: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        });
    };
    const formatDate2 = (date) => {
        if (!date) return "-";

        const dateOnly = String(date).split("T")[0].split(" ")[0];
        const [year, month, day] = dateOnly.split("-").map(Number);

        if (!year || !month || !day) return "-";

        return new Date(year, month - 1, day).toLocaleDateString("en-PH", {
            month: "short",
            day: "2-digit",
            year: "numeric",
        });
    };

    const approvedLoans = loanRequests.filter(
        loan => ["approved", "completed"].includes(loan.status)
    );

    const totalLoanAmount = approvedLoans.reduce(
        (total, loan) => total + Number(loan.loan_amount || 0),
        0
    );

    const getLoanOutstanding = (loan) => {
        // Flexible loan
        if (loan.loan_term === null) {
            return (
                Number(loan.outstanding_principal || 0) +
                Number(loan.accrued_interest || 0)
            );
        }

        // Fixed-term loan
        return (loan.installments || []).reduce(
            (total, installment) =>
                total + Math.max(
                    0,
                    Number(installment.amount_due || 0) -
                    Number(installment.amount_paid || 0)
                ),
            0
        );
    };

    const getLoanRepayments = (loan) => {
        if (loan.loan_term === null) {
            return loan.repayments || [];
        }

        return (loan.installments || []).flatMap(
            installment => installment.repayments || []
        );
    };

    const getLoanTotalPaid = (loan) => {
        return getLoanRepayments(loan).reduce(
            (total, payment) => total + Number(payment.amount || 0),
            0
        );
    };

    const getLoanTotalInterestPaid = (loan) => {
        if (loan.loan_term === null) {
            return getLoanRepayments(loan).reduce(
                (total, payment) =>
                    total + Number(payment.interest_paid || 0),
                0
            );
        }

        // For fixed-term loans, use actual interest allocation
        // when the repayment records contain interest_paid.
        const repayments = getLoanRepayments(loan);

        if (repayments.some(payment => payment.interest_paid != null)) {
            return repayments.reduce(
                (total, payment) =>
                    total + Number(payment.interest_paid || 0),
                0
            );
        }

        // Fallback for fully paid fixed-term loans.
        return loan.status === "completed"
            ? Math.max(
                0,
                Number(loan.total_payable || 0) -
                Number(loan.loan_amount || 0)
            )
            : 0;
    };

    const outstandingLoan = approvedLoans.reduce(
        (total, loan) => total + getLoanOutstanding(loan),
        0
    );
        
    const hasUnpaidLoan = approvedLoans.some(
        loan => getLoanOutstanding(loan) > 0.01
    );
        
    const visibleLoans = loanRequests.filter(
        loan => loan.status !== "cancelled"
    );


    const hasPendingLoan = employee?.loan_requests?.some(
        (loan) => loan.status === "pending"
    ) ?? false;

    const handleRequestLoan = () => {
        if (hasPendingLoan) {
            showErrorToast(
                "You already have a pending loan application."
            );
            return;
        }

        if (hasUnpaidLoan) {
            showErrorToast(
                "Cannot request a new loan. Please settle your existing loan or contact the Loan Manager."
            );
            return;
        }

        setShowLoanModal(true);
    };

    const employeeInfo = [
        { label: "Employee Number", value: employee?.employee_no },
        { label: "First Name", value: employee?.first_name },
        { label: "Middle Name", value: employee?.middle_name },
        { label: "Last Name", value: employee?.last_name },
        { label: "Suffix", value: employee?.suffix },
        { label: "Email Address", value: employee?.email },
        { label: "Contact Number", value: employee?.contact_no },
        { label: "Department", value: employee?.department },
        { label: "Position", value: employee?.position },
        { label: "Date Hired", value: employee?.date_hired
            ? formatDate(employee.date_hired)
            : null
        },
    ];

    const handleLoanSubmit = async (loanData) => {
        try {
            setLoanSubmitting(true);

            const response = await api.post("/loans", {
                employee_id: employee.id,
                loan_amount: loanData.loan_amount,
                loan_term: loanData.loan_term,
                loan_purpose: loanData.loan_purpose,
                payment_schedule_type: loanData.payment_schedule_type,
                preferred_payment_day: loanData.preferred_payment_day,
            });

            setShowLoanModal(false);

            setSuccess(response.data.message);

            await fetchEmployee();
            setActiveTab("loans");

        } catch (err) {
            console.error("========== LOAN APPLICATION ERROR ==========");

            if (err.response) {
                // Server responded with an error (422, 500, etc.)
                console.error("HTTP Status:", err.response.status);
                console.error("Status Text:", err.response.statusText);
                console.error("API URL:", err.config?.url);
                console.error("Request Method:", err.config?.method);
                console.error("Response Data:", err.response.data);

                // Laravel validation errors
                if (err.response.data?.errors) {
                    console.error("Validation Errors:");

                    Object.entries(err.response.data.errors).forEach(
                        ([field, messages]) => {
                            console.error(`${field}:`, messages);
                        }
                    );
                }

                const validationErrors = err.response.data?.errors
                    ? Object.values(err.response.data.errors).flat().join("\n")
                    : "";

                const message = [
                    err.response.data?.message || "Unable to submit loan application.",
                    validationErrors,
                ].filter(Boolean).join("\n");

                setError(message);

            } else if (err.request) {
                // Request was sent but no response received
                console.error("No response received from server.");
                console.error("Request:", err.request);
                console.error("Request URL:", err.config?.url);

                setError("No response from server. Please check your API connection.");

            } else {
                // Error occurred while preparing the request
                console.error("Error Message:", err.message);
                setError(err.message || "An unexpected error occurred.");
            }

            console.error("Full Error Object:", err);
            console.error("============================================");
        }
        
        finally {
            setLoanSubmitting(false);
        }
    };


    const handleFlexiblePaymentSubmit = async (paymentData, loan) => {
        try {
            setProcessingFlexiblePayment(true);

            const response = await api.post(
                `/loans/${loan.id}/repayments`,
                paymentData
            );

            // Refresh employee profile and loan balances
            await fetchEmployee();

            // Close modal after successful payment
            setSelectedFlexibleLoan(null);

            // Success notification
            window.alert(
                response.data?.message ||
                "Flexible loan repayment recorded successfully."
            );

        } catch (error) {
            console.error("Flexible repayment error:", error);

            const message =
                error.response?.data?.message ||
                "Unable to record flexible loan repayment.";

            window.alert(message);

        } finally {
            setProcessingFlexiblePayment(false);
        }
    };


    if (loading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-success"></div>
                <p className="text-muted mt-3">Loading employee profile...</p>
            </div>
        );
    }

    if (error || !employee) {
        return (
            <div className="content-card text-center py-5">
                <i className="fa-solid fa-circle-exclamation fa-2x text-warning mb-3"></i>
                <h6>{error || "Employee not found."}</h6>
                <button
                    className="btn btn-primary-custom btn-sm mt-3"
                    onClick={() => navigate("/employees")}
                >
                    Back to Employees
                </button>
            </div>
        );
    }

   

    return (
        <>
            {/* Page Header */}
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">

                {success && (
                    <div
                        className="toast show align-items-center text-bg-success border-0 position-fixed top-0 end-0 m-4"
                        role="alert"
                        style={{ zIndex: 9999, minWidth: "300px" }}
                    >
                        <div className="d-flex">
                            <div className="toast-body">
                                <i className="fa-solid fa-circle-check me-2"></i>
                                {success}
                            </div>

                            <button
                                type="button"
                                className="btn-close btn-close-white me-2 m-auto"
                                onClick={() => setSuccess("")}
                            ></button>
                        </div>
                    </div>
                )}


                <div>
                    <div className="d-flex align-items-center gap-2 mb-2">
                        <button
                            className="btn btn-light btn-sm"
                            onClick={() => navigate("/employees")}
                        >
                            <i className="fa-solid fa-arrow-left"></i>
                        </button>

                        <span className="text-muted small">
                            Employees / Employee Profile
                        </span>
                    </div>

                    <h4 className="page-title mb-1">Employee Profile</h4>
                    <p className="page-subtitle mb-0">
                        View employee information, savings and loan records.
                    </p>
                </div>

                <div className="d-flex gap-2">
                    <button
                        className="btn btn-outline-secondary btn-sm"
                        onClick={fetchEmployee}
                    >
                        <i className="fa-solid fa-rotate me-2"></i>
                        Refresh
                    </button>

                    <button
                        className="btn btn-primary-custom btn-sm"
                        onClick={() => navigate(`/employees/${id}/edit`)}
                    >
                        <i className="fa-solid fa-pen me-2"></i>
                        Edit Profile
                    </button>
                </div>
            </div>

            {/* Employee Information Header */}
            <div className="content-card mb-3">
                <div className="d-flex align-items-center flex-wrap gap-3">
                    <div
                        className="rounded-circle d-flex align-items-center justify-content-center"
                        style={{
                            width: 65,
                            height: 65,
                            background: "#e6f1ed",
                            color: "#005F4B",
                            fontSize: 25,
                        }}
                    >
                        <i className="fa-solid fa-user"></i>
                    </div>

                    <div className="flex-grow-1">
                        <h5 className="fw-bold mb-1">
                            {employee.full_name}
                        </h5>

                        <div className="text-muted small">
                            {employee.employee_no}
                            <span className="mx-2">|</span>
                            {employee.department || "No department"}
                        </div>

                        <div className="mt-2">
                            <span className={`badge ${
                                employee.status === "active"
                                    ? "text-bg-success"
                                    : "text-bg-secondary"
                            }`}>
                                {employee.status?.toUpperCase()}
                            </span>
                        </div>
                    </div>

                    <div className="text-md-end">
                        <div className="text-muted small">
                            Contribution per salary
                        </div>
                        <h5 className="fw-bold mb-0" style={{ color: "#005F4B" }}>
                            {currency(employee.contribution_amount)}
                        </h5>
                        <small className="text-muted">
                            Twice a month (based on salary schedule)
                        </small>
                    </div>
                </div>
            </div>

            {/* Financial Summary */}
            <div className="row g-3 mb-3">
                <div className="col-md-4">
                    <div className="stat-card">
                        <div className="d-flex justify-content-between">
                            <span className="stat-label">
                                Total Contributions
                            </span>
                            <div className="stat-icon" style={{
                                background: "#e6f1ed",
                                color: "#005F4B",
                            }}>
                                <i className="fa-solid fa-piggy-bank"></i>
                            </div>
                        </div>

                        <div className="stat-value">
                            {currency(employee.total_contributions)}
                        </div>

                        <small className="text-muted">
                            Accumulated employee savings
                        </small>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="stat-card">
                        <div className="d-flex justify-content-between">
                            <span className="stat-label">
                                Total Loan Amount
                            </span>

                            <div className="stat-icon" style={{
                                background: "#fff0e8",
                                color: "#FF6F1F",
                            }}>
                                <i className="fa-solid fa-hand-holding-dollar"></i>
                            </div>
                        </div>

                        <div className="stat-value">
                            ₱{totalLoanAmount.toLocaleString("en-PH", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2
                            })}
                        </div>

                        <small className="text-muted">
                            Outstanding Balance:{" "}
                            <strong className="text-danger">
                                ₱{outstandingLoan.toLocaleString("en-PH", {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2
                                })}
                            </strong>
                        </small>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="stat-card">
                        <div className="d-flex justify-content-between">
                            <span className="stat-label">
                                Contribution Transactions
                            </span>
                            <div className="stat-icon" style={{
                                background: "#eaf1fb",
                                color: "#3577C8",
                            }}>
                                <i className="fa-solid fa-receipt"></i>
                            </div>
                        </div>

                        <div className="stat-value">
                            {employee.total_contribution_transactions || 0}
                        </div>

                        <small className="text-muted">
                            Number of posted contributions
                        </small>
                    </div>
                </div>
            </div>

            {/* Profile Tabs */}
            <div className="content-card">
                <ul className="nav nav-tabs mb-4">
                    <li className="nav-item">
                        <button
                            className={`nav-link ${activeTab === "overview" ? "active fw-semibold" : "text-muted"}`}
                            onClick={() => setActiveTab("overview")}
                            style={activeTab === "overview" ? {
                                color: "#005F4B",
                                borderBottom: "2px solid #005F4B",
                            } : {}}
                        >
                            <i className="fa-solid fa-user me-2"></i>
                            Overview
                        </button>
                    </li>

                    <li className="nav-item">
                        <button
                            className={`nav-link ${activeTab === "contributions" ? "active fw-semibold" : "text-muted"}`}
                            onClick={() => setActiveTab("contributions")}
                            style={activeTab === "contributions" ? {
                                color: "#005F4B",
                                borderBottom: "2px solid #005F4B",
                            } : {}}
                        >
                            <i className="fa-solid fa-piggy-bank me-2"></i>
                            Contributions
                        </button>
                    </li>

                    <li className="nav-item">
                        <button
                            className={`nav-link ${activeTab === "loans" ? "active fw-semibold" : "text-muted"}`}
                            onClick={() => setActiveTab("loans")}
                            style={activeTab === "loans" ? {
                                color: "#005F4B",
                                borderBottom: "2px solid #005F4B",
                            } : {}}
                        >
                            <i className="fa-solid fa-hand-holding-dollar me-2"></i>
                            Loans
                        </button>
                    </li>
                </ul>

                {/* Overview Tab */}
                {activeTab === "overview" && (
                    <div>
                        <h6 className="section-title mb-3">
                            Employee Information
                        </h6>

                        <div className="row g-4">
                            {employeeInfo.map((item) => (
                                <div className="col-md-6 col-lg-4" key={item.label}>
                                    <div className="text-muted small mb-1">
                                        {item.label}
                                    </div>
                                    <div className="fw-semibold">
                                        {item.value || "-"}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <hr className="my-4"/>

                        <h6 className="section-title mb-3">
                            Savings Summary
                        </h6>

                        <div className="row g-3">
                            <div className="col-md-4">
                                <div className="p-3 rounded-3" style={{
                                    background: "#f5f8f6",
                                }}>
                                    <small className="text-muted">
                                        Per Salary
                                    </small>
                                    <h5 className="fw-bold mt-1 mb-0">
                                        {currency(employee.contribution_amount)}
                                    </h5>
                                </div>
                            </div>

                            <div className="col-md-4">
                                <div className="p-3 rounded-3" style={{
                                    background: "#f5f8f6",
                                }}>
                                    <small className="text-muted">
                                        Monthly Expected
                                    </small>
                                    <h5 className="fw-bold mt-1 mb-0">
                                        {currency(Number(employee.contribution_amount) * 2)}
                                    </h5>
                                </div>
                            </div>

                            <div className="col-md-4">
                                <div className="p-3 rounded-3" style={{
                                    background: "#f5f8f6",
                                }}>
                                    <small className="text-muted">
                                        Total Accumulated
                                    </small>
                                    <h5 className="fw-bold mt-1 mb-0" style={{
                                        color: "#005F4B",
                                    }}>
                                        {currency(employee.total_contributions)}
                                    </h5>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Contributions Tab */}
                {activeTab === "contributions" && (
                    <div>
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <div>
                                <h6 className="section-title mb-1">
                                    Contribution History
                                </h6>
                                <small className="text-muted">
                                    Latest 20 posted contribution transactions
                                </small>
                            </div>
                        </div>

                        <div className="table-responsive">
                            <table className="table table-hover">
                                <thead>
                                    <tr>
                                        <th>Contribution Date</th>
                                        <th>Payment Method</th>
                                        <th>Reference No.</th>
                                        <th>Status</th>
                                        <th className="text-end">Amount</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {employee.contributions?.length ? (
                                        employee.contributions.map((item) => (
                                            <tr key={item.id}>
                                                <td>
                                                    {formatDate(item.contribution_date)}
                                                </td>
                                                <td>
                                                    {item.payment_method === "online_transfer"
                                                        ? `Online Transfer${item.wallet_provider ? ` (${item.wallet_provider})` : ""}`
                                                        : item.payment_method === "cash"
                                                            ? "Cash"
                                                            : "-"}
                                                </td>
                                                <td>{item.reference_no || "-"}</td>
                                                <td>
                                                    <span className="badge text-bg-success">
                                                        {item.status}
                                                    </span>
                                                </td>
                                                <td className="text-end fw-semibold">
                                                    {currency(item.amount)}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5" className="text-center py-5 text-muted">
                                                <i className="fa-solid fa-piggy-bank fa-2x mb-2 d-block"></i>
                                                No contributions recorded yet.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>

                                {employee.contributions?.length > 0 && (
                                    <tfoot>
                                        <tr>
                                            <td colSpan="4" className="text-end fw-bold">
                                                Total Accumulated Contributions
                                            </td>
                                            <td className="text-end fw-bold" style={{
                                                color: "#005F4B",
                                            }}>
                                                {currency(employee.total_contributions)}
                                            </td>
                                        </tr>
                                    </tfoot>
                                )}
                            </table>
                        </div>
                    </div>
                )}

                {/* Loans Tab */}
                {activeTab === "loans" && (
                    <div>
                        {/* Header */}
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <h6 className="section-title mb-0">
                                Loan Information
                            </h6>

                            <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={handleRequestLoan}
                            >
                                <i className="fa-solid fa-plus me-2"></i>
                                Request Loan
                            </button>
                        </div>

                        {/* Loan Records */}
                        {visibleLoans.length > 0 ? (
                            <div className="d-flex flex-column gap-3">
                                {visibleLoans.map((loan) => (
                                    <div key={loan.id} className="card border shadow-sm">
                                        <div className="card-body p-3">

                                            {/* Loan Header */}
                                            <div className="d-flex justify-content-between align-items-center mb-3">
                                                <div>
                                                    <div className="fw-bold">
                                                        LOAN-{String(loan.id).padStart(5, "0")}
                                                    </div>
                                                    <small className="text-muted">
                                                        Application Date: {formatDate(loan.created_at)}
                                                    </small>
                                                </div>

                                                {["approved", "completed"].includes(loan.status) && (() => {
                                                    const remainingBalance = getLoanOutstanding(loan);
                                                    const isCompleted =
                                                        loan.status === "completed" || remainingBalance <= 0.01;

                                                    const hasPayments = getLoanTotalPaid(loan) > 0;

                                                    return (
                                                        <span className={`badge ${
                                                            isCompleted
                                                                ? "text-bg-success"
                                                                : hasPayments
                                                                    ? "text-bg-primary"
                                                                    : "text-bg-success"
                                                        }`}>
                                                            {isCompleted
                                                                ? "FULLY PAID"
                                                                : hasPayments
                                                                    ? "ACTIVE"
                                                                    : "APPROVED"}
                                                        </span>
                                                    );
                                                })()}
                                            </div>

                                            {/* Loan Details */}
                                            <div className="row g-3 mb-3">
                                                <div className="col-md-4">
                                                    <small className="text-muted">Loan Amount</small>
                                                    <div className="fw-bold">
                                                        {currency(loan.loan_amount)}
                                                    </div>
                                                </div>

                                                <div className="col-md-4">
                                                    <small className="text-muted">Loan Term</small>
                                                    <div className="fw-semibold">
                                                        {loan.loan_term === null
                                                            ? "Flexible / No Fixed Term"
                                                            : `${loan.loan_term} Months`}
                                                    </div>
                                                </div>

                                                <div className="col-md-4">
                                                    <small className="text-muted">
                                                        {loan.loan_term === null
                                                            ? "Interest Rate"
                                                            : "Monthly Installment"}
                                                    </small>

                                                    <div className="fw-bold">
                                                        {loan.loan_term === null
                                                            ? `${Number(loan.interest_rate || 0).toFixed(2)}% per month`
                                                            : currency(loan.monthly_installment)}
                                                    </div>
                                                </div>

                                                <div className="col-12">
                                                    <small className="text-muted">Loan Purpose</small>
                                                    <div>{loan.loan_purpose || "-"}</div>
                                                </div>
                                            </div>

                                            {loan.status === "completed" && (
                                                <div className="border rounded p-3 mb-3 bg-light">
                                                    <div className="d-flex align-items-center gap-2 mb-3">
                                                        <i className="fa-solid fa-circle-check text-success"></i>
                                                        <strong className="text-success">
                                                            Loan Fully Settled
                                                        </strong>
                                                    </div>

                                                    <div className="row g-3">
                                                        <div className="col-md-3">
                                                            <small className="text-muted">Original Loan</small>
                                                            <div className="fw-bold">
                                                                {currency(loan.loan_amount)}
                                                            </div>
                                                        </div>

                                                        <div className="col-md-3">
                                                            <small className="text-muted">Total Interest Paid</small>
                                                            <div className="fw-bold">
                                                                {currency(getLoanTotalInterestPaid(loan))}
                                                            </div>
                                                        </div>

                                                        <div className="col-md-3">
                                                            <small className="text-muted">Total Payment</small>
                                                            <div className="fw-bold text-success">
                                                                {currency(getLoanTotalPaid(loan))}
                                                            </div>
                                                        </div>

                                                        <div className="col-md-3">
                                                            <small className="text-muted">Remaining Balance</small>
                                                            <div className="fw-bold text-success">
                                                                {currency(getLoanOutstanding(loan))}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                           {/* Pending - Application Status */}
                                            {loan.status === "pending" && (
                                                <div
                                                    className="border rounded p-3"
                                                    style={{
                                                        backgroundColor: "#fffaf0",
                                                        borderColor: "#f2dfb5",
                                                    }}
                                                >
                                                    <div className="d-flex align-items-center gap-3">
                                                        <div
                                                            className="rounded-circle d-flex align-items-center justify-content-center"
                                                            style={{
                                                                width: "42px",
                                                                height: "42px",
                                                                minWidth: "42px",
                                                                backgroundColor: "#fff0cc",
                                                                color: "#b7791f",
                                                            }}
                                                        >
                                                            <i className="fa-solid fa-hourglass-half"></i>
                                                        </div>

                                                        <div className="flex-grow-1">
                                                            <div className="fw-bold" style={{ color: "#946200" }}>
                                                                Application Under Review
                                                            </div>
                                                            <small className="text-muted">
                                                                Your loan application has been submitted successfully
                                                                and is awaiting approval.
                                                            </small>
                                                            
                                                        </div>

                                                        <span className="badge rounded-pill text-bg-warning">
                                                            Pending
                                                        </span>
                                                    </div>

                                                    <div className="d-flex justify-content-end mt-3 pt-2 border-top">
                                                        <button
                                                            type="button"
                                                            className="btn btn-outline-danger btn-xs"
                                                            onClick={() => handleCancelLoan(loan)}
                                                        >
                                                            <i className="fa-solid fa-xmark me-1"></i>
                                                            Cancel Application
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                           {/* Approved - Payment Tracking */}
                                            {["approved", "completed"].includes(loan.status) && loan.loan_term !== null && (() => {
                                                const installments = loan.installments || [];

                                                const totalInstallments = installments.length;

                                                const paidInstallments = installments.filter(
                                                    (item) => item.status === "paid"
                                                ).length;

                                                const totalPaid = installments.reduce(
                                                    (total, item) => total + Number(item.amount_paid || 0),
                                                    0
                                                );

                                                const totalPayable = Number(loan.total_payable || 0);

                                                const remainingBalance = Math.max(0, totalPayable - totalPaid);

                                                const paymentProgress = totalPayable > 0
                                                    ? Math.min(100, (totalPaid / totalPayable) * 100)
                                                    : 0;

                                                return (
                                                    <div className="border rounded p-3">
                                                        <h6 className="fw-bold mb-3">
                                                            <i className="fa-solid fa-calendar-check text-success me-2"></i>
                                                            Loan Payment Tracking
                                                        </h6>

                                                        {/* Payment Dates */}
                                                        <div className="row g-3 mb-3">
                                                            <div className="col-md-6">
                                                                <small className="text-muted">
                                                                    Payment Start Date
                                                                </small>
                                                                <div className="fw-semibold">
                                                                    {installments.length > 0
                                                                        ? formatDate2(installments[0].due_date)
                                                                        : "Not yet scheduled"}
                                                                </div>
                                                            </div>

                                                            <div className="col-md-6">
                                                                <small className="text-muted">
                                                                    Payment End Date
                                                                </small>
                                                                <div className="fw-semibold">
                                                                    {installments.length > 0
                                                                        ? formatDate2(
                                                                            installments[installments.length - 1].due_date
                                                                        )
                                                                        : "Not yet scheduled"}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <hr />

                                                        {/* Installment Summary */}
                                                        <div className="row g-3 mb-3">
                                                            <div className="col-md-4">
                                                                <small className="text-muted">
                                                                    Total Installments
                                                                </small>
                                                                <div className="fw-semibold">
                                                                    {totalInstallments}
                                                                </div>
                                                            </div>

                                                            <div className="col-md-4">
                                                                <small className="text-muted">
                                                                    Installments Paid
                                                                </small>
                                                                <div className="fw-semibold text-success">
                                                                    {paidInstallments}
                                                                </div>
                                                            </div>

                                                            <div className="col-md-4">
                                                                <small className="text-muted">
                                                                    Remaining Installments
                                                                </small>
                                                                <div className="fw-semibold">
                                                                    {Math.max(0, totalInstallments - paidInstallments)}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <hr />

                                                        {/* Financial Summary */}
                                                        <div className="d-flex justify-content-between mb-2">
                                                            <span className="text-muted">Total Payable</span>
                                                            <strong>{currency(totalPayable)}</strong>
                                                        </div>

                                                        <div className="d-flex justify-content-between mb-2">
                                                            <span className="text-muted">Total Paid</span>
                                                            <strong className="text-success">
                                                                {currency(totalPaid)}
                                                            </strong>
                                                        </div>

                                                        <div className="d-flex justify-content-between">
                                                            <span className="text-muted">Remaining Balance</span>
                                                            <strong className="text-danger">
                                                                {currency(remainingBalance)}
                                                            </strong>
                                                        </div>

                                                        <div className="loan-progress-tooltip">

                                                        {/* Payment Progress Bar */}
                                                        <div
                                                            className="progress mt-3"
                                                            style={{ height: "10px", cursor: "pointer" }}
                                                            onClick={() => {
                                                                setShowPaymentPopover((prev) => ({
                                                                    ...prev,
                                                                    [loan.id]: !prev[loan.id],
                                                                }));
                                                            }}
                                                            title="Click to view installment and repayment details"
                                                        >
                                                            <div
                                                                className="progress-bar"
                                                                role="progressbar"
                                                                style={{
                                                                    width: `${paymentProgress}%`,
                                                                    backgroundColor: "#005F4B",
                                                                }}
                                                                aria-valuenow={paymentProgress}
                                                                aria-valuemin="0"
                                                                aria-valuemax="100"
                                                            ></div>
                                                        </div>

                                                        {/* Custom Click Popover */}
                                                        {showPaymentPopover[loan.id] && (
                                                            <div className="loan-progress-popover">

                                                                {/* Popover Header */}
                                                                <div className="d-flex justify-content-between align-items-center mb-2">
                                                                    <strong>
                                                                        <i className="fa-solid fa-file-invoice-dollar me-2"></i>
                                                                        Installment and Repayment Details
                                                                    </strong>

                                                                    <button
                                                                        type="button"
                                                                        className="btn-close"
                                                                        style={{ fontSize: "9px" }}
                                                                        onClick={() => {
                                                                            setShowPaymentPopover((prev) => ({
                                                                                ...prev,
                                                                                [loan.id]: false,
                                                                            }));
                                                                        }}
                                                                        aria-label="Close"
                                                                    ></button>
                                                                </div>

                                                                {/* Installment Records */}
                                                                {installments.length > 0 ? (
                                                                    installments.map((item) => {
                                                                        const balance = Math.max(
                                                                            0,
                                                                            Number(item.amount_due || 0) -
                                                                            Number(item.amount_paid || 0)
                                                                        );

                                                                        const statusClasses = {
                                                                            paid: "text-bg-success",
                                                                            partial: "text-bg-warning",
                                                                            overdue: "text-bg-danger",
                                                                            pending: "text-bg-secondary",
                                                                        };

                                                                        return (
                                                                            <div
                                                                                key={item.id}
                                                                                className="loan-popover-installment"
                                                                            >
                                                                                {/* Installment Header */}
                                                                                <div className="d-flex justify-content-between align-items-center mb-2">
                                                                                    <strong>
                                                                                        Installment #{item.installment_no}
                                                                                    </strong>

                                                                                    <span
                                                                                        className={`badge ${
                                                                                            statusClasses[item.status] ||
                                                                                            "text-bg-secondary"
                                                                                        }`}
                                                                                    >
                                                                                        {item.status?.toUpperCase()}
                                                                                    </span>
                                                                                </div>

                                                                                {/* Installment Information */}
                                                                                <div className="d-flex justify-content-between mb-1">
                                                                                    <span className="text-muted">Due Date</span>
                                                                                    <strong>
                                                                                        {formatDate2(item.due_date)}
                                                                                    </strong>
                                                                                </div>

                                                                                <div className="d-flex justify-content-between mb-1">
                                                                                    <span className="text-muted">Amount Due</span>
                                                                                    <strong>
                                                                                        {currency(item.amount_due)}
                                                                                    </strong>
                                                                                </div>

                                                                                <div className="d-flex justify-content-between mb-1">
                                                                                    <span className="text-muted">Amount Paid</span>
                                                                                    <strong className="text-success">
                                                                                        {currency(item.amount_paid)}
                                                                                    </strong>
                                                                                </div>

                                                                                <div className="d-flex justify-content-between">
                                                                                    <span className="text-muted">Balance</span>
                                                                                    <strong
                                                                                        className={
                                                                                            balance > 0
                                                                                                ? "text-danger"
                                                                                                : "text-success"
                                                                                        }
                                                                                    >
                                                                                        {currency(balance)}
                                                                                    </strong>
                                                                                </div>

                                                                                {/* Repayment Transactions */}
                                                                                <div className="mt-3">
                                                                                    <div className="fw-semibold mb-2">
                                                                                        <i className="fa-solid fa-receipt me-1"></i>
                                                                                        Payment Transactions
                                                                                    </div>

                                                                                    {item.repayments?.length > 0 ? (
                                                                                        item.repayments.map((payment) => (
                                                                                            <div
                                                                                                key={payment.id}
                                                                                                className="loan-popover-repayment"
                                                                                            >
                                                                                                <div className="d-flex justify-content-between align-items-center">
                                                                                                    <span className="fw-semibold">
                                                                                                        {formatDate2(payment.payment_date)}
                                                                                                    </span>

                                                                                                    <strong className="text-success">
                                                                                                        {currency(payment.amount)}
                                                                                                    </strong>
                                                                                                </div>

                                                                                                <div className="mt-1">
                                                                                                    <i className="fa-solid fa-money-bill-transfer me-1 text-muted"></i>

                                                                                                    {payment.payment_method === "online_transfer"
                                                                                                        ? `Online Transfer${
                                                                                                            payment.wallet_provider
                                                                                                                ? ` (${payment.wallet_provider})`
                                                                                                                : ""
                                                                                                        }`
                                                                                                        : "Cash"}
                                                                                                </div>

                                                                                                {payment.reference_no && (
                                                                                                    <div className="text-muted mt-1">
                                                                                                        <i className="fa-solid fa-hashtag me-1"></i>
                                                                                                        Reference: {payment.reference_no}
                                                                                                    </div>
                                                                                                )}

                                                                                                {payment.remarks && (
                                                                                                    <div className="text-muted mt-1">
                                                                                                        Remarks: {payment.remarks}
                                                                                                    </div>
                                                                                                )}
                                                                                            </div>
                                                                                        ))
                                                                                    ) : (
                                                                                        <div className="text-muted small">
                                                                                            <i className="fa-solid fa-circle-info me-1"></i>
                                                                                            No payments recorded.
                                                                                        </div>
                                                                                    )}
                                                                                </div>
                                                                            </div>
                                                                        );
                                                                    })
                                                                ) : (
                                                                    <div className="text-muted text-center py-3">
                                                                        No installment records available.
                                                                    </div>
                                                                )}

                                                                {/* Popover Footer */}
                                                                <div className="text-end mt-2 pt-2 border-top">
                                                                    <button
                                                                        type="button"
                                                                        className="btn btn-sm btn-light border"
                                                                        onClick={() => {
                                                                            setShowPaymentPopover((prev) => ({
                                                                                ...prev,
                                                                                [loan.id]: false,
                                                                            }));
                                                                        }}
                                                                    >
                                                                        Close
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>

                                                        <div className="d-flex justify-content-between mt-2">
                                                            <small className="text-muted">
                                                                {paidInstallments} of {totalInstallments} installments paid
                                                            </small>

                                                            <small className="fw-bold text-success">
                                                                {paymentProgress.toFixed(1)}%
                                                            </small>
                                                        </div>
                                                    </div>
                                                );
                                            })()}

                                            {/* Approved - Flexible Loan Tracking */}
                                            {["approved", "completed"].includes(loan.status) && loan.loan_term === null && (() => {
                                                const principal = Number(loan.outstanding_principal || 0);
                                                const accruedInterest = Number(loan.accrued_interest || 0);
                                                const totalOutstanding = principal + accruedInterest;

                                                const isFullyPaid = principal <= 0 && accruedInterest <= 0;

                                                const repayments = loan.repayments || [];
                                                const accruals = loan.interest_accruals || [];

                                                const totalInterestPaid = repayments.reduce(
                                                    (total, payment) =>
                                                        total + Number(payment.interest_paid || 0),
                                                    0
                                                );

                                                const totalPrincipalPaid = repayments.reduce(
                                                    (total, payment) =>
                                                        total + Number(payment.principal_paid || 0),
                                                    0
                                                );

                                                const totalPaid = repayments.reduce(
                                                    (total, payment) =>
                                                        total + Number(payment.amount || 0),
                                                    0
                                                );

                                                // Combine interest accruals and repayments into one timeline.
                                                const historyEvents = [
                                                    ...accruals.map((item) => ({
                                                        id: `accrual-$DIL0`,
                                                        type: "interest",
                                                        date: item.accrual_date,
                                                        periodStart: item.period_start,
                                                        periodEnd: item.period_end,
                                                        principalBalance: Number(item.principal_balance || 0),
                                                        interestAccrued: Number(item.interest_amount || 0),
                                                        interestPaid: 0,
                                                        principalPaid: 0,
                                                        payment: 0,
                                                    })),


                                                ...repayments.map((payment) => ({
                                                    id: `payment-${payment.id}`,
                                                    type: "payment",
                                                    date: payment.payment_date,
                                                    principalPaid: Number(payment.principal_paid || 0),
                                                    interestPaid: Number(payment.interest_paid || 0),
                                                    totalPaid: Number(payment.amount_paid || 0),
                                                })),
                                               ].sort((a, b) => {
                                                    const dateDifference =
                                                        new Date(a.date).getTime() - new Date(b.date).getTime();

                                                    return dateDifference || a.id.localeCompare(b.id);
                                                });

                                                // Reconstruct the running balances from the transaction history.
                                                let runningPrincipal = Number(loan.loan_amount || 0);
                                                let runningInterest = 0;

                                                const chronologicalHistory = historyEvents.map((event) => {
                                                    if (event.type === "interest") {
                                                        // Use the recorded principal balance for the accrual.
                                                        runningPrincipal = event.principalBalance;
                                                        runningInterest += event.interestAccrued;
                                                    } else {
                                                        runningInterest = Math.max(
                                                            0,
                                                            runningInterest - event.interestPaid
                                                        );

                                                        runningPrincipal = Math.max(
                                                            0,
                                                            runningPrincipal - event.principalPaid
                                                        );
                                                    }

                                                    return {
                                                        ...event,
                                                        outstandingPrincipal: runningPrincipal,
                                                        outstandingInterest: runningInterest,
                                                        totalOutstanding:
                                                            runningPrincipal + runningInterest,
                                                    };
                                                });

                                                // Total unpaid accrued interest from database records
                                                const frontendAccruedInterest = Number(
                                                    loan.accrued_interest || 0
                                                );

                                                // Total outstanding balance
                                                const frontendTotalOutstanding =
                                                    Number(loan.outstanding_principal || 0) +
                                                    frontendAccruedInterest;
                                                
                                                return (
                                                    <div className="border rounded p-3">
                                                        <div className="d-flex justify-content-between align-items-center mb-3">
                                                            <h6 className="fw-bold mb-0">
                                                                <i className="fa-solid fa-calendar-check text-success me-2"></i>
                                                                Flexible Loan Tracking
                                                            </h6>

                                                            {isFullyPaid ? (
                                                                <span className="badge bg-success">
                                                                    <i className="fas fa-check-circle me-1"></i>
                                                                    Fully Settled
                                                                </span>
                                                            ) : (
                                                                <button
                                                                    className="btn btn-sm btn-success"
                                                                    onClick={() => {
                                                                        setSelectedFlexibleLoan(loan);
                                                                        setSelectedFlexibleLoanInterest(accruedInterest);
                                                                    }}
                                                                >
                                                                    <i className="fas fa-money-bill-wave me-1"></i>
                                                                    Pay Loan
                                                                </button>
                                                            )}
                                                        </div>

                                                        {/* Outstanding Balance */}
                                                        <div className="row g-3 mb-3">
                                                            <div className="col-md-4">
                                                                <small className="text-muted">
                                                                    Outstanding Principal
                                                                </small>
                                                                <div className="fw-bold">
                                                                    {currency(principal)}
                                                                </div>
                                                            </div>

                                                            <div className="col-md-4">
                                                                <small className="text-muted">
                                                                    Accrued Interest
                                                                </small>
                                                                <div className="fw-bold text-warning">
                                                                    {currency(frontendAccruedInterest)}
                                                                </div>
                                                            </div>

                                                            <div className="col-md-4">
                                                                <small className="text-muted">
                                                                    Total Outstanding
                                                                </small>
                                                                <div className="fw-bold text-danger">
                                                                    {currency(frontendTotalOutstanding)}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Payment Schedule */}
                                                        <div className="row g-3 mb-3">
                                                            <div className="col-md-4">
                                                                <small className="text-muted">
                                                                    Released Date
                                                                </small>
                                                                <div className="fw-semibold">
                                                                    {loan.released_at
                                                                        ? new Date(loan.released_at).toLocaleDateString("en-US", {
                                                                            month: "short",
                                                                            day: "2-digit",
                                                                            year: "numeric",
                                                                            timeZone: "UTC",
                                                                        })
                                                                        : "Not yet released"}
                                                                </div>
                                                            </div>

                                                            <div className="col-md-4">
                                                                <small className="text-muted">
                                                                    Next Interest Accrual
                                                                </small>
                                                                <div className="fw-semibold">
                                                                     {formatDate2(loan.next_interest_accrual_date)}
                                                                </div>
                                                            </div>

                                                            <div className="col-md-4">
                                                                <small className="text-muted">
                                                                    Interest Rate
                                                                </small>
                                                                <div className="fw-semibold">
                                                                    {Number(loan.interest_rate || 0).toFixed(2)}% per {
                                                                        loan.interest_period === "weekly" ? "week" : "month"
                                                                    }
                                                                </div>
                                                            </div>
                                                        </div>

                                                        
                                                        {/* Combined Loan Transaction History */}
                                                        <hr />

                                                        <div className="d-flex justify-content-between align-items-center mb-3">
                                                            <div>
                                                                <h6 className="fw-bold mb-1">
                                                                    <i className="fa-solid fa-clock-rotate-left me-2"></i>
                                                                    Loan Transaction History
                                                                </h6>
                                                                <small className="text-muted">
                                                                    Chronological record of interest accruals and repayments
                                                                </small>
                                                            </div>

                                                            <span className="badge text-bg-light border">
                                                                {chronologicalHistory.length} Transactions
                                                            </span>
                                                        </div>

                                                        <div className="table-responsive">
                                                            <table className="table table-sm table-hover align-middle">
                                                                <thead className="table-light">
                                                                    <tr>
                                                                        <th>Date</th>
                                                                        <th>Transaction</th>
                                                                        <th className="text-end">Principal</th>
                                                                        <th className="text-end">Interest Accrued</th>
                                                                        <th className="text-end">Interest Paid</th>
                                                                        <th className="text-end">Principal Paid</th>
                                                                        <th className="text-end">Payment</th>
                                                                        <th className="text-end">Outstanding Balance</th>
                                                                    </tr>
                                                                </thead>

                                                                <tbody>
                                                                    {chronologicalHistory.length > 0 ? (
                                                                        chronologicalHistory.map((item) => (
                                                                            <tr key={item.id}>
                                                                                <td className="text-nowrap">
                                                                                    {formatDate2(item.date)}
                                                                                </td>

                                                                                <td>
                                                                                    {item.type === "interest" ? (
                                                                                        <span className="badge text-bg-warning">
                                                                                            <i className="fa-solid fa-percent me-1"></i>
                                                                                            Interest Accrual
                                                                                        </span>
                                                                                    ) : (
                                                                                        <span className="badge text-bg-success">
                                                                                            <i className="fa-solid fa-money-bill-transfer me-1"></i>
                                                                                            Repayment
                                                                                        </span>
                                                                                    )}
                                                                                </td>

                                                                                <td className="text-end text-nowrap">
                                                                                    {currency(item.outstandingPrincipal)}
                                                                                </td>

                                                                                <td className="text-end text-nowrap">
                                                                                    {item.interestAccrued > 0
                                                                                        ? currency(item.interestAccrued)
                                                                                        : "-"}
                                                                                </td>

                                                                                <td className="text-end text-nowrap text-success">
                                                                                    {item.interestPaid > 0
                                                                                        ? currency(item.interestPaid)
                                                                                        : "-"}
                                                                                </td>

                                                                                <td className="text-end text-nowrap text-success">
                                                                                    {item.principalPaid > 0
                                                                                        ? currency(item.principalPaid)
                                                                                        : "-"}
                                                                                </td>

                                                                                <td className="text-end text-nowrap fw-semibold">
                                                                                    {item.payment > 0
                                                                                        ? currency(item.payment)
                                                                                        : "-"}
                                                                                </td>

                                                                                <td className="text-end text-nowrap fw-bold text-danger">
                                                                                    {currency(item.totalOutstanding)}
                                                                                </td>
                                                                            </tr>
                                                                        ))
                                                                    ) : (
                                                                        <tr>
                                                                            <td colSpan="8" className="text-center text-muted py-4">
                                                                                <i className="fa-solid fa-circle-info me-1"></i>
                                                                                No interest accruals or repayments recorded yet.
                                                                            </td>
                                                                        </tr>
                                                                    )}
                                                                </tbody>
                                                            </table>
                                                        </div>


                                                    </div>
                                                );
                                            })()}
                                            {/* Rejected */}
                                            {loan.status === "rejected" && (
                                                <div className="alert alert-danger py-2 mb-0">
                                                    <i className="fa-solid fa-circle-xmark me-2"></i>
                                                    Loan application rejected.

                                                    {loan.remarks && (
                                                        <div className="mt-1">
                                                            <strong>Remarks:</strong> {loan.remarks}
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-5">
                                <i className="fa-solid fa-hand-holding-dollar fa-3x text-muted mb-3"></i>

                                <h6>No loan records available</h6>

                                <p className="text-muted small mb-0">
                                    Employee loan applications, outstanding balances,
                                    and repayment history will appear here.
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </div>
            {showLoanModal && (
                <LoanApplicationModal
                    employee={employee}
                    monthlyInterestRate={1}
                    loading={loanSubmitting}
                    onClose={() => setShowLoanModal(false)}
                    onSubmit={handleLoanSubmit}
                />
            )}

           {selectedFlexibleLoan && (
                <FlexibleLoanPaymentModal
                    loan={selectedFlexibleLoan}
                    accruedInterest={selectedFlexibleLoanInterest}
                    processing={processingFlexiblePayment}
                    onClose={() => setSelectedFlexibleLoan(null)}
                    onSubmit={handleFlexiblePaymentSubmit}
                    formatCurrency={currency}
                />
            )}
        </>
        
    );
}
