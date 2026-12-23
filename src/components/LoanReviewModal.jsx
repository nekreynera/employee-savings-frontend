import Swal from "sweetalert2";
import { useState } from "react";

export default function LoanReviewModal({
    loan,
    onClose,
    onApprove,
    onReject,
    processing = false,
}) {
    const [remarks, setRemarks] = useState("");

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

        return parsedDate.toLocaleString("en-PH", {
            month: "short",
            day: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const isPending = loan.status === "pending";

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

    const outstandingBalance = Math.max(0, totalPayable - totalPaid);

    const paymentProgress = totalPayable > 0
        ? Math.min(100, (totalPaid / totalPayable) * 100)
        : 0;

    return (
        <div
            className="modal d-block"
            tabIndex="-1"
            style={{
                backgroundColor: "rgba(0,0,0,0.5)",
                zIndex: 1055,
                fontSize: "12px",
            }}
        >
            <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
                <div className="modal-content border-0 shadow">

                    {/* Header */}
                    <div
                        className="modal-header text-white py-2 px-3"
                        style={{ backgroundColor: "#005F4B" }}
                    >
                        <div>
                            <h6 className="modal-title fw-bold mb-0">
                                <i className="fa-solid fa-file-invoice-dollar me-2"></i>
                                Loan Application Details
                            </h6>
                            <small style={{ fontSize: "10px" }}>
                                Review employee loan application
                            </small>
                        </div>

                        <button
                            type="button"
                            className="btn-close btn-close-white"
                            onClick={onClose}
                            disabled={processing}
                        ></button>
                    </div>

                    <div className="modal-body p-3">

                        {/* Status */}
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <div>
                                <small className="text-muted">
                                    Application Reference
                                </small>
                                <div className="fw-bold">
                                    LOAN-{String(loan.id).padStart(5, "0")}
                                </div>
                            </div>

                            <span className={`badge ${
                                loan.status === "pending"
                                    ? "text-bg-warning"
                                    : loan.status === "approved"
                                        ? "text-bg-success"
                                        : loan.status === "rejected"
                                            ? "text-bg-danger"
                                            : "text-bg-secondary"
                            }`}>
                                {loan.status?.toUpperCase()}
                            </span>
                        </div>

                        {/* Employee Information */}
                        <h6 className="fw-bold small mb-2">
                            Borrower Information
                        </h6>

                        <div className="card bg-light border-0 mb-3">
                            <div className="card-body py-2 px-3">
                                <div className="row g-2">

                                    {loan.applicant_type === "non_member" ? (
                                        <>
                                            {/* Non-Member Information */}
                                            <div className="col-md-6">
                                                <small className="text-muted">
                                                    Applicant Name
                                                </small>
                                                <div className="fw-semibold">
                                                    {loan.applicant_name || "-"}
                                                </div>
                                            </div>

                                            <div className="col-md-6">
                                                <small className="text-muted">
                                                    Contact Number
                                                </small>
                                                <div className="fw-semibold">
                                                    {loan.contact_number || "-"}
                                                </div>
                                            </div>

                                            <div className="col-12">
                                                <hr className="my-2" />
                                                <div className="fw-bold small mb-2">
                                                    Co-Maker Information
                                                </div>
                                            </div>

                                            <div className="col-md-6">
                                                <small className="text-muted">
                                                    Co-Maker Name
                                                </small>
                                                <div className="fw-semibold">
                                                    {loan.co_maker_name || "-"}
                                                </div>
                                            </div>

                                            <div className="col-md-6">
                                                <small className="text-muted">
                                                    Co-Maker Contact Number
                                                </small>
                                                <div className="fw-semibold">
                                                    {loan.co_maker_contact_number || "-"}
                                                </div>
                                            </div>

                                            <div className="col-12">
                                                <small className="text-muted">
                                                    Co-Maker Address
                                                </small>
                                                <div className="fw-semibold">
                                                    {loan.co_maker_address || "-"}
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            {/* Member Information */}
                                            <div className="col-md-6">
                                                <small className="text-muted">
                                                    Employee Name
                                                </small>
                                                <div className="fw-semibold">
                                                    {loan.employee?.full_name || "-"}
                                                </div>
                                            </div>

                                            <div className="col-md-6">
                                                <small className="text-muted">
                                                    Employee Number
                                                </small>
                                                <div className="fw-semibold">
                                                    {loan.employee?.employee_no || "-"}
                                                </div>
                                            </div>

                                            <div className="col-md-6">
                                                <small className="text-muted">
                                                    Department
                                                </small>
                                                <div className="fw-semibold">
                                                    {loan.employee?.department || "-"}
                                                </div>
                                            </div>

                                            <div className="col-md-6">
                                                <small className="text-muted">
                                                    Application Date
                                                </small>
                                                <div className="fw-semibold">
                                                    {formatDate(loan.created_at)}
                                                </div>
                                            </div>

                                            <div className="col-12">
                                                <small className="text-muted">
                                                    Total Savings
                                                </small>
                                                <div
                                                    className="fw-bold"
                                                    style={{
                                                        color: "#005F4B",
                                                        fontSize: "15px",
                                                    }}
                                                >
                                                    {currency(
                                                        loan.employee?.total_contributions
                                                    )}
                                                </div>
                                            </div>
                                        </>
                                    )}

                                    {/* Application Date for Non-Members */}
                                    {loan.applicant_type === "non_member" && (
                                        <div className="col-12">
                                            <small className="text-muted">
                                                Application Date
                                            </small>
                                            <div className="fw-semibold">
                                                {formatDate(loan.created_at)}
                                            </div>
                                        </div>
                                    )}

                                </div>
                            </div>
                        </div>

                        {/* Loan Details */}
                        <h6 className="fw-bold small mb-2">
                            Loan Details
                        </h6>

                        <div className="row g-2 mb-3">
                            <div className="col-md-4">
                                <small className="text-muted">
                                    Requested Loan Amount
                                </small>
                                <div className="fw-bold fs-6">
                                    {currency(loan.loan_amount)}
                                </div>
                            </div>

                            <div className="col-md-4">
                                <small className="text-muted">
                                    Loan Term
                                </small>
                                <div className="fw-bold fs-6">
                                    {loan.loan_term
                                        ? `${loan.loan_term} Months`
                                        : <span className="badge bg-info text-dark">Flexible</span>}
                                </div>
                            </div>
                            <div className="col-md-4">
                                <small className="text-muted">
                                    Payment Schedule
                                </small>
                                <div className="fw-semibold">
                                    {loan.payment_schedule_type === "release_date"
                                        ? "Every month based on release date"
                                        : loan.payment_schedule_type === "salary_period_10"
                                            ? "Every 10th of the month"
                                            : loan.payment_schedule_type === "salary_period_25"
                                                ? "Every 25th of the month"
                                                : "-"}
                                </div>
                            </div>

                            <div className="col-12">
                                <small className="text-muted">
                                    Loan Purpose
                                </small>
                                <div className="p-2 bg-light rounded">
                                    {loan.loan_purpose || "-"}
                                </div>
                            </div>
                        </div>

                        {/* Loan Computation */}
                        <h6 className="fw-bold small mb-2">
                            Loan Computation
                        </h6>

                        <div className="card border mb-3">
                            <div className="card-body py-2 px-3">
                                <div className="d-flex justify-content-between mb-2">
                                    <span className="text-muted">Principal Amount</span>
                                    <strong>{currency(loan.loan_amount)}</strong>
                                </div>

                                <div className="d-flex justify-content-between mb-2">
                                    <span className="text-muted">Monthly Interest Rate</span>
                                    <strong>{Number(loan.interest_rate || 0)}%</strong>
                                </div>

                                {loan.loan_term ? (
                                    <>
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-muted">Loan Term</span>
                                            <strong>{loan.loan_term} months</strong>
                                        </div>

                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-muted">Total Interest</span>
                                            <strong>{currency(loan.total_interest)}</strong>
                                        </div>

                                        <hr className="my-2" />

                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="fw-semibold">Total Payable</span>
                                            <strong className="text-success">
                                                {currency(loan.total_payable)}
                                            </strong>
                                        </div>

                                        <div
                                            className="p-2 rounded"
                                            style={{ background: "#e6f1ed" }}
                                        >
                                            <small className="text-muted">
                                                Monthly Installment
                                            </small>
                                            <div
                                                className="fw-bold"
                                                style={{
                                                    color: "#005F4B",
                                                    fontSize: "17px",
                                                }}
                                            >
                                                {currency(loan.monthly_installment)}
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-muted">Estimated Initial Interest</span>
                                            <strong>
                                                {currency(
                                                    Number(loan.loan_amount) *
                                                    Number(loan.interest_rate) / 100
                                                )}
                                            </strong>
                                        </div>

                                        <hr className="my-2" />

                                        <div className="p-2 rounded" style={{ background: "#e6f1ed" }}>
                                            <div className="fw-semibold mb-1" style={{ color: "#005F4B" }}>
                                                <i className="fas fa-calendar-check me-2"></i>
                                                Flexible Repayment
                                            </div>
                                            <small className="text-muted">
                                                No fixed loan term or installment amount.
                                                Initial interest is estimated for one month.
                                                Additional interest accrues monthly after each
                                                payment deadline based on the remaining principal.
                                                Payments are allocated to outstanding interest first,
                                                then principal.
                                            </small>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Payment Progress */}
                        {!isPending && loan.status === "approved" && loan.loan_term !== null && (
                            <>
                                <h6 className="fw-bold small mb-2">
                                    Payment Progress
                                </h6>

                                <div className="card border mb-3">
                                    <div className="card-body p-3">

                                        <div className="d-flex justify-content-between align-items-center mb-2">
                                            <span className="text-muted">
                                                Installments Paid
                                            </span>
                                            <strong className="text-success">
                                                {paidInstallments} of {totalInstallments} Paid
                                            </strong>
                                        </div>

                                        <div
                                            className="progress mb-3"
                                            style={{ height: "10px" }}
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

                                        <div className="text-end small text-muted mb-3">
                                            {paymentProgress.toFixed(1)}% completed
                                        </div>

                                        <div className="row g-3">
                                            <div className="col-md-4">
                                                <small className="text-muted">
                                                    Total Payable
                                                </small>
                                                <div className="fw-bold">
                                                    {currency(totalPayable)}
                                                </div>
                                            </div>

                                            <div className="col-md-4">
                                                <small className="text-muted">
                                                    Total Paid
                                                </small>
                                                <div className="fw-bold text-success">
                                                    {currency(totalPaid)}
                                                </div>
                                            </div>

                                            <div className="col-md-4">
                                                <small className="text-muted">
                                                    Outstanding Balance
                                                </small>
                                                <div className="fw-bold text-danger">
                                                    {currency(outstandingBalance)}
                                                </div>
                                            </div>
                                        </div>

                                    </div>
                                </div>
                            </>
                        )}

                        {/* Review Remarks */}
                        {isPending && (
                            <div className="mb-2">
                                <label className="form-label fw-semibold mb-1">
                                    Review Remarks
                                    <small className="text-muted fw-normal">
                                        {" "}(Optional for approval)
                                    </small>
                                </label>

                                <textarea
                                    className="form-control form-control-sm"
                                    rows="2"
                                    maxLength="1000"
                                    placeholder="Enter approval or rejection remarks..."
                                    value={remarks}
                                    onChange={(e) => setRemarks(e.target.value)}
                                    disabled={processing}
                                ></textarea>
                            </div>
                        )}

                        {!isPending && loan.remarks && (
                            <div className="mb-2">
                                <label className="form-label fw-semibold mb-1">
                                    Review Remarks
                                </label>
                                <div className="p-2 bg-light rounded">
                                    {loan.remarks}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="modal-footer py-2 px-3">
                        <button
                            type="button"
                            className="btn btn-light border btn-sm"
                            onClick={onClose}
                            disabled={processing}
                        >
                            Close
                        </button>

                        {isPending && (
                            <>
                                <button
                                    type="button"
                                    className="btn btn-danger btn-sm"
                                    onClick={() => {
                                        if (!remarks.trim()) {
                                            Swal.fire({
                                                title: "Remarks Required",
                                                text: "Please provide a reason for rejecting this loan application.",
                                                icon: "warning",
                                                confirmButtonColor: "#005F4B",
                                            });
                                            return;
                                        }

                                        onReject(remarks);
                                    }}
                                    disabled={processing}
                                >
                                    <i className="fa-solid fa-xmark me-1"></i>
                                    Reject
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-sm text-white"
                                    style={{ backgroundColor: "#005F4B" }}
                                    onClick={async () => {
                                        if (processing) return;

                                        const result = await Swal.fire({
                                            title: "Approve Loan Application?",
                                            html: `
                                                <div style="font-size:13px;">
                                                    Are you sure you want to approve the loan application of
                                                    <strong>${loan.employee?.full_name || "this employee"}</strong>?
                                                    <br><br>
                                                    Requested Amount:
                                                    <strong>${currency(loan.loan_amount)}</strong>
                                                </div>
                                            `,
                                            icon: "question",
                                            showCancelButton: true,
                                            confirmButtonText: "Yes, Approve",
                                            cancelButtonText: "Cancel",
                                            confirmButtonColor: "#005F4B",
                                            cancelButtonColor: "#6c757d",
                                            reverseButtons: true,
                                            allowOutsideClick: false,
                                        });

                                        if (result.isConfirmed) {
                                            await onApprove(remarks);
                                        }
                                    }}
                                    disabled={processing}
                                >
                                    {processing ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-1"></span>
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fa-solid fa-check me-1"></i>
                                            Approve Application
                                        </>
                                    )}
                                </button>
                            </>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
}
