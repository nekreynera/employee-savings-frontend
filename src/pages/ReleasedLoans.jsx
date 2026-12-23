import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

export default function ReleasedLoans() {
    const [loans, setLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        total: 0,
        per_page: 15,
    });

    const fetchLoans = useCallback(async (page = 1, searchValue = search) => {
        setLoading(true);

        try {
            const response = await api.get("/loans", {
                params: {
                    page,
                    search: searchValue,
                    status: "approved",
                },
            });

            const result = response.data;

            setLoans(result.data || []);
            setPagination({
                current_page: result.current_page || 1,
                last_page: result.last_page || 1,
                total: result.total || 0,
                per_page: result.per_page || 15,
            });
        } catch (error) {
            console.error("Failed to fetch approved loans:", error);
            setLoans([]);
        } finally {
            setLoading(false);
        }
    }, [search]);

    useEffect(() => {
        const timeout = setTimeout(() => {
            fetchLoans(1, search);
        }, 400);

        return () => clearTimeout(timeout);
    }, [search, fetchLoans]);

    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
        }).format(Number(amount || 0));

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-PH", {
            month: "short",
            day: "2-digit",
            year: "numeric",
        });
    };

    const goToPage = (page) => {
        if (page < 1 || page > pagination.last_page) return;
        fetchLoans(page);
    };

    return (
        <>
        <div className="d-flex justify-content-end align-items-center mb-4">


                <div className="d-none">
                    <h4 className="page-title mb-1">
                        Loan Applications
                    </h4>
                    <p className="page-subtitle mb-0">
                        Review and manage employee loan applications.
                    </p>
                </div>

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
            <div className="row g-3 mb-4">
                <div className="col-md-2">
                    <div className="stat-card">
                        <div className="d-flex align-items-center justify-content-between">
                            <div>
                                <div className="stat-label">Approved Loans</div>
                                <div className="stat-value">
                                    {pagination.total}
                                </div>
                            </div>

                            <div className="stat-icon"
                                style={{ background: "#e6f1ed", color: "#005F4B" }}>
                                <i className="fa-solid fa-check-circle"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Loan List */}
            <div className="content-card">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3">
                    <h6 className="section-title mb-0">
                        Approved Loan Requests
                    </h6>

                    <div className="input-group" style={{ maxWidth: 350 }}>
                        <span className="input-group-text bg-white">
                            <i className="fa-solid fa-search"></i>
                        </span>

                        <input
                            type="text"
                            className="form-control"
                            placeholder="Search employee or loan..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead>
                            <tr>
                                <th>Employee</th>
                                <th>Loan Amount</th>
                                <th>Term</th>
                                <th>Interest Rate</th>
                                <th>Total Payable</th>
                                <th>Monthly Installment</th>
                                <th>Approved Date</th>
                                <th className="text-center">Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="8" className="text-center py-5">
                                        <div className="spinner-border spinner-border-sm text-success me-2"></div>
                                        Loading approved loans...
                                    </td>
                                </tr>
                            ) : loans.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="text-center text-muted py-5">
                                        <i className="fa-solid fa-folder-open fa-2x mb-2 d-block"></i>
                                        No approved loan requests found.
                                    </td>
                                </tr>
                            ) : (
                                loans.map((loan) => (
                                    <tr key={loan.id}>
                                        <td>
                                            <div className="fw-semibold">
                                                {loan.employee?.full_name || "—"}
                                            </div>
                                            <small className="text-muted">
                                                {loan.employee?.employee_no || "—"}
                                            </small>
                                        </td>

                                        <td className="fw-semibold">
                                            {formatCurrency(loan.loan_amount)}
                                        </td>

                                        <td>
                                            {loan.loan_term
                                                ? `${loan.loan_term} months`
                                                : "Flexible"}
                                        </td>

                                        <td>
                                            {Number(loan.interest_rate || 0)}%
                                        </td>

                                        <td>
                                            {formatCurrency(loan.total_payable)}
                                        </td>

                                        <td>
                                            {loan.monthly_installment
                                                ? formatCurrency(loan.monthly_installment)
                                                : "—"}
                                        </td>

                                        <td>
                                            {formatDate(loan.approved_at || loan.updated_at)}
                                        </td>

                                        <td className="text-center">
                                            <span className="badge text-bg-success">
                                                Approved
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {!loading && pagination.total > 0 && (
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mt-3">
                        <small className="text-muted">
                            Showing {((pagination.current_page - 1) * pagination.per_page) + 1}
                            {" "}to{" "}
                            {Math.min(
                                pagination.current_page * pagination.per_page,
                                pagination.total
                            )}
                            {" "}of {pagination.total} records
                        </small>

                        <div className="btn-group btn-group-sm">
                            <button
                                className="btn btn-outline-secondary"
                                disabled={pagination.current_page === 1}
                                onClick={() => goToPage(pagination.current_page - 1)}
                            >
                                Previous
                            </button>

                            <button className="btn btn-outline-secondary" disabled>
                                {pagination.current_page} / {pagination.last_page}
                            </button>

                            <button
                                className="btn btn-outline-secondary"
                                disabled={pagination.current_page === pagination.last_page}
                                onClick={() => goToPage(pagination.current_page + 1)}
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}