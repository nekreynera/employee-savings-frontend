
import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";

const PAYMENT_METHODS = [
    { value: "cash", label: "Cash" },
    { value: "online transfer", label: "Online Transfer" },
];

const initialForm = {
    employee_id: "",
    amount: "",
    contribution_date: new Date().toISOString().slice(0, 10),
    payment_method: "cash",
    wallet_provider: "",
    reference_no: "",
};

export default function Contribution() {
    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        per_page: 15,
        total: 0,
    });

    

    const [contributions, setContributions] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [form, setForm] = useState(initialForm);

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState("");
    const [paymentFilter, setPaymentFilter] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [totalCollected, setTotalCollected] = useState(0);

    const fetchEmployees = useCallback(async () => {
        try {
            const response = await api.get("/employees/options");
            const data = response.data;
            
            console.log("Total Employees : ",data);
            setEmployees(
                Array.isArray(data) ? data : data.data || []
            );
        } catch (err) {
            console.error("Error fetching employees:", err);
            setError("Unable to load employees.");
        }
    }, []);

    const fetchContributions = useCallback(async (
        page = 1,
        searchTerm = search
    ) => {
        setLoading(true);

        try {
            const response = await api.get("/contributions", {
                params: {
                    page,
                    search: searchTerm,
                },
            });

            const data = response.data;

            setTotalCollected(Number(data.total_collected || 0));

            setContributions(data.data || []);

            setPagination({
                current_page: data.current_page,
                last_page: data.last_page,
                per_page: data.per_page,
                total: data.total,
            });
        } catch (err) {
            console.error("Error fetching contributions:", err);
            setError("Unable to load contribution records.");
        } finally {
            setLoading(false);
        }
    }, [search]);

    useEffect(() => {
        const delaySearch = setTimeout(() => {
            fetchContributions(1, search);
        }, 400);

        return () => clearTimeout(delaySearch);
    }, [search, fetchContributions]);

    useEffect(() => {
        fetchEmployees();
    }, [fetchEmployees]);

    useEffect(() => {
        if (!success) return;

        const timer = setTimeout(() => {
            setSuccess("");
        }, 4000);

        return () => clearTimeout(timer);
    }, [success]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
            ...(name === "payment_method" && value !== "online transfer"
                ? { wallet_provider: "" }
                : {}),
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (!form.employee_id || !form.amount || !form.contribution_date) {
            setError("Please complete all required fields.");
            return;
        }

        if (Number(form.amount) <= 0) {
            setError("Contribution amount must be greater than zero.");
            return;
        }

        if (
            form.payment_method === "online transfer" &&
            !form.wallet_provider
        ) {
            setError("Please select a transfer provider.");
            return;
        }
        if (
            form.payment_method === "online transfer" &&
            !form.wallet_provider
        ) {
            setError("Please select a transfer provider.");
            return;
        }

        setSaving(true);

        try {
            await api.post("/contributions", {
                employee_id: Number(form.employee_id),
                amount: Number(form.amount),
                contribution_date: form.contribution_date,
                payment_method: form.payment_method,
                wallet_provider:
                    form.payment_method === "online transfer"
                        ? form.wallet_provider
                        : null,
                reference_no: form.reference_no || null,
            });

            setSuccess("Contribution successfully recorded.");
            // Reset all form fields to their initial values
            setForm({
                employee_id: "",
                amount: "",
                contribution_date: new Date().toISOString().slice(0, 10),
                payment_method: "cash",
                wallet_provider: "",
                reference_no: "",
            });

            await fetchContributions(1, search);
        }catch (err) {
            console.error("Contribution submission failed.");

            console.log("HTTP Status:", err.response?.status);
            console.log("Laravel Response:", err.response?.data);
            console.log("Submitted Payload:", err.config?.data);

            const responseData = err.response?.data;

            if (responseData?.errors) {
                const messages = Object.entries(responseData.errors)
                    .map(([field, errors]) =>
                        `${field}: ${errors.join(", ")}`
                    );

                setError(messages.join(" | "));
            } else {
                setError(
                    responseData?.message ||
                    err.message ||
                    "Failed to record contribution."
                );
            }
        } 
        
        finally {
            setSaving(false);
        }
    };

    const filteredContributions = contributions;



    const formatCurrency = (amount) =>
        new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
        }).format(Number(amount || 0));

    const formatDate = (date) =>
        date
            ? new Date(`${date}`.slice(0, 10) + "T00:00:00").toLocaleDateString(
                  "en-PH",
                  {
                      month: "short",
                      day: "2-digit",
                      year: "numeric",
                  }
              )
            : "-";

    const getEmployeeName = (employee) => {
        if (!employee) return "Unknown Employee";

        return [
            employee.first_name,
            employee.middle_name,
            employee.last_name,
            employee.suffix,
        ]
            .filter(Boolean)
            .join(" ");
    };

    const getPageNumbers = () => {
        const current = pagination.current_page;
        const last = pagination.last_page;

        if (last <= 6) {
            return Array.from({ length: last }, (_, i) => i + 1);
        }

        if (current <= 3) {
            return [1, 2, 3, "...", last - 2, last - 1, last];
        }

        if (current >= last - 2) {
            return [1, 2, 3, "...", last - 2, last - 1, last];
        }

        return [
            1,
            2,
            3,
            "...",
            last - 2,
            last - 1,
            last,
        ];
    };

    return (      

        
        <div className="container-fluid py-3">

            {success && (
                <div
                    className="toast show align-items-center text-bg-success border-0 position-fixed top-0 end-0 m-4"
                    role="alert"
                    aria-live="assertive"
                    aria-atomic="true"
                    style={{ zIndex: 9999, minWidth: "300px" }}
                >
                    <div className="d-flex">
                        <div className="toast-body">
                            <i className="fas fa-check-circle me-2"></i>
                            {success}
                        </div>

                        <button
                            type="button"
                            className="btn-close btn-close-white me-2 m-auto"
                            onClick={() => setSuccess("")}
                            aria-label="Close"
                        ></button>
                    </div>
                </div>
            )}
            <div className="d-flex justify-content-end align-items-center mb-4">
                <div className="d-none">
                    <h4 className="fw-bold mb-1">Employee Contributions</h4>
                    <p className="text-muted mb-0">
                        Record and monitor individual employee savings
                        contributions.
                    </p>
                </div>

                <button
                    className="btn btn-success btn-sm"
                    onClick={fetchContributions}
                    disabled={loading}
                >
                    <i className="fas fa-sync-alt me-2"></i>
                    Refresh
                </button>
            </div>

            {error && (
                <div className="alert alert-danger alert-dismissible">
                    {error}
                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => setError("")}
                    ></button>
                </div>
            )}

            {/* {success && (
                <div className="alert alert-success alert-dismissible">
                    {success}
                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => setSuccess("")}
                    ></button>
                </div>
            )} */}

            
            {/* Summary */}
            <div className="row g-3 mb-4">
                {/* Total Contributions Recorded */}
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <div className="text-muted small mb-2">
                                Total Contributions Recorded
                            </div>

                            {loading ? (
                                <div className="placeholder-glow">
                                    <span
                                        className="placeholder col-7 rounded"
                                        style={{ height: "28px" }}
                                    ></span>
                                </div>
                            ) : (
                                <h4 className="fw-bold text-success mb-0">
                                    {formatCurrency(totalCollected)}
                                </h4>
                            )}
                        </div>
                    </div>
                </div>

                {/* Contribution Transactions */}
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <div className="text-muted small mb-2">
                                Contribution Transactions
                            </div>

                            {loading ? (
                                <div className="placeholder-glow">
                                    <span
                                        className="placeholder col-5 rounded"
                                        style={{ height: "28px" }}
                                    ></span>
                                </div>
                            ) : (
                                <h4 className="fw-bold mb-0">
                                    {pagination.total.toLocaleString("en-PH")}
                                </h4>
                            )}
                        </div>
                    </div>
                </div>

                {/* Active Employees */}
                <div className="col-md-4">
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body">
                            <div className="text-muted small mb-2">
                                Active Employees
                            </div>

                            {loading ? (
                                <div className="placeholder-glow">
                                    <span
                                        className="placeholder col-5 rounded"
                                        style={{ height: "28px" }}
                                    ></span>
                                </div>
                            ) : (
                                <h4 className="fw-bold mb-0">
                                    {employees.filter(
                                        (employee) => employee.status === "active"
                                    ).length.toLocaleString("en-PH")}
                                </h4>
                            )}
                        </div>
                    </div>
                </div>
            </div>


            <div className="row g-4">
                {/* Record Contribution */}
                <div className="col-lg-4">
                    <div className="card border-0 shadow-sm">
                        <div className="card-header bg-white py-3">
                            <h6 className="fw-bold mb-0">
                                <i className="fas fa-plus-circle me-2 text-success"></i>
                                Record Contribution
                            </h6>
                        </div>

                        <div className="card-body">
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label className="form-label fw-semibold">
                                        Employee <span className="text-danger">*</span>
                                    </label>

                                    <select
                                        name="employee_id"
                                        className="form-select"
                                        value={form.employee_id}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="">
                                            Select employee
                                        </option>

                                        {employees
                                            .filter(
                                                (employee) =>
                                                    employee.status === "active"
                                            )
                                            .map((employee) => (
                                                <option
                                                    key={employee.id}
                                                    value={employee.id}
                                                >
                                                    {employee.employee_no} -{" "}
                                                    {getEmployeeName(employee)}
                                                </option>
                                            ))}
                                    </select>
                                </div>

                                <div className="row">
                                    <div className="col-md-6 mb-3">
                                        <label className="form-label fw-semibold">
                                            Savings Amount (₱){" "}
                                            <span className="text-danger">*</span>
                                        </label>

                                        <input
                                            type="number"
                                            name="amount"
                                            className="form-control"
                                            min="0.01"
                                            step="0.01"
                                            value={form.amount}
                                            onChange={handleChange}
                                            placeholder="Enter amount"
                                            required
                                        />
                                    </div>

                                    <div className="col-md-6 mb-3">
                                        <label className="form-label fw-semibold">
                                            Contribution Date{" "}
                                            <span className="text-danger">*</span>
                                        </label>

                                        <input
                                            type="date"
                                            name="contribution_date"
                                            className="form-control"
                                            value={form.contribution_date}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label fw-semibold">
                                        Payment Method{" "}
                                        <span className="text-danger">*</span>
                                    </label>

                                    <select
                                        name="payment_method"
                                        className="form-select"
                                        value={form.payment_method}
                                        onChange={handleChange}
                                        required
                                    >
                                        {PAYMENT_METHODS.map((method) => (
                                            <option
                                                key={method.value}
                                                value={method.value}
                                            >
                                                {method.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>


                                {form.payment_method === "online transfer" && (
                                    <>
                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">
                                                Transfer Provider <span className="text-danger">*</span>
                                            </label>

                                            <select
                                                name="wallet_provider"
                                                className="form-select"
                                                value={form.wallet_provider}
                                                onChange={handleChange}
                                                required
                                            >
                                                <option value="">Select provider</option>
                                                <option value="Bank Transfer">Bank Transfer</option>
                                                <option value="GCash">GCash</option>
                                                <option value="Maya">Maya</option>
                                            </select>
                                        </div>

                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">
                                                Proof of Transfer <span className="text-danger">*</span>
                                            </label>

                                            <input
                                                type="file"
                                                name="proof_of_transfer"
                                                className="form-control"
                                                accept="image/*,.pdf"
                                                onChange={(e) =>
                                                    setForm((prev) => ({
                                                        ...prev,
                                                        proof_of_transfer: e.target.files[0] || null,
                                                    }))
                                                }
                                                required
                                            />

                                            <small className="text-muted">
                                                Upload a screenshot, image, or PDF of the transfer receipt.
                                            </small>
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label fw-semibold">
                                                Reference Number
                                            </label>

                                            <input
                                                type="text"
                                                name="reference_no"
                                                className="form-control"
                                                value={form.reference_no}
                                                onChange={handleChange}
                                                placeholder="Optional reference number"
                                            />
                                        </div>
                                    </>
                                )}

                                

                                <button
                                    type="submit"
                                    className="btn btn-success w-100"
                                    disabled={saving}
                                >
                                    {saving ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fas fa-save me-2"></i>
                                            Record Contribution
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Contribution Records */}
                <div className="col-lg-8">
                    <div className="card border-0 shadow-sm">
                        <div className="card-header bg-white py-3">
                            <h6 className="fw-bold mb-0">
                                Contribution Records
                            </h6>
                            <div className="d-flex justify-content-between align-items-center mt-3 flex-wrap gap-2">
                                <small className="text-muted">
                                    Showing{" "}
                                    {pagination.total === 0
                                        ? 0
                                        : (pagination.current_page - 1) * pagination.per_page + 1}
                                    {" - "}
                                    {Math.min(
                                        pagination.current_page * pagination.per_page,
                                        pagination.total
                                    )}{" "}
                                    of {pagination.total} records
                                </small>

                                <nav>
                                    <ul className="pagination pagination-sm mb-0">
                                        {/* Previous */}
                                        <li
                                            className={`page-item ${
                                                pagination.current_page === 1 ? "disabled" : ""
                                            }`}
                                        >
                                            <button
                                                className="page-link"
                                                disabled={pagination.current_page === 1 || loading}
                                                onClick={() =>
                                                    fetchContributions(pagination.current_page - 1)
                                                }
                                            >
                                                &lt;
                                            </button>
                                        </li>

                                        {/* Page numbers */}
                                        {getPageNumbers().map((page, index) => (
                                            <li
                                                key={`${page}-${index}`}
                                                className={`page-item ${
                                                    page === pagination.current_page ? "active" : ""
                                                } ${page === "..." ? "disabled" : ""}`}
                                            >
                                                {page === "..." ? (
                                                    <span className="page-link">...</span>
                                                ) : (
                                                    <button
                                                        className="page-link"
                                                        disabled={loading}
                                                        onClick={() => fetchContributions(page)}
                                                    >
                                                        {page}
                                                    </button>
                                                )}
                                            </li>
                                        ))}

                                        {/* Next */}
                                        <li
                                            className={`page-item ${
                                                pagination.current_page === pagination.last_page
                                                    ? "disabled"
                                                    : ""
                                            }`}
                                        >
                                            <button
                                                className="page-link"
                                                disabled={
                                                    pagination.current_page === pagination.last_page ||
                                                    loading
                                                }
                                                onClick={() =>
                                                    fetchContributions(pagination.current_page + 1)
                                                }
                                            >
                                                &gt;
                                            </button>
                                        </li>
                                    </ul>
                                </nav>
                            </div>
                        </div>

                        <div className="card-body">
                            <div className="row g-2 mb-3">
                                <div className="col-md-7">
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Search employee or reference number..."
                                        value={search}
                                        onChange={(e) =>
                                            setSearch(e.target.value)
                                        }
                                    />
                                </div>

                                <div className="col-md-5">
                                    <select
                                        className="form-select"
                                        value={paymentFilter}
                                        onChange={(e) =>
                                            setPaymentFilter(e.target.value)
                                        }
                                    >
                                        <option value="">
                                            All Payment Methods
                                        </option>
                                        {PAYMENT_METHODS.map((method) => (
                                            <option
                                                key={method.value}
                                                value={method.value}
                                            >
                                                {method.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="table-responsive">
                                <table className="table table-hover align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Date</th>
                                            <th>Employee</th>
                                            <th>Payment Method</th>
                                            <th>Reference</th>
                                            <th className="text-end">Amount</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {loading ? (
                                            <tr>
                                                <td
                                                    colSpan="6"
                                                    className="text-center py-4"
                                                >
                                                    <div className="spinner-border spinner-border-sm text-success me-2"></div>
                                                    Loading contributions...
                                                </td>
                                            </tr>
                                        ) : filteredContributions.length === 0 ? (
                                            <tr>
                                                <td
                                                    colSpan="6"
                                                    className="text-center text-muted py-4"
                                                >
                                                    No contribution records found.
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredContributions.map((item) => (
                                                <tr key={item.id}>
                                                    <td>
                                                        {formatDate(
                                                            item.contribution_date
                                                        )}
                                                    </td>
                                                    <td>
                                                        <div className="fw-semibold">
                                                            {getEmployeeName(
                                                                item.employee
                                                            )}
                                                        </div>
                                                        <small className="text-muted">
                                                            {item.employee?.employee_no ||
                                                                "-"}
                                                        </small>
                                                    </td>
                                                    <td>
                                                        {PAYMENT_METHODS.find(
                                                            (method) =>
                                                                method.value ===
                                                                item.payment_method
                                                        )?.label ||
                                                            item.payment_method ||
                                                            "-"}
                                                        {item.wallet_provider && (
                                                            <div className="small text-muted">
                                                                {item.wallet_provider}
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td>
                                                        {item.reference_no || "-"}
                                                    </td>
                                                    <td className="text-end fw-semibold">
                                                        {formatCurrency(
                                                            item.amount
                                                        )}
                                                    </td>
                                                    <td>
                                                        <span
                                                            className={`badge ${
                                                                item.status ===
                                                                "posted"
                                                                    ? "bg-success"
                                                                    : item.status ===
                                                                      "pending"
                                                                    ? "bg-warning text-dark"
                                                                    : "bg-secondary"
                                                            }`}
                                                        >
                                                            {item.status || "-"}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                            

                            <div className="text-muted small">
                                Showing {filteredContributions.length} of{" "}
                                {contributions.length} records
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
