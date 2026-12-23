
import { useCallback, useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import Swal from "sweetalert2";

const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-PH", {
        style: "currency",
        currency: "PHP",
    });

const formatDate = (date) => {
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

const getEmployeeName = (loan) => {
    if (!loan) return "-";

    if (loan.applicant_type === "non_member") {
        return loan.applicant_name || "Unknown Applicant";
    }

    const employee = loan.employee;

    if (!employee) return "-";

    return (
        employee.full_name ||
        [employee.first_name, employee.middle_name, employee.last_name]
            .filter(Boolean)
            .join(" ") ||
        "Unknown Employee"
    );
};

const getStatusBadge = (status) => {
    const statuses = {
        pending: {
            className: "bg-secondary",
            icon: "fas fa-clock",
            label: "Pending",
        },
        partial: {
            className: "bg-warning text-dark",
            icon: "fas fa-adjust",
            label: "Partial",
        },
        paid: {
            className: "bg-success",
            icon: "fas fa-check-circle",
            label: "Paid",
        },
        overdue: {
            className: "bg-danger",
            icon: "fas fa-exclamation-circle",
            label: "Overdue",
        },
    };

    return statuses[status] || {
        className: "bg-secondary",
        icon: "fas fa-question-circle",
        label: status || "Unknown",
    };
};

const initialPaymentForm = {
    amount: "",
    payment_date: new Date().toLocaleDateString("en-CA"),
    payment_method: "cash",
    wallet_provider: "",
    reference_no: "",
    remarks: "",
};

export default function LoanPayments() {

    const [selectedLoan, setSelectedLoan] = useState(null);

    const [installments, setInstallments] = useState([]);
    const [summary, setSummary] = useState({
        total_outstanding: 0,
        overdue_installments: 0,
        payments_this_month: 0,
    });

    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedInstallment, setSelectedInstallment] = useState(null);
    const [paymentForm, setPaymentForm] = useState(initialPaymentForm);

    const [selectedFlexibleLoan, setSelectedFlexibleLoan] = useState(null);
    const [showFlexiblePaymentModal, setShowFlexiblePaymentModal] = useState(false);

    const [flexibleLoans, setFlexibleLoans] = useState([]);

    const fetchInstallments = useCallback(async () => {
        try {
            setLoading(true);

            const response = await api.get("/loan-payments");
            const result = response.data;
            console.log("Result : ",result);

            setInstallments(
                Array.isArray(result.fixed_term_loans)
                    ? result.fixed_term_loans
                    : Array.isArray(result.data)
                        ? result.data
                        : []
            );

            setFlexibleLoans(
                Array.isArray(result.flexible_loans)
                    ? result.flexible_loans
                    : []
            );

            if (result.summary) {
                setSummary({
                    total_outstanding: Number(result.summary.total_outstanding || 0),
                    overdue_installments: Number(result.summary.overdue_installments || 0),
                    payments_this_month: Number(result.summary.payments_this_month || 0),
                });
            }
        } catch (error) {
            console.error("Error fetching loan payments:", error);

            Swal.fire(
                "Error",
                error.response?.data?.message ||
                    "Unable to load loan payments.",
                "error"
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchInstallments();
    }, [fetchInstallments]);


    // Declare this FIRST, before groupedLoans
    const getBalance = (installment) => {
        return Math.max(
            0,
            Number(installment.amount_due || 0) -
                Number(installment.amount_paid || 0)
        );
    };

    const groupedLoans = useMemo(() => {
        const groups = {};

        installments.forEach((item) => {
            const loan = item.loan_request;

            if (!loan) return;

            if (!groups[loan.id]) {
                groups[loan.id] = {
                    ...loan,
                    installments: [],
                };
            }

            groups[loan.id].installments.push(item);
        });

        return Object.values(groups)
            .map((loan) => {
                const employee = loan.employee;

                const matchesSearch =
                    getEmployeeName(loan)
                        .toLowerCase()
                        .includes(search.toLowerCase()) ||
                    String(employee?.employee_no || "")
                        .toLowerCase()
                        .includes(search.toLowerCase());

                const matchingInstallments = loan.installments.filter(
                    (item) =>
                        statusFilter === "all" ||
                        item.status === statusFilter
                );

                const totalPaid = loan.installments.reduce(
                    (total, item) =>
                        total + Number(item.amount_paid || 0),
                    0
                );

                const totalDue = loan.installments.reduce(
                    (total, item) =>
                        total + Number(item.amount_due || 0),
                    0
                );

                const outstanding = loan.installments.reduce(
                    (total, item) =>
                        total + getBalance(item),
                    0
                );

                const paidInstallments = loan.installments.filter(
                    (item) => item.status === "paid"
                ).length;

                return {
                    ...loan,
                    matchingInstallments,
                    totalPaid,
                    totalDue,
                    outstanding,
                    paidInstallments,
                    matchesSearch,
                };
            })
            .filter(
                (loan) =>
                    loan.matchesSearch &&
                    loan.matchingInstallments.length > 0
            );
    }, [installments, search, statusFilter]);

    const filteredFlexibleLoans = useMemo(() => {
        return flexibleLoans.filter((loan) => {
            const employee = loan.employee;

            const matchesSearch =
                getEmployeeName(loan)
                    .toLowerCase()
                    .includes(search.toLowerCase()) ||
                String(employee?.employee_no || "")
                    .toLowerCase()
                    .includes(search.toLowerCase());

            return matchesSearch;
        });
    }, [flexibleLoans, search]);

  
    

    const getPaymentSchedule = (type) => {
        const schedules = {
            release_date: "Every month based on release date",
            salary_period_10: "Every 10th of the month",
            salary_period_25: "Every 25th of the month",
        };

        return schedules[type] || "-";
    };

    const openPaymentModal = (installment) => {
        setSelectedInstallment(installment);

        setPaymentForm({
            ...initialPaymentForm,
            amount: getBalance(installment).toFixed(2),
        });

        setShowPaymentModal(true);
    };

    const closePaymentModal = () => {
        if (processing) return;

        setShowPaymentModal(false);
        setSelectedInstallment(null);
        setPaymentForm(initialPaymentForm);
    };

    
    const openFlexiblePaymentModal = (loan) => {
        setSelectedFlexibleLoan(loan);

        const balance =
            Number(loan.outstanding_principal || 0) +
            Number(loan.accrued_interest || 0);

        setPaymentForm({
            ...initialPaymentForm,
            amount: balance.toFixed(2),
        });

        setShowFlexiblePaymentModal(true);
    };

    const closeFlexiblePaymentModal = () => {
        if (processing) return;

        setShowFlexiblePaymentModal(false);
        setSelectedFlexibleLoan(null);
        setPaymentForm(initialPaymentForm);
    };



    const handlePaymentSubmit = async (e) => {
        e.preventDefault();

        if (!selectedInstallment) return;

        const amount = Number(paymentForm.amount);
        const balance = getBalance(selectedInstallment);

        if (!amount || amount <= 0) {
            Swal.fire("Invalid Amount", "Enter a valid payment amount.", "warning");
            return;
        }

        if (amount > balance) {
            Swal.fire(
                "Invalid Amount",
                `Payment cannot exceed the remaining balance of ${formatCurrency(balance)}.`,
                "warning"
            );
            return;
        }

        if (
            paymentForm.payment_method === "online_transfer" &&
            !paymentForm.wallet_provider
        ) {
            Swal.fire(
                "Required",
                "Please select the transfer provider.",
                "warning"
            );
            return;
        }

        try {
            setProcessing(true);

            await api.post("/loan-payments", {
                loan_installment_id: selectedInstallment.id,
                amount,
                payment_date: paymentForm.payment_date,
                payment_method: paymentForm.payment_method,
                wallet_provider:
                    paymentForm.payment_method === "online_transfer"
                        ? paymentForm.wallet_provider
                        : null,
                reference_no: paymentForm.reference_no || null,
                remarks: paymentForm.remarks || null,
            });

            setShowPaymentModal(false);
            setSelectedInstallment(null);
            setSelectedLoan(null);
            setPaymentForm(initialPaymentForm);


            await fetchInstallments();

            Swal.fire({
                icon: "success",
                title: "Payment Recorded",
                text: "Loan repayment has been recorded successfully.",
                timer: 1800,
                showConfirmButton: false,
            });
        } catch (error) {
            console.error("Error recording repayment:", error);

            Swal.fire(
                "Payment Failed",
                error.response?.data?.message ||
                    "Unable to record the repayment.",
                "error"
            );
        } finally {
            setProcessing(false);
        }
    };


    const handleFlexiblePaymentSubmit = async (e) => {
        e.preventDefault();

        if (!selectedFlexibleLoan) return;

        const amount = Number(paymentForm.amount);

        const principal = Number(
            selectedFlexibleLoan.outstanding_principal || 0
        );

        const interest = Number(
            selectedFlexibleLoan.accrued_interest || 0
        );

        const balance = principal + interest;

        if (!amount || amount <= 0) {
            Swal.fire(
                "Invalid Amount",
                "Enter a valid payment amount.",
                "warning"
            );
            return;
        }

        if (amount > balance) {
            Swal.fire(
                "Invalid Amount",
                `Payment cannot exceed the outstanding balance of ${formatCurrency(balance)}.`,
                "warning"
            );
            return;
        }

        if (
            paymentForm.payment_method === "online_transfer" &&
            !paymentForm.wallet_provider
        ) {
            Swal.fire(
                "Required",
                "Please select the transfer provider.",
                "warning"
            );
            return;
        }

        try {
            setProcessing(true);

            await api.post(
                `/loans/${selectedFlexibleLoan.id}/repayments`,
                {
                    amount,
                    payment_date: paymentForm.payment_date,
                    payment_method: paymentForm.payment_method,
                    wallet_provider:
                        paymentForm.payment_method === "online_transfer"
                            ? paymentForm.wallet_provider
                            : null,
                    reference_no: paymentForm.reference_no || null,
                    remarks: paymentForm.remarks || null,
                }
            );

            setShowFlexiblePaymentModal(false);
            setSelectedFlexibleLoan(null);
            setPaymentForm(initialPaymentForm);

            await fetchInstallments();

            Swal.fire({
                icon: "success",
                title: "Payment Recorded",
                text: "Flexible loan repayment has been recorded successfully.",
                timer: 1800,
                showConfirmButton: false,
            });

        } catch (error) {
            console.error("Error recording flexible loan repayment:", error);

            Swal.fire(
                "Payment Failed",
                error.response?.data?.message ||
                    "Unable to record the flexible loan repayment.",
                "error"
            );
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="container-fluid py-3">
            {/* Page Header */}
            <div className="d-flex justify-content-end align-items-center mb-4">
                <div className="d-none">
                    <h4 className="fw-bold mb-1">Loan Payments</h4>
                    <p className="text-muted mb-0">
                        Manage loan installments and record employee repayments.
                    </p>
                </div>

                <button
                    type="button"
                    className="btn btn-outline-success btn-sm"
                    onClick={fetchInstallments}
                    disabled={loading}
                >
                    <i className="fas fa-sync-alt me-2"></i>
                    Refresh
                </button>
            </div>

            {/* Summary Cards */}
            <div className="row g-3 mb-4">
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <div className="d-flex justify-content-between">
                                <div>
                                    <small className="text-muted">
                                        Total Outstanding
                                    </small>
                                    <h4 className="fw-bold mt-2 mb-0">
                                        {formatCurrency(summary.total_outstanding)}
                                    </h4>
                                </div>
                                <div className="text-success fs-3">
                                    <i className="fas fa-wallet"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <div className="d-flex justify-content-between">
                                <div>
                                    <small className="text-muted">
                                        Overdue Installments
                                    </small>
                                    <h4 className="fw-bold mt-2 mb-0">
                                        {summary.overdue_installments}
                                    </h4>
                                </div>
                                <div className="text-danger fs-3">
                                    <i className="fas fa-exclamation-circle"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <div className="d-flex justify-content-between">
                                <div>
                                    <small className="text-muted">
                                        Payments This Month
                                    </small>
                                    <h4 className="fw-bold mt-2 mb-0">
                                        {formatCurrency(summary.payments_this_month)}
                                    </h4>
                                </div>
                                <div className="text-primary fs-3">
                                    <i className="fas fa-money-bill-wave"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Installments Table */}
           
           
    


            {/* Record Payment Modal */}
            {showPaymentModal && selectedInstallment && (
                <div
                    className="modal fade show d-block"
                    tabIndex="-1"
                    style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
                >
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow">
                            <form onSubmit={handlePaymentSubmit}>
                                <div className="modal-header">
                                    <div>
                                        <h5 className="modal-title fw-bold">
                                            Record Loan Payment
                                        </h5>
                                        <small className="text-muted">
                                            Installment #
                                            {selectedInstallment.installment_no}
                                        </small>
                                    </div>

                                    <button
                                        type="button"
                                        className="btn-close"
                                        onClick={closePaymentModal}
                                        disabled={processing}
                                    ></button>
                                </div>

                                <div className="modal-body">
                                    <div className="bg-light rounded p-3 mb-3">
                                        <div className="mb-2">
                                            <small className="text-muted">
                                                Employee
                                            </small>
                                            <div className="fw-semibold">
                                                {getEmployeeName(selectedInstallment.loan_request)}
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-6">
                                                <small className="text-muted">
                                                    Amount Due
                                                </small>
                                                <div className="fw-semibold">
                                                    {formatCurrency(
                                                        selectedInstallment.amount_due
                                                    )}
                                                </div>
                                            </div>

                                            <div className="col-6">
                                                <small className="text-muted">
                                                    Remaining Balance
                                                </small>
                                                <div className="fw-bold text-danger">
                                                    {formatCurrency(
                                                        getBalance(selectedInstallment)
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">
                                            Payment Amount <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            className="form-control"
                                            min="0.01"
                                            max={getBalance(selectedInstallment)}
                                            step="0.01"
                                            value={paymentForm.amount}
                                            onChange={(e) =>
                                                setPaymentForm({
                                                    ...paymentForm,
                                                    amount: e.target.value,
                                                })
                                            }
                                            required
                                        />
                                        <small className="text-muted">
                                            Maximum payment:{" "}
                                            {formatCurrency(
                                                getBalance(selectedInstallment)
                                            )}
                                        </small>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">
                                            Payment Date <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="date"
                                            className="form-control"
                                            value={paymentForm.payment_date}
                                            onChange={(e) =>
                                                setPaymentForm({
                                                    ...paymentForm,
                                                    payment_date: e.target.value,
                                                })
                                            }
                                            required
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label">
                                            Payment Method <span className="text-danger">*</span>
                                        </label>
                                        <select
                                            className="form-select"
                                            value={paymentForm.payment_method}
                                            onChange={(e) =>
                                                setPaymentForm({
                                                    ...paymentForm,
                                                    payment_method: e.target.value,
                                                    wallet_provider: "",
                                                })
                                            }
                                            required
                                        >
                                            <option value="cash">Cash</option>
                                            <option value="online_transfer">
                                                Online Transfer
                                            </option>
                                        </select>
                                    </div>

                                    {paymentForm.payment_method ===
                                        "online_transfer" && (
                                        <>
                                            <div className="mb-3">
                                                <label className="form-label">
                                                    Transfer Provider{" "}
                                                    <span className="text-danger">*</span>
                                                </label>
                                                <select
                                                    className="form-select"
                                                    value={paymentForm.wallet_provider}
                                                    onChange={(e) =>
                                                        setPaymentForm({
                                                            ...paymentForm,
                                                            wallet_provider: e.target.value,
                                                        })
                                                    }
                                                    required
                                                >
                                                    <option value="">
                                                        Select Provider
                                                    </option>
                                                    <option value="Bank Transfer">
                                                        Bank Transfer
                                                    </option>
                                                    <option value="GCash">GCash</option>
                                                    <option value="Maya">Maya</option>
                                                </select>
                                            </div>

                                            <div className="mb-3">
                                                <label className="form-label">
                                                    Reference Number
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    value={paymentForm.reference_no}
                                                    onChange={(e) =>
                                                        setPaymentForm({
                                                            ...paymentForm,
                                                            reference_no: e.target.value,
                                                        })
                                                    }
                                                    placeholder="Enter reference number"
                                                />
                                            </div>
                                        </>
                                    )}

                                    <div className="mb-3">
                                        <label className="form-label">
                                            Remarks
                                        </label>
                                        <textarea
                                            className="form-control"
                                            rows="2"
                                            value={paymentForm.remarks}
                                            onChange={(e) =>
                                                setPaymentForm({
                                                    ...paymentForm,
                                                    remarks: e.target.value,
                                                })
                                            }
                                            placeholder="Optional remarks"
                                        ></textarea>
                                    </div>
                                </div>

                                <div className="modal-footer">
                                    <button
                                        type="button"
                                        className="btn btn-light btn-sm"
                                        onClick={closePaymentModal}
                                        disabled={processing}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="btn btn-success btn-sm"
                                        disabled={processing}
                                    >
                                        {processing ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2"></span>
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <i className="fas fa-save me-2"></i>
                                                Save Payment
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Flexible Loans */}
            <div className="card border-0 shadow-sm mt-4">
                <div className="card-header bg-white py-3">
                    <div>
                        <h6 className="fw-bold mb-0">
                            <i className="fas fa-infinity text-primary me-2"></i>
                            Flexible Loans
                        </h6>
                        <small className="text-muted">
                            Loans without fixed installments. Interest is based on outstanding principal.
                        </small>
                    </div>
                </div>

                <div className="card-body p-0">
                    {loading ? (
                        <div className="text-center py-4">
                            <div className="spinner-border spinner-border-sm text-success"></div>
                        </div>
                    ) : filteredFlexibleLoans.length === 0 ? (
                        <div className="text-center text-muted py-4">
                            No flexible loans found.
                        </div>
                    ) : (
                        <div className="list-group list-group-flush">
                            {filteredFlexibleLoans.map((loan) => {
                                const employee = loan.employee;

                                const principal = Number(
                                    loan.outstanding_principal || 0
                                );

                                const interest = Number(
                                    loan.accrued_interest || 0
                                );

                                const totalOutstanding = Number(
                                    loan.total_outstanding ?? principal + interest
                                );

                                return (
                                    <div
                                        key={loan.id}
                                        className="list-group-item py-3"
                                    >
                                        <div className="row align-items-center g-3">

                                            {/* Employee */}
                                            <div className="col-md-3">
                                                <div className="fw-bold">
                                                    {getEmployeeName(loan)}
                                                </div>
                                                <small className="text-muted">
                                                    {loan.applicant_type === "non_member"
                                                    ? "Non-Member Applicant"
                                                    : employee?.employee_no || "Member"}
                                                    {" "} | Loan #{loan.id}
                                                </small>
                                                <div className="mt-1">
                                                    <span className="badge bg-info text-dark">
                                                        Flexible
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Original Loan Amount */}
                                            <div className="col-md-2">
                                                <small className="text-muted d-block">
                                                    Original Loan
                                                </small>
                                                <span className="fw-semibold">
                                                    {formatCurrency(loan.loan_amount)}
                                                </span>
                                            </div>

                                            {/* Outstanding Principal */}
                                            <div className="col-md-2">
                                                <small className="text-muted d-block">
                                                    Outstanding Principal
                                                </small>
                                                <span className="fw-semibold">
                                                    {formatCurrency(principal)}
                                                </span>
                                            </div>

                                            {/* Accrued Interest */}
                                            <div className="col-md-2">
                                                <small className="text-muted d-block">
                                                    Accrued Interest
                                                </small>
                                                <span className="fw-semibold text-warning">
                                                    {formatCurrency(interest)}
                                                </span>
                                            </div>

                                            {/* Total Outstanding */}
                                            <div className="col-md-2">
                                                <small className="text-muted d-block">
                                                    Total Outstanding
                                                </small>
                                                <span className="fw-bold text-danger">
                                                    {formatCurrency(totalOutstanding)}
                                                </span>
                                            </div>

                                            {/* Next Payment Date */}
                                            <div className="col-md-1">
                                                <small className="text-muted d-block">
                                                    Next Due
                                                </small>
                                                <span className="small fw-semibold">
                                                     {loan.next_payment_date
                                                        ? formatDate(loan.next_payment_date)
                                                        : <span className="text-muted">-</span>}
                                                </span>
                                            </div>

                                        </div>

                                        <div className="border-top mt-3 pt-3">
                                            <div className="row align-items-center g-3">
                                                <div className="col-md-4">
                                                    <small className="text-muted">
                                                        Interest Rate:
                                                    </small>
                                                    <span className="fw-semibold ms-1">
                                                        {loan.interest_rate}% monthly
                                                    </span>
                                                </div>

                                                <div className="col-md-4">
                                                    <small className="text-muted">
                                                        Next Interest Accrual:
                                                    </small>
                                                    <span className="fw-semibold ms-1">
                                                        {formatDate(loan.next_interest_accrual_date)}
                                                    </span>
                                                </div>

                                                <div className="col-md-4 text-md-end">
                                                    <button
                                                        type="button"
                                                        className="btn btn-success btn-sm"
                                                        disabled={totalOutstanding <= 0}
                                                        onClick={() => openFlexiblePaymentModal(loan)}
                                                    >
                                                        <i className="fas fa-money-bill-wave me-2"></i>
                                                        Record Payment
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="card-footer bg-white text-muted small">
                    Showing {filteredFlexibleLoans.length} flexible loan(s)
                </div>
            </div>

            
            {/* Loan Details Modal */}
            {selectedLoan && (
                <div
                    className="modal fade show d-block"
                    tabIndex="-1"
                    role="dialog"
                    aria-modal="true"
                    style={{
                        backgroundColor: "rgba(0,0,0,0.5)",
                        zIndex: 1050,
                    }}
                    onClick={() => setSelectedLoan(null)}
                >
                    <div
                        className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-content border-0 shadow">
                            <div className="modal-header bg-white">
                                <div>
                                    <h5 className="modal-title fw-bold mb-1">
                                        <i className="fas fa-file-invoice-dollar text-success me-2"></i>
                                        Loan Details
                                    </h5>
                                    <small className="text-muted">
                                        {getEmployeeName(selectedLoan)}
                                        {" "} | Loan #{selectedLoan.id}
                                    </small>
                                </div>

                                <button
                                    type="button"
                                    className="btn-close"
                                    onClick={() => setSelectedLoan(null)}
                                ></button>
                            </div>

                            <div className="modal-body bg-light">
                                {/* Loan Details */}
                                
                                <div className="card border-0 shadow-sm mb-3">
                                    <div className="card-header bg-white py-3">
                                        <h6 className="fw-bold mb-0">
                                            <i className="fas fa-info-circle text-success me-2"></i>
                                            Loan Information
                                        </h6>
                                    </div>

                                    <div className="card-body">
                                        <div className="row g-3">
                                            <div className="col-md-4">
                                                <small className="text-muted">Employee</small>
                                                <div className="fw-semibold">
                                                    {getEmployeeName(selectedLoan)}
                                                </div>
                                            </div>

                                            <div className="col-md-4">
                                                <small className="text-muted">Loan Amount</small>
                                                <div className="fw-semibold">
                                                    {formatCurrency(selectedLoan.loan_amount)}
                                                </div>
                                            </div>

                                            <div className="col-md-4">
                                                <small className="text-muted">Loan Term</small>
                                                <div className="fw-semibold">
                                                    {selectedLoan.loan_term} Months
                                                </div>
                                            </div>

                                            <div className="col-md-4">
                                                <small className="text-muted">Interest Rate</small>
                                                <div className="fw-semibold">
                                                    {selectedLoan.interest_rate}% monthly
                                                </div>
                                            </div>

                                            <div className="col-md-4">
                                                <small className="text-muted">Total Interest</small>
                                                <div className="fw-semibold">
                                                    {formatCurrency(selectedLoan.total_interest)}
                                                </div>
                                            </div>

                                            <div className="col-md-4">
                                                <small className="text-muted">Total Payable</small>
                                                <div className="fw-semibold">
                                                    {formatCurrency(selectedLoan.total_payable)}
                                                </div>
                                            </div>

                                            <div className="col-md-6">
                                                <small className="text-muted">Payment Schedule</small>
                                                <div className="fw-semibold">
                                                    {getPaymentSchedule(selectedLoan.payment_schedule_type)}
                                                </div>
                                            </div>

                                            <div className="col-md-6">
                                                <small className="text-muted">Monthly Installment</small>
                                                <div className="fw-semibold">
                                                    {formatCurrency(selectedLoan.monthly_installment)}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>


                                {/* Installment Schedule */}
                                
                                <div className="card border-0 shadow-sm">
                                    <div className="card-header bg-white py-3">
                                        <h6 className="fw-bold mb-0">
                                            <i className="fas fa-calendar-alt text-success me-2"></i>
                                            Installment Schedule
                                        </h6>
                                    </div>

                                    <div className="table-responsive">
                                        <table className="table table-hover align-middle mb-0">
                                            <thead className="table-light">
                                                <tr>
                                                    <th>Installment</th>
                                                    <th>Due Date</th>
                                                    <th className="text-end">Amount Due</th>
                                                    <th className="text-end">Amount Paid</th>
                                                    <th className="text-end">Balance</th>
                                                    <th>Status</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {selectedLoan.matchingInstallments.map((item) => {
                                                    const balance = getBalance(item);

                                                    return (
                                                        <tr key={item.id} className={item.status === "paid" ? "fw-bold" : ""}>
                                                            <td className="fw-semibold">
                                                                #{item.installment_no}
                                                            </td>

                                                            <td>{formatDate(item.due_date)}</td>

                                                            <td className="text-end">
                                                                {formatCurrency(item.amount_due)}
                                                            </td>

                                                            <td className="text-end text-success">
                                                                {formatCurrency(item.amount_paid)}
                                                            </td>

                                                            <td className="text-end fw-semibold">
                                                                {formatCurrency(balance)}
                                                            </td>

                                                            <td>
                                                                <div className="payment-status-tooltip">
                                                                    {(() => {
                                                                        const badge = getStatusBadge(item.status);

                                                                        return (
                                                                            <>
                                                                                <span
                                                                                    className={`badge ${badge.className}`}
                                                                                    onMouseEnter={(e) => {
                                                                                        const rect = e.currentTarget.getBoundingClientRect();
                                                                                        const tooltip = e.currentTarget.nextElementSibling;

                                                                                        if (tooltip) {
                                                                                            tooltip.style.display = "block";
                                                                                            tooltip.style.top = `${rect.top - tooltip.offsetHeight - 8}px`;
                                                                                            tooltip.style.left = `${rect.left + rect.width / 2}px`;
                                                                                        }
                                                                                    }}
                                                                                    onMouseLeave={(e) => {
                                                                                        const tooltip = e.currentTarget.nextElementSibling;
                                                                                        if (tooltip) tooltip.style.display = "none";
                                                                                    }}
                                                                                >
                                                                                    <i className={`${badge.icon} me-1`}></i>
                                                                                    {badge.label}
                                                                                </span>

                                                                                {item.repayments?.length > 0 && (
                                                                                    <div className="payment-tooltip-content">
                                                                                        <div className="fw-bold mb-2">
                                                                                            <i className="fas fa-receipt me-1"></i>
                                                                                            Payment Details
                                                                                        </div>

                                                                                        {item.repayments.map((payment) => (
                                                                                            <div
                                                                                                key={payment.id}
                                                                                                className="payment-tooltip-item"
                                                                                            >
                                                                                                <div>
                                                                                                    <strong>Date:</strong>{" "}
                                                                                                    {formatDate(payment.payment_date)}
                                                                                                </div>

                                                                                                <div>
                                                                                                    <strong>Method:</strong>{" "}
                                                                                                    {payment.payment_method === "online_transfer"
                                                                                                        ? "Online Transfer"
                                                                                                        : "Cash"}
                                                                                                </div>

                                                                                                {payment.wallet_provider && (
                                                                                                    <div>
                                                                                                        <strong>Provider:</strong>{" "}
                                                                                                        {payment.wallet_provider}
                                                                                                    </div>
                                                                                                )}

                                                                                                <div>
                                                                                                    <strong>Amount:</strong>{" "}
                                                                                                    {formatCurrency(payment.amount)}
                                                                                                </div>
                                                                                            </div>
                                                                                        ))}
                                                                                    </div>
                                                                                )}
                                                                            </>
                                                                        );
                                                                    })()}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>

                                    {selectedLoan.matchingInstallments.length === 0 && (
                                        <div className="text-center text-muted py-4">
                                            No installments match the selected status.
                                        </div>
                                    )}

                                    <div className="card-body border-top">
                                        {/* Payment Progress */}
                                        <div className="mb-3">
                                            <div className="d-flex justify-content-between align-items-center mb-2">
                                                <span className="fw-semibold">
                                                    Payment Progress
                                                </span>

                                                <span className="fw-bold text-success">
                                                    {selectedLoan.paidInstallments} of {selectedLoan.installments.length} Paid
                                                </span>
                                            </div>

                                            <div
                                                className="progress"
                                                style={{ height: "12px" }}
                                            >
                                                <div
                                                    className="progress-bar bg-success"
                                                    role="progressbar"
                                                    style={{
                                                        width: `${
                                                            selectedLoan.totalDue > 0
                                                                ? Math.min(
                                                                    100,
                                                                    (selectedLoan.totalPaid / selectedLoan.totalDue) * 100
                                                                )
                                                                : 0
                                                        }%`,
                                                    }}
                                                    aria-valuenow={
                                                        selectedLoan.totalDue > 0
                                                            ? Math.min(
                                                                100,
                                                                (selectedLoan.totalPaid / selectedLoan.totalDue) * 100
                                                            )
                                                            : 0
                                                    }
                                                    aria-valuemin="0"
                                                    aria-valuemax="100"
                                                ></div>
                                            </div>
                                        </div>

                                        {/* Payment Summary */}
                                        <div className="row g-3 mb-3">
                                            <div className="col-md-4">
                                                <small className="text-muted">Total Due</small>
                                                <div className="fw-bold">
                                                    {formatCurrency(selectedLoan.totalDue)}
                                                </div>
                                            </div>

                                            <div className="col-md-4">
                                                <small className="text-muted">Total Paid</small>
                                                <div className="fw-bold text-success">
                                                    {formatCurrency(selectedLoan.totalPaid)}
                                                </div>
                                            </div>

                                            <div className="col-md-4">
                                                <small className="text-muted">Outstanding Balance</small>
                                                <div className="fw-bold text-danger">
                                                    {formatCurrency(selectedLoan.outstanding)}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="d-flex justify-content-end">
                                            <button
                                                type="button"
                                                className="btn btn-success w-100 rounded-pill"
                                                disabled={selectedLoan.outstanding <= 0}
                                                onClick={() => {
                                                    const nextInstallment = selectedLoan.installments.find(
                                                        (item) => getBalance(item) > 0
                                                    );

                                                    if (nextInstallment) {
                                                        openPaymentModal(nextInstallment);
                                                    }
                                                }}
                                            >
                                                <i className="fas fa-money-bill-wave me-2"></i>
                                                Record Payment
                                            </button>
                                        </div>
                                    </div>
                                </div>

                            </div>

                            <div className="modal-footer bg-white">
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    onClick={() => setSelectedLoan(null)}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Flexible Loan Payment Modal */}
            {showFlexiblePaymentModal && selectedFlexibleLoan && (
                <div
                    className="modal fade show d-block"
                    tabIndex="-1"
                    style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1060 }}
                >
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow">
                            <form onSubmit={handleFlexiblePaymentSubmit}>
                                <div className="modal-header">
                                    <div>
                                        <h5 className="modal-title fw-bold">
                                            <i className="fas fa-money-bill-wave text-success me-2"></i>
                                            Record Flexible Loan Payment
                                        </h5>
                                        <small className="text-muted">
                                            Loan #{selectedFlexibleLoan.id}
                                        </small>
                                    </div>

                                    <button
                                        type="button"
                                        className="btn-close"
                                        onClick={closeFlexiblePaymentModal}
                                        disabled={processing}
                                    ></button>
                                </div>

                                <div className="modal-body">
                                    {(() => {
                                        const principal = Number(
                                            selectedFlexibleLoan.outstanding_principal || 0
                                        );

                                        const interest = Number(
                                            selectedFlexibleLoan.accrued_interest || 0
                                        );

                                        const balance = principal + interest;

                                        return (
                                            <>
                                                <div className="bg-light rounded p-3 mb-3">
                                                    <div className="mb-3">
                                                        <small className="text-muted">
                                                            Employee
                                                        </small>
                                                        <div className="fw-semibold">
                                                            {getEmployeeName(
                                                                selectedFlexibleLoan.employee
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="row g-3">
                                                        <div className="col-6">
                                                            <small className="text-muted">
                                                                Outstanding Principal
                                                            </small>
                                                            <div className="fw-semibold">
                                                                {formatCurrency(principal)}
                                                            </div>
                                                        </div>

                                                        <div className="col-6">
                                                            <small className="text-muted">
                                                                Accrued Interest
                                                            </small>
                                                            <div className="fw-semibold text-warning">
                                                                {formatCurrency(interest)}
                                                            </div>
                                                        </div>

                                                        <div className="col-12">
                                                            <hr className="my-1" />
                                                            <small className="text-muted">
                                                                Total Outstanding Balance
                                                            </small>
                                                            <h5 className="fw-bold text-danger mb-0">
                                                                {formatCurrency(balance)}
                                                            </h5>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="mb-3">
                                                    <label className="form-label">
                                                        Payment Amount{" "}
                                                        <span className="text-danger">*</span>
                                                    </label>

                                                    <input
                                                        type="number"
                                                        className="form-control"
                                                        min="0.01"
                                                        max={balance}
                                                        step="0.01"
                                                        value={paymentForm.amount}
                                                        onChange={(e) =>
                                                            setPaymentForm({
                                                                ...paymentForm,
                                                                amount: e.target.value,
                                                            })
                                                        }
                                                        required
                                                    />

                                                    <small className="text-muted">
                                                        Maximum payment:{" "}
                                                        {formatCurrency(balance)}
                                                    </small>
                                                </div>

                                                <div className="mb-3">
                                                    <label className="form-label">
                                                        Payment Date{" "}
                                                        <span className="text-danger">*</span>
                                                    </label>

                                                    <input
                                                        type="date"
                                                        className="form-control"
                                                        value={paymentForm.payment_date}
                                                        onChange={(e) =>
                                                            setPaymentForm({
                                                                ...paymentForm,
                                                                payment_date: e.target.value,
                                                            })
                                                        }
                                                        required
                                                    />
                                                </div>

                                                <div className="mb-3">
                                                    <label className="form-label">
                                                        Payment Method{" "}
                                                        <span className="text-danger">*</span>
                                                    </label>

                                                    <select
                                                        className="form-select"
                                                        value={paymentForm.payment_method}
                                                        onChange={(e) =>
                                                            setPaymentForm({
                                                                ...paymentForm,
                                                                payment_method: e.target.value,
                                                                wallet_provider: "",
                                                            })
                                                        }
                                                        required
                                                    >
                                                        <option value="cash">Cash</option>
                                                        <option value="online_transfer">
                                                            Online Transfer
                                                        </option>
                                                    </select>
                                                </div>

                                                {paymentForm.payment_method ===
                                                    "online_transfer" && (
                                                    <>
                                                        <div className="mb-3">
                                                            <label className="form-label">
                                                                Transfer Provider{" "}
                                                                <span className="text-danger">*</span>
                                                            </label>

                                                            <select
                                                                className="form-select"
                                                                value={paymentForm.wallet_provider}
                                                                onChange={(e) =>
                                                                    setPaymentForm({
                                                                        ...paymentForm,
                                                                        wallet_provider: e.target.value,
                                                                    })
                                                                }
                                                                required
                                                            >
                                                                <option value="">
                                                                    Select Provider
                                                                </option>
                                                                <option value="Bank Transfer">
                                                                    Bank Transfer
                                                                </option>
                                                                <option value="GCash">
                                                                    GCash
                                                                </option>
                                                                <option value="Maya">
                                                                    Maya
                                                                </option>
                                                            </select>
                                                        </div>

                                                        <div className="mb-3">
                                                            <label className="form-label">
                                                                Reference Number
                                                            </label>

                                                            <input
                                                                type="text"
                                                                className="form-control"
                                                                value={paymentForm.reference_no}
                                                                onChange={(e) =>
                                                                    setPaymentForm({
                                                                        ...paymentForm,
                                                                        reference_no: e.target.value,
                                                                    })
                                                                }
                                                                placeholder="Enter reference number"
                                                            />
                                                        </div>
                                                    </>
                                                )}

                                                <div className="mb-3">
                                                    <label className="form-label">
                                                        Remarks
                                                    </label>

                                                    <textarea
                                                        className="form-control"
                                                        rows="2"
                                                        value={paymentForm.remarks}
                                                        onChange={(e) =>
                                                            setPaymentForm({
                                                                ...paymentForm,
                                                                remarks: e.target.value,
                                                            })
                                                        }
                                                        placeholder="Optional remarks"
                                                    ></textarea>
                                                </div>

                                                <div className="alert alert-info py-2 mb-0">
                                                    <small>
                                                        <i className="fas fa-info-circle me-1"></i>
                                                        Payments are automatically allocated
                                                        to accrued interest first, then
                                                        outstanding principal.
                                                    </small>
                                                </div>
                                            </>
                                        );
                                    })()}
                                </div>

                                <div className="modal-footer">
                                    <button
                                        type="button"
                                        className="btn btn-light btn-sm"
                                        onClick={closeFlexiblePaymentModal}
                                        disabled={processing}
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        className="btn btn-success btn-sm"
                                        disabled={processing}
                                    >
                                        {processing ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2"></span>
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <i className="fas fa-save me-2"></i>
                                                Save Payment
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
