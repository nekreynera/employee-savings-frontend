import Swal from "sweetalert2";
import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";
import LoanReviewModal from "../components/LoanReviewModal";
import LoanApplicationModal from "../components/LoanApplicationModal";


export default function Loan() {
    const [loans, setLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        per_page: 15,
        total: 0,
    });
    
    
    const [selectedLoan, setSelectedLoan] = useState(null);
    const [reviewProcessing, setReviewProcessing] = useState(false);
    const [success, setSuccess] = useState("");

    const [showLoanModal, setShowLoanModal] = useState(false);
    const [loanSubmitting, setLoanSubmitting] = useState(false);

    const [employees, setEmployees] = useState([]);
    const [employeesLoading, setEmployeesLoading] = useState(false);
    
    useEffect(() => {
    if (!success) return;

    const timer = setTimeout(() => setSuccess(""), 9000);

        return () => clearTimeout(timer);
    }, [success]);


    const currency = (amount) =>
        new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
            minimumFractionDigits: 2,
        }).format(Number(amount || 0));

    const formatDate = (date) => {
        if (!date) return "-";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return "-";

        return parsedDate.toLocaleDateString("en-PH", {
            month: "short",
            day: "2-digit",
            year: "numeric",
        });
    };

   const handleLoanReview = async (action, remarks = "") => {
        if (reviewProcessing || !selectedLoan) return;

        const isApprove = action === "approve";

        try {
            setReviewProcessing(true);
            setError("");

            const response = await api.patch(
                `/loans/${selectedLoan.id}/${action}`,
                { remarks }
            );

            setSuccess(
                response.data.message ||
                `Loan application ${isApprove ? "approved" : "rejected"} successfully.`
            );

            setSelectedLoan(null);

            await fetchLoans(pagination.current_page);

        } catch (err) {
            console.error("Loan review error:", err);
            console.error("API response:", err.response?.data);

            const validationErrors = err.response?.data?.errors
                ? Object.values(err.response.data.errors).flat().join("\n")
                : "";

            const message = [
                err.response?.data?.message ||
                    "Unable to process loan application.",
                validationErrors,
            ].filter(Boolean).join("\n");

            Swal.fire({
                title: "Unable to Process",
                text: message,
                icon: "error",
                confirmButtonColor: "#005F4B",
            });

        } finally {
            setReviewProcessing(false);
        }
    };

    const handleApprove = (remarks) => handleLoanReview("approve", remarks);

    const handleReject = (remarks) => handleLoanReview("reject", remarks);
    

    const getStatusBadge = (status) => {
        const badges = {
            pending: "text-bg-warning",
            approved: "text-bg-success",
            rejected: "text-bg-danger",
            cancelled: "text-bg-secondary",
        };

        return badges[status] || "text-bg-secondary";
    };

    useEffect(() => {
        const fetchEmployees = async () => {
            try {
                setEmployeesLoading(true);

                const response = await api.get("/employees/options2");

                const result = response.data;

                console.log("res : ",result);

                setEmployees(
                    Array.isArray(result)
                        ? result
                        : Array.isArray(result.data)
                            ? result.data
                            : []
                );
            } catch (err) {
                console.error("Employee list fetch error:", err);
                setEmployees([]);
            } finally {
                setEmployeesLoading(false);
            }
        };

        fetchEmployees();
    }, []);

    const fetchLoans = useCallback(async (page = 1) => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/loans", {
                params: {
                    page,
                    search,
                    status: statusFilter,
                },
            });

            const result = response.data;

            setLoans(result.data || []);

            setPagination({
                current_page: result.current_page || 1,
                last_page: result.last_page || 1,
                per_page: result.per_page || 15,
                total: result.total || 0,
            });
        } catch (err) {
            console.error("Loan applications fetch error:", err);
            console.error("API response:", err.response?.data);

            setError(
                err.response?.data?.message ||
                "Unable to retrieve loan applications."
            );
        } finally {
            setLoading(false);
        }
    }, [search, statusFilter]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchLoans(1);
        }, 300);

        return () => clearTimeout(timer);
    }, [fetchLoans]);

    const handlePageChange = (page) => {
        if (
            page < 1 ||
            page > pagination.last_page ||
            page === pagination.current_page
        ) {
            return;
        }

        fetchLoans(page);
    };

    const getPageNumbers = () => {
        const current = pagination.current_page;
        const last = pagination.last_page;

        if (last <= 5) {
            return Array.from({ length: last }, (_, i) => i + 1);
        }

        if (current <= 3) {
            return [1, 2, 3, "...", last];
        }

        if (current >= last - 2) {
            return [1, "...", last - 2, last - 1, last];
        }

        return [1, "...", current - 1, current, current + 1, "...", last];
    };

    const handleLoanSubmit = async (loanData) => {
        try {
            setLoanSubmitting(true);
            setError("");

            const payload = {
                applicant_type: loanData.applicant_type,
                employee_id: loanData.employee_id,
                applicant_name: loanData.applicant_name,
                contact_number: loanData.contact_number,
                loan_amount: loanData.loan_amount,
                loan_term: loanData.loan_term,
                loan_purpose: loanData.loan_purpose,
                payment_schedule_type: loanData.payment_schedule_type,
            };

            const response = await api.post("/loans", payload);

            setShowLoanModal(false);

            setSuccess(
                response.data.message ||
                "Loan application submitted successfully."
            );

            await fetchLoans(1);

        } catch (error) {
            console.error("Loan submission error:", error);
            console.error("API response:", error.response?.data);

            const validationErrors = error.response?.data?.errors
                ? Object.values(error.response.data.errors).flat().join("\n")
                : "";

            const message = [
                error.response?.data?.message ||
                    "Failed to submit loan application.",
                validationErrors,
            ].filter(Boolean).join("\n");

            Swal.fire({
                title: "Unable to Submit",
                text: message,
                icon: "error",
                confirmButtonColor: "#005F4B",
            });

        } finally {
            setLoanSubmitting(false);
        }
    };

    return (
        <>
            {/* Page Header */}
            <div className="d-flex justify-content-end align-items-center gap-2 mb-4">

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

           
                <button
                    type="button"
                    className="btn btn-dark btn-sm"
                    onClick={() => setShowLoanModal(true)}
                    disabled={loading}
                >
                    <i className="fa-solid fa-plus me-2"></i>
                    New Loan
                </button>
                <button
                    type="button"
                    className="btn btn-success btn-sm"
                    onClick={() => fetchLoans(pagination.current_page)}
                    disabled={loading}
                >
                    <i className="fa-solid fa-rotate me-2"></i>
                    Refresh
                </button>
            </div>

            {/* Summary */}
            <div className="row g-3 mb-3">
                <div className="col-md-2">
                    <div className="stat-card">
                        <div className="stat-label">
                            Total Applications
                        </div>
                        <div className="stat-value">
                            {pagination.total}
                        </div>
                        <small className="text-muted">
                            Loan requests recorded
                        </small>
                    </div>
                </div>
            </div>

            {/* Loan Applications Table */}
            <div className="content-card">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3">
                    <h6 className="section-title mb-0">
                        Loan Application Records
                    </h6>

                    <div className="d-flex flex-wrap gap-2">
                        <div className="input-group input-group-sm" style={{ width: "260px" }}>
                            <span className="input-group-text bg-white">
                                <i className="fa-solid fa-search text-muted"></i>
                            </span>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search employee..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <select
                            className="form-select form-select-sm"
                            style={{ width: "160px" }}
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="">All Statuses</option>
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>
                </div>

                {error && (
                    <div className="alert alert-danger d-flex justify-content-between align-items-center">
                        <span>{error}</span>
                        <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => fetchLoans(pagination.current_page)}
                        >
                            Retry
                        </button>
                    </div>
                )}

                <div className="table-responsive">
                    <table className="table table-hover align-middle">
                        <thead>
                            <tr>
                                <th>Application Date</th>
                                <th>Employee</th>
                                <th className="text-end">Loan Amount</th>
                                <th>Term</th>
                                <th>Payment Schedule</th>
                                <th className="text-end">Monthly Payment</th>
                                <th>Purpose</th>
                                <th>Status</th>
                                <th className="text-center">Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="9" className="text-center py-5">
                                        <div className="spinner-border text-success"></div>
                                        <p className="text-muted mt-2 mb-0">
                                            Loading loan applications...
                                        </p>
                                    </td>
                                </tr>
                            ) : loans.length > 0 ? (
                                loans.map((loan) => (
                                    <tr key={loan.id}>
                                        <td>
                                            {formatDate(loan.created_at)}
                                        </td>

                                        <td>
                                            <div className="fw-semibold">
                                                {loan.applicant_type === "non_member"
                                                    ? loan.applicant_name || "Unknown Applicant"
                                                    : loan.employee?.full_name ||
                                                    `${loan.employee?.first_name || ""} ${loan.employee?.last_name || ""}`.trim() ||
                                                    "Unknown Employee"}
                                            </div>

                                            <small className="text-muted">
                                                {loan.applicant_type === "non_member"
                                                    ? "Non-Member"
                                                    : loan.employee?.employee_no || "-"}
                                            </small>
                                        </td>

                                        <td className="text-end fw-semibold">
                                            {currency(loan.loan_amount)}
                                        </td>

                                        <td>
                                            {loan.loan_term
                                                ? `${loan.loan_term} months`
                                                : <span className="badge bg-info text-dark">Flexible</span>}
                                        </td>
                                        <td>
                                            <span className="badge bg-light text-dark border">
                                                {loan.payment_schedule_type === "release_date"
                                                    ? "Release Date"
                                                    : loan.payment_schedule_type === "salary_period_10"
                                                        ? "Every 10th"
                                                        : loan.payment_schedule_type === "salary_period_25"
                                                            ? "Every 25th"
                                                            : "-"}
                                            </span>
                                        </td>

                                        <td className="text-end">
                                            {loan.loan_term
                                                ? currency(loan.monthly_installment)
                                                : <span className="text-muted">No fixed installment</span>}
                                        </td>

                                        <td style={{ minWidth: "180px", maxWidth: "250px" }}>
                                            <span title={loan.loan_purpose}>
                                                {loan.loan_purpose?.length > 45
                                                    ? `${loan.loan_purpose.substring(0, 45)}...`
                                                    : loan.loan_purpose || "-"}
                                            </span>
                                        </td>

                                        <td>
                                            <span className={`badge ${getStatusBadge(loan.status)}`}>
                                                {loan.status?.toUpperCase() || "UNKNOWN"}
                                            </span>
                                        </td>
                                        <td className="text-center">
                                            <button
                                                type="button"
                                                className="btn btn-outline-primary btn-xs"
                                                onClick={() => setSelectedLoan(loan)}
                                            >
                                                <i className="fa-solid fa-eye me-1"></i>
                                                View / Review
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="9" className="text-center py-5">
                                        <i className="fa-solid fa-file-invoice-dollar fa-2x text-muted mb-3"></i>
                                        <h6>No loan applications found</h6>
                                        <p className="text-muted small mb-0">
                                            Loan requests will appear here once submitted.
                                        </p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {!loading && loans.length > 0 && (
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mt-3">
                        <small className="text-muted">
                            Showing{" "}
                            {(pagination.current_page - 1) * pagination.per_page + 1}
                            {" "}to{" "}
                            {Math.min(
                                pagination.current_page * pagination.per_page,
                                pagination.total
                            )}
                            {" "}of {pagination.total} applications
                        </small>

                        <nav>
                            <ul className="pagination pagination-sm mb-0">
                                <li className={`page-item ${pagination.current_page === 1 ? "disabled" : ""}`}>
                                    <button
                                        className="page-link"
                                        onClick={() => handlePageChange(pagination.current_page - 1)}
                                        disabled={pagination.current_page === 1}
                                    >
                                        Previous
                                    </button>
                                </li>

                                {getPageNumbers().map((page, index) => (
                                    <li
                                        key={`${page}-${index}`}
                                        className={`page-item ${
                                            page === pagination.current_page ? "active" : ""
                                        } ${page === "..." ? "disabled" : ""}`}
                                    >
                                        <button
                                            className="page-link"
                                            onClick={() => handlePageChange(page)}
                                            disabled={page === "..."}
                                        >
                                            {page}
                                        </button>
                                    </li>
                                ))}

                                <li className={`page-item ${pagination.current_page === pagination.last_page ? "disabled" : ""}`}>
                                    <button
                                        className="page-link"
                                        onClick={() => handlePageChange(pagination.current_page + 1)}
                                        disabled={pagination.current_page === pagination.last_page}
                                    >
                                        Next
                                    </button>
                                </li>
                            </ul>
                        </nav>
                    </div>
                )}
            </div>

            {selectedLoan && (
                <LoanReviewModal
                    loan={selectedLoan}
                    processing={reviewProcessing}
                    onClose={() => setSelectedLoan(null)}
                    onApprove={handleApprove}
                    onReject={handleReject}
                />
            )}
            {showLoanModal && (
                <LoanApplicationModal
                    employee={null}
                    employees={employees}
                    memberMonthlyInterestRate={5}
                    nonMemberMonthlyInterestRate={8}
                    onClose={() => setShowLoanModal(false)}
                    onSubmit={handleLoanSubmit}
                    loading={loanSubmitting || employeesLoading}
                />
            )}
        </>
    );
}
