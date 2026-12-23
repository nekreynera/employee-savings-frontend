import { useEffect, useMemo, useState } from "react";

/**
 * FlexibleLoanPaymentModal
 *
 * Props:
 * - loan: selected flexible loan record
 * - accruedInterest: frontend-computed accrued interest (optional)
 * - onClose: closes the modal
 * - onSubmit: async callback receiving (paymentData, loan)
 * - processing: disables controls while the parent saves the payment
 * - formatCurrency: optional currency formatter
 * - getEmployeeName: optional employee-name formatter
 */
export default function FlexibleLoanPaymentModal({
    loan,
    accruedInterest = null,
    onClose,
    onSubmit,
    processing = false,
    formatCurrency = (amount) =>
        new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
        }).format(Number(amount || 0)),
    }) {

    
    
    const getEmployeeName = (selectedLoan) => {
        if (selectedLoan?.applicant_type === "non_member") {
            return selectedLoan?.applicant_name || "N/A";
        }

        return (
            selectedLoan?.borrower_name ||
            selectedLoan?.employee?.full_name ||
            "N/A"
        );
    };
   
    const getLocalDate = () => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    const initialForm = () => ({
        amount: "",
        payment_type: "both",
        payment_date: getLocalDate(),
        payment_method: "cash",
        wallet_provider: "",
        reference_no: "",
        remarks: "",
    });

    const [form, setForm] = useState(initialForm);
    const [formError, setFormError] = useState("");

    useEffect(() => {
        setForm(initialForm());
        setFormError("");
    }, [loan?.id]);

    const principal = Number(
        loan?.outstanding_principal ?? loan?.loan_amount ?? 0
    );

    const interest = Number(
        accruedInterest ?? loan?.accrued_interest ?? 0
    );

    const totalOutstanding = Math.max(0, principal + interest);

    const paymentAmount = Number(form.amount || 0);

    const allocation = useMemo(() => {
        const amount = Math.max(0, paymentAmount);

        let interestPayment = 0;
        let principalPayment = 0;

        switch (form.payment_type) {
            case "interest_only":
                interestPayment = Math.min(amount, interest);
                break;

            case "principal_only":
                principalPayment = Math.min(amount, principal);
                break;

            case "both":
            default:
                interestPayment = Math.min(amount, interest);
                principalPayment = Math.min(
                    Math.max(0, amount - interestPayment),
                    principal
                );
                break;
        }

        return {
            interestPayment,
            principalPayment,
            remainingInterest: Math.max(0, interest - interestPayment),
            remainingPrincipal: Math.max(0, principal - principalPayment),
        };
    }, [paymentAmount, form.payment_type, interest, principal]);

    const maximumPayment =
        form.payment_type === "interest_only"
            ? interest
            : form.payment_type === "principal_only"
                ? principal
                : totalOutstanding;

    const updateField = (field, value) => {
        setForm((current) => ({
            ...current,
            [field]: value,
        }));
    };




    const handleSubmit = async (event) => {
            event.preventDefault();
            setFormError("");

            const amount = Number(form.amount);
            const roundedAmount = Number(amount.toFixed(2));

            // Validate payment amount
            if (!Number.isFinite(amount) || roundedAmount <= 0) {
                setFormError("Enter a valid payment amount.");
                return;
            }

            // Validate allocation type
            if (!["interest_only", "principal_only", "both"].includes(form.payment_type)) {
                setFormError("Please select a valid payment allocation.");
                return;
            }

            // Validate maximum payment based on allocation type
            if (roundedAmount > maximumPayment + 0.000001) {
                setFormError(
                    `Payment cannot exceed ${formatCurrency(maximumPayment)} for this allocation type.`
                );
                return;
            }

            // Validate online transfer provider
            if (
                form.payment_method === "online_transfer" &&
                !form.wallet_provider
            ) {
                setFormError("Please select a transfer provider.");
                return;
            }

            try {
                await onSubmit(
                    {
                        ...form,
                        amount: roundedAmount,
                    },
                    loan
                );
            } catch (error) {
                // Keep the modal open if saving fails.
                setFormError(
                    error?.response?.data?.message ||
                        error?.message ||
                        "Unable to save the payment. Please try again."
                );
            }
        };

    if (!loan) {
        return null;
    }

    return (
        <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            aria-modal="true"
            style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        >
            <div className="modal-dialog modal-dialog-centered modal-xl">
                <div className="modal-content border-0 shadow">
                    <form onSubmit={handleSubmit}>
                        <div className="modal-header">
                            <div>
                                <h5 className="modal-title fw-bold">
                                    Record Flexible Loan Payment
                                </h5>
                                <small className="text-muted">
                                    LOAN-{String(loan.id).padStart(5, "0")}
                                </small>
                            </div>

                            <button
                                type="button"
                                className="btn-close"
                                onClick={onClose}
                                disabled={processing}
                                aria-label="Close"
                            />
                        </div>

                        <div
                            className="modal-body"
                            style={{ maxHeight: "70vh", overflowY: "auto" }}
                        >
                            <div className="bg-light rounded p-3 mb-3">

                                <div className="mb-3">
                                    <small className="text-muted">
                                        Borrower Name
                                    </small>
                                    <div className="fw-semibold">
                                        {getEmployeeName(loan)}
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
                                        <small className="text-muted">
                                            Total Outstanding
                                        </small>
                                        <div className="fw-bold text-danger fs-5">
                                            {formatCurrency(totalOutstanding)}
                                        </div>
                                    </div>
                                </div>
                            </div>


                            {formError && (
                                <div className="alert alert-danger py-2" role="alert">
                                    {formError}
                                </div>
                            )}

                            <div className="row g-2 mb-3">
                                
                                <div className="col-6">
                                     <label className="form-label">
                                        Payment Allocation <span className="text-danger">*</span>
                                    </label>

                                    <select
                                        className="form-select"
                                        value={form.payment_type}
                                        onChange={(event) =>
                                            updateField("payment_type", event.target.value)
                                        }
                                        required
                                    >
                                        <option value="interest_only">Interest Only</option>
                                        <option value="principal_only">Principal Only</option>
                                        <option value="both">Interest and Principal</option>
                                    </select>

                                    <small className="text-muted">
                                        {form.payment_type === "interest_only" &&
                                            "Payment will be applied only to accrued interest."}

                                        {form.payment_type === "principal_only" &&
                                            "Payment will be applied only to principal. Unpaid interest will remain outstanding."}

                                        {form.payment_type === "both" &&
                                            "Payment will settle accrued interest first, then reduce principal."}
                                    </small>

                                    <div className="border rounded p-3 mb-3">
                                        <div className="fw-semibold mb-2">
                                            Payment Allocation Preview
                                        </div>

                                        <div className="d-flex justify-content-between mb-2">
                                            <span className="text-muted">Payment Amount</span>
                                            <strong>{formatCurrency(paymentAmount)}</strong>
                                        </div>

                                        <div className="d-flex justify-content-between mb-2">
                                            <span>Applied to Interest</span>
                                            <strong className="text-warning">
                                                {formatCurrency(allocation.interestPayment)}
                                            </strong>
                                        </div>

                                        <div className="d-flex justify-content-between mb-2">
                                            <span>Applied to Principal</span>
                                            <strong className="text-success">
                                                {formatCurrency(allocation.principalPayment)}
                                            </strong>
                                        </div>

                                        <hr />

                                        <div className="d-flex justify-content-between mb-2">
                                            <span>Remaining Interest</span>
                                            <strong>
                                                {formatCurrency(allocation.remainingInterest)}
                                            </strong>
                                        </div>

                                        <div className="d-flex justify-content-between">
                                            <span>Remaining Principal</span>
                                            <strong>
                                                {formatCurrency(allocation.remainingPrincipal)}
                                            </strong>
                                        </div>
                                    </div>
                                </div>
                                <div className="col-6">
                                    <label className="form-label mb-1">
                                        Payment Amount <span className="text-danger">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        min="0.01"
                                        max={maximumPayment}
                                        step="0.01"
                                        value={form.amount}
                                        onChange={(event) =>
                                            updateField("amount", event.target.value)
                                        }
                                        required
                                    />
                                    <small className="text-muted">
                                        Maximum: {formatCurrency(maximumPayment)}
                                    </small>
                                </div>

                                                                
                                <div className="col-6">
                                    <label className="form-label mb-1">Interest Payment</label>
                                    <input
                                        type="number"
                                        className="form-control bg-light"
                                        value={allocation.interestPayment.toFixed(2)}
                                        readOnly
                                    />
                                </div>

                                <div className="col-6">
                                    <label className="form-label mb-1">Principal Payment</label>
                                    <input
                                        type="number"
                                        className="form-control bg-light"
                                        value={allocation.principalPayment.toFixed(2)}
                                        readOnly
                                    />
                                </div>

                            </div>

                            <div className="row g-2 mb-3">
                                <div className="col-6">
                                    <label className="form-label mb-1">
                                        Payment Date <span className="text-danger">*</span>
                                    </label>
                                    <input
                                        type="date"
                                        className="form-control"
                                        value={form.payment_date}
                                        max={getLocalDate()}
                                        onChange={(event) =>
                                            updateField("payment_date", event.target.value)
                                        }
                                        required
                                    />
                                </div>

                                <div className="col-6">
                                    <label className="form-label mb-1">
                                        Payment Method <span className="text-danger">*</span>
                                    </label>
                                    <select
                                        className="form-select"
                                        value={form.payment_method}
                                        onChange={(event) =>
                                            setForm((current) => ({
                                                ...current,
                                                payment_method: event.target.value,
                                                wallet_provider: "",
                                                reference_no: "",
                                            }))
                                        }
                                        required
                                    >
                                        <option value="cash">Cash</option>
                                        <option value="online_transfer">Online Transfer</option>
                                    </select>
                                </div>
                            </div>

                            {form.payment_method === "online_transfer" && (
                                <>
                                    <div className="mb-3">
                                        <label className="form-label">
                                            Transfer Provider{" "}
                                            <span className="text-danger">*</span>
                                        </label>
                                        <select
                                            className="form-select"
                                            value={form.wallet_provider}
                                            onChange={(event) =>
                                                updateField(
                                                    "wallet_provider",
                                                    event.target.value
                                                )
                                            }
                                            required
                                        >
                                            <option value="">Select Provider</option>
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
                                            value={form.reference_no}
                                            onChange={(event) =>
                                                updateField(
                                                    "reference_no",
                                                    event.target.value
                                                )
                                            }
                                            placeholder="Enter reference number"
                                        />
                                    </div>
                                </>
                            )}

                            <div className="mb-3">
                                <label className="form-label">Remarks</label>
                                <textarea
                                    className="form-control"
                                    rows="2"
                                    value={form.remarks}
                                    onChange={(event) =>
                                        updateField("remarks", event.target.value)
                                    }
                                    placeholder="Optional remarks"
                                />
                            </div>

                            <small className="text-muted">
                                {form.payment_type === "interest_only" &&
                                    "Your payment will reduce accrued interest only. Principal will remain unchanged."}

                                {form.payment_type === "principal_only" &&
                                    "Your payment will reduce principal only. Any unpaid interest will remain outstanding."}

                                {form.payment_type === "both" &&
                                    "Your payment will settle accrued interest first. Any remaining amount will reduce principal."}
                            </small>
                        </div>

                        <div className="modal-footer">
                            <button
                                type="button"
                                className="btn btn-light btn-sm"
                                onClick={onClose}
                                disabled={processing}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="btn btn-success btn-sm"
                                disabled={processing || totalOutstanding <= 0}
                            >
                                {processing ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <i className="fa-solid fa-save me-2" />
                                        Save Payment
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
