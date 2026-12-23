
import { useMemo, useState } from "react";

export default function LoanApplicationModal({
     employee,
    employees = [],
    memberMonthlyInterestRate = 5,
    nonMemberMonthlyInterestRate = 8,
    onClose,
    onSubmit,
    loading = false,
}) {
    
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const [isNonMember, setIsNonMember] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(employee || null);
    const [employeeSearch, setEmployeeSearch] = useState(employee?.full_name || "");
    const [showSuggestions, setShowSuggestions] = useState(false);

    const [form, setForm] = useState({
        applicant_name: employee?.full_name || "",
        contact_number: employee?.contact_number || "",
        loan_amount: "",
        loan_term: "flexible",
        loan_purpose: "",
        payment_schedule_type: "release_date",
    });

    const monthlyInterestRate = isNonMember ? nonMemberMonthlyInterestRate : memberMonthlyInterestRate;

    const filteredEmployees = useMemo(() => {
        const search = employeeSearch.trim().toLowerCase();

        if (!search || isNonMember) return [];

        return employees
            .filter((item) =>
                item.full_name?.toLowerCase().includes(search) ||
                item.employee_no?.toLowerCase().includes(search)
            )
            .slice(0, 10);
    }, [employees, employeeSearch, isNonMember]);

    const handleSelectEmployee = (item) => {
        setSelectedEmployee(item);
        setEmployeeSearch(item.full_name);

        setForm((prev) => ({
            ...prev,
            applicant_name: item.full_name,
            contact_number: item.contact_number || "",
        }));

        setShowSuggestions(false);
        setHighlightedIndex(-1);
        setError("");
    };

    const handleEmployeeKeyDown = (e) => {
        if (isNonMember) return;

        if (e.key === "ArrowDown") {
            e.preventDefault();
            setShowSuggestions(true);

            setHighlightedIndex((prev) =>
                filteredEmployees.length === 0
                    ? -1
                    : prev < filteredEmployees.length - 1
                        ? prev + 1
                        : 0
            );
        }

        if (e.key === "ArrowUp") {
            e.preventDefault();

            setHighlightedIndex((prev) =>
                filteredEmployees.length === 0
                    ? -1
                    : prev > 0
                        ? prev - 1
                        : filteredEmployees.length - 1
            );
        }

        if (e.key === "Enter" && showSuggestions && filteredEmployees.length > 0) {
            e.preventDefault();

            const index = highlightedIndex >= 0 ? highlightedIndex : 0;

            handleSelectEmployee(filteredEmployees[index]);
        }

        if (e.key === "Escape") {
            setShowSuggestions(false);
            setHighlightedIndex(-1);
        }
    };

    const [error, setError] = useState("");

    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
            minimumFractionDigits: 2,
        }).format(Number(amount || 0));

    const computation = useMemo(() => {
        const principal = Number(form.loan_amount) || 0;
        const isFlexible = form.loan_term === "flexible";
        const months = isFlexible ? 0 : Number(form.loan_term);
        const rate = Number(monthlyInterestRate) / 100;

        if (isFlexible) {
            const initialInterest = principal * rate;

            return {
                principal,
                totalInterest: initialInterest,
                totalPayable: principal + initialInterest,
                monthlyInstallment: 0,
            };
        }

        // Flat interest computation for fixed terms
        const totalInterest = principal * rate * months;
        const totalPayable = principal + totalInterest;
        const monthlyInstallment = months > 0
            ? totalPayable / months
            : 0;

        return {
            principal,
            totalInterest,
            totalPayable,
            monthlyInstallment,
        };
    }, [form.loan_amount, form.loan_term, monthlyInterestRate]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));

        setError("");
    };

    const handleSubmit = (e) => {
        e.preventDefault();

       if (!isNonMember && !selectedEmployee) {
            setError("Please select an employee from the employee list.");
            return;
        }

        if (isNonMember && !form.contact_number.trim()) {
            setError("Please enter the applicant's contact number.");
            return;
        }

        if (!form.loan_amount || Number(form.loan_amount) <= 0) {
            setError("Please enter a valid loan amount.");
            return;
        }

        if (!form.loan_purpose.trim()) {
            setError("Please provide the purpose of your loan.");
            return;
        }

         if (!form.payment_schedule_type) {
            setError("Please select a payment schedule preference.");
            return;
        }
        onSubmit({
            applicant_type: isNonMember ? "non_member" : "member",
            employee_id: isNonMember ? null : selectedEmployee.id,
            applicant_name: form.applicant_name.trim(),
            contact_number: form.contact_number.trim(),
            loan_amount: Number(form.loan_amount),
            loan_term: form.loan_term === "flexible"
                ? "flexible"
                : Number(form.loan_term),
            interest_rate: Number(monthlyInterestRate),
            loan_purpose: form.loan_purpose.trim(),
            payment_schedule_type: form.payment_schedule_type,
        });
    };

    return (
        <div
            className="modal d-block"
            tabIndex="-1"
            style={{
                backgroundColor: "rgba(0,0,0,0.5)",
                zIndex: 1055,
            }}
        >
            <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
                <div className="modal-content border-0 shadow">

                    <div className="modal-header text-white"
                        style={{ backgroundColor: "#005F4B" }}>
                        <div>
                            <h5 className="modal-title fw-bold">
                                <i className="fa-solid fa-hand-holding-dollar me-2"></i>
                                Loan Application
                            </h5>
                            <small>
                                Submit a loan request for approval
                            </small>
                        </div>

                        <button
                            type="button"
                            className="btn-close btn-close-white"
                            onClick={onClose}
                            disabled={loading}
                        ></button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="modal-body p-4">

                            {error && (
                                <div className="alert alert-danger py-2">
                                    <i className="fa-solid fa-circle-exclamation me-2"></i>
                                    {error}
                                </div>
                            )}

                            {/* Employee Information */}
                            <h6 className="section-title mb-3 d-none">
                                Employee Information
                            </h6>

                            <div className="card bg-light border-0 mb-4 d-none">
                                <div className="card-body">
                                    <div className="row">
                                        <div className="col-md-6 mb-2">
                                            <small className="text-muted">
                                                Employee Name
                                            </small>
                                            <div className="fw-semibold">
                                                {employee?.full_name || "-"}
                                            </div>
                                        </div>

                                        <div className="col-md-6 mb-2">
                                            <small className="text-muted">
                                                Employee Number
                                            </small>
                                            <div className="fw-semibold">
                                                {employee?.employee_no || "-"}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            {/* Applicant Information */}
                            <div className="form-check mb-3">
                                <input
                                    type="checkbox"
                                    className="form-check-input"
                                    id="isNonMember"
                                    checked={isNonMember}
                                    onChange={(e) => {
                                        const checked = e.target.checked;

                                        setIsNonMember(checked);
                                        setSelectedEmployee(null);
                                        setEmployeeSearch("");

                                        setForm((prev) => ({
                                            ...prev,
                                            applicant_name: "",
                                            contact_number: "",
                                        }));

                                        setShowSuggestions(false);
                                        setError("");
                                    }}
                                />

                                <label className="form-check-label fw-semibold" htmlFor="isNonMember">
                                    Non-Member Applicant
                                </label>
                            </div>

                           <div className="col-md-6 mb-3">
                                <label className="form-label fw-semibold">
                                    Full Name <span className="text-danger">*</span>
                                </label>

                                {isNonMember ? (
                                    <input
                                        type="text"
                                        name="applicant_name"
                                        className="form-control"
                                        placeholder="Enter applicant's full name"
                                        value={form.applicant_name}
                                        onChange={handleChange}
                                        required
                                    />
                                ) : (
                                    <div className="position-relative">
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Search employee name..."
                                            value={employeeSearch}
                                            onChange={(e) => {
                                                const value = e.target.value;

                                                setEmployeeSearch(value);
                                                setSelectedEmployee(null);
                                                setHighlightedIndex(-1);

                                                setForm((prev) => ({
                                                    ...prev,
                                                    applicant_name: "",
                                                    contact_number: "",
                                                }));

                                                setShowSuggestions(true);
                                                setError("");
                                            }}
                                            onFocus={() => setShowSuggestions(true)}
                                            onKeyDown={handleEmployeeKeyDown}
                                            autoComplete="off"
                                            required
                                        />

                                        {showSuggestions && employeeSearch.trim() !== "" && (
                                            <div
                                                className="list-group position-absolute w-100 shadow-sm"
                                                style={{
                                                    zIndex: 1060,
                                                    maxHeight: "250px",
                                                    overflowY: "auto",
                                                }}
                                            >
                                                {filteredEmployees.length > 0 ? (
                                                    filteredEmployees.map((item, index) => (
                                                        <button
                                                            type="button"
                                                            key={item.id}
                                                            className={`list-group-item list-group-item-action ${
                                                                highlightedIndex === index ? "active" : ""
                                                            }`}
                                                            onMouseEnter={() => setHighlightedIndex(index)}
                                                            onMouseDown={(e) => e.preventDefault()}
                                                            onClick={() => handleSelectEmployee(item)}
                                                        >
                                                            <i className="fa-solid fa-user me-2"></i>
                                                            {item.full_name}
                                                        </button>
                                                    ))
                                                ) : (
                                                    <div className="list-group-item text-muted small">
                                                        No matching employees found.
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        <small className="text-muted">
                                            {selectedEmployee
                                                ? `Selected: ${selectedEmployee.full_name}`
                                                : "Search and select an employee from the list."}
                                        </small>
                                    </div>
                                )}
                            </div>

                            {/* Loan Details */}
                            <h6 className="section-title mb-3">
                                Loan Details
                            </h6>

                            <div className="row">
                                <div className="col-md-6 mb-3">
                                    <label className="form-label fw-semibold">
                                        Loan Amount (₱)
                                        <span className="text-danger"> *</span>
                                    </label>

                                    <input
                                        type="number"
                                        name="loan_amount"
                                        className="form-control"
                                        placeholder="Enter requested amount"
                                        min="1"
                                        step="0.01"
                                        value={form.loan_amount}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="col-md-6 mb-3">
                                    <label className="form-label fw-semibold">
                                        Loan Term
                                        <span className="text-danger"> *</span>
                                    </label>

                                    <select
                                        name="loan_term"
                                        className="form-select"
                                        value={form.loan_term}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="flexible">Flexible (No Fixed Term)</option>
                                        <option value="3">3 Months</option>
                                        <option value="6">6 Months</option>
                                        <option value="9">9 Months</option>
                                        <option value="12">12 Months</option>
                                    </select>
                                </div>
                                <div className="col-md-6 mb-3">
                                    <label className="form-label fw-semibold">
                                        Payment Schedule Preference <span className="text-danger">*</span>
                                    </label>

                                    <select
                                        className="form-select form-select-sm"
                                        name="payment_schedule_type"
                                        value={form.payment_schedule_type}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="release_date">
                                            Every month based on loan release date
                                        </option>
                                        <option value="salary_period_10">
                                            Every 10th of the month
                                        </option>
                                        <option value="salary_period_25">
                                            Every 25th of the month
                                        </option>
                                    </select>
                                </div>
                            </div>

                            <div className="mb-3">
                                <label className="form-label fw-semibold">
                                    Loan Purpose
                                    <span className="text-danger"> *</span>
                                </label>

                                <textarea
                                    name="loan_purpose"
                                    className="form-control"
                                    rows="2"
                                    placeholder="Please state the purpose of your loan..."
                                    value={form.loan_purpose}
                                    onChange={handleChange}
                                    maxLength="1000"
                                    required
                                ></textarea>
                            </div>

                            {/* Loan Computation */}
                            <h6 className="section-title mb-3">
                                Loan Computation
                            </h6>

                            <div className="card border mb-3">
                                <div className="card-body">
                                    <div className="d-flex justify-content-between mb-2">
                                        <span className="text-muted">
                                            Monthly Interest Rate
                                        </span>
                                        <strong>
                                            {Number(monthlyInterestRate)}%
                                        </strong>
                                    </div>

                                    <div className="d-flex justify-content-between mb-2">
                                        <span className="text-muted">
                                            Principal Amount
                                        </span>
                                        <strong>
                                            {formatCurrency(computation.principal)}
                                        </strong>
                                    </div>

                                    <div className="d-flex justify-content-between mb-2">
                                        <span className="text-muted">
                                            {form.loan_term === "flexible"
                                                ? "Estimated Initial Interest"
                                                : "Total Interest"}
                                        </span>
                                        <strong>
                                            {formatCurrency(computation.totalInterest)}
                                        </strong>
                                    </div>

                                    <hr />

                                    <div className="d-flex justify-content-between mb-2">
                                        <span className="fw-semibold">
                                            Total Payable
                                        </span>
                                        <strong className="text-success">
                                            {formatCurrency(computation.totalPayable)}
                                        </strong>
                                    </div>

                                    {form.loan_term === "flexible" ? (
                                        <div className="mt-3 p-3 rounded-3"
                                            style={{ background: "#F0F7F4" }}>
                                            <div className="fw-semibold mb-1"
                                                style={{ color: "#005F4B" }}>
                                                <i className="fa-solid fa-calendar-check me-2"></i>
                                                Flexible Repayment
                                            </div>
                                            <small className="text-muted">
                                                No fixed loan term. Initial interest is calculated for one month.
                                                Additional interest accrues monthly after each payment deadline,
                                                based on the remaining principal balance. Payments are allocated
                                                to outstanding interest first, then principal.
                                            </small>
                                        </div>
                                    ) : (
                                        <div className="d-flex justify-content-between align-items-center">
                                            <span className="fw-semibold">
                                                Monthly Installment
                                            </span>
                                            <h5 className="mb-0 fw-bold"
                                                style={{ color: "#005F4B" }}>
                                                {formatCurrency(computation.monthlyInstallment)}
                                            </h5>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <small className="text-muted">
                                <i className="fa-solid fa-circle-info me-1"></i>
                                {form.loan_term === "flexible"
                                    ? "The initial interest shown is an estimate for one month. Subsequent interest will depend on the outstanding principal balance and payment dates."
                                    : "This is an estimated computation using flat monthly interest. Final amounts are subject to loan approval and applicable policies."}
                            </small>
                        </div>

                        <div className="modal-footer">
                            <button
                                type="button"
                                className="btn btn-light border"
                                onClick={onClose}
                                disabled={loading}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="btn text-white"
                                style={{ backgroundColor: "#005F4B" }}
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2"></span>
                                        Submitting...
                                    </>
                                ) : (
                                    <>
                                        <i className="fa-solid fa-paper-plane me-2"></i>
                                        Submit Loan Request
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
