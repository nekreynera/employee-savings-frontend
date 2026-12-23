


import React, { useEffect, useState,useRef } from "react";
import { Popover } from "bootstrap";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";


function ContributionPopover({ periodData }) {
    const buttonRef = useRef(null);

    const paid = periodData?.paid === true;
    const contributions = periodData?.contributions || [];

    useEffect(() => {
        if (!buttonRef.current) return;

        const content = document.createElement("div");
        content.className = "contribution-popover-content";

        if (contributions.length > 0) {
            contributions.forEach((item, index) => {
                const payment = document.createElement("div");
                payment.className = "payment-detail";

                const amount = new Intl.NumberFormat("en-PH", {
                    style: "currency",
                    currency: "PHP",
                }).format(Number(item.amount));

                payment.innerHTML = `
                    <div class="d-flex align-items-center justify-content-between mb-2">
                        <span class="small fw-semibold text-secondary">
                            PAYMENT ${index + 1}
                        </span>
                        <span class="badge text-bg-success">Posted</span>
                    </div>

                    <div class="payment-amount mb-3"></div>
                    <div class="payment-info"></div>
                `;

                payment.querySelector(".payment-amount").textContent = amount;

                const info = payment.querySelector(".payment-info");

                const rows = [
                    [
                        "Date",
                        item.created_at
                            ? new Date(item.created_at.replace(" ", "T")).toLocaleString("en-PH", {
                                month: "short",
                                day: "2-digit",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                                hour12: true,
                            })
                            : "N/A"
                    ],
                    ["Method", item.payment_method],
                    ["Reference", item.reference_no],
                ];

                rows.forEach(([label, value]) => {
                    const row = document.createElement("div");
                    row.className = "d-flex justify-content-between gap-3 py-1";

                    const labelElement = document.createElement("span");
                    labelElement.className = "text-secondary";
                    labelElement.textContent = label;

                    const valueElement = document.createElement("span");
                    valueElement.className = "text-dark text-end fw-medium";
                    valueElement.textContent = value || "N/A";

                    row.append(labelElement, valueElement);
                    info.appendChild(row);
                });

                // Proof of Contribution
                const proofRow = document.createElement("div");
                proofRow.className =
                    "d-flex justify-content-between align-items-center gap-3 py-1";

                const proofLabel = document.createElement("span");
                proofLabel.className = "text-secondary";
                proofLabel.textContent = "Proof of Contribution";

                const proofBadge = document.createElement("span");

                if (item.hasAttachedFile === true ||
                    item.hasAttachedFile === 1 ||
                    item.hasAttachedFile === "1") {

                    proofBadge.className = "badge text-bg-success";
                    proofBadge.innerHTML =
                        '<i class="fa-solid fa-paperclip me-1"></i> Attached';

                } else {
                    proofBadge.className = "badge text-bg-secondary";
                    proofBadge.textContent = "Not attached";
                }

                proofRow.append(proofLabel, proofBadge);
                info.appendChild(proofRow);

                content.appendChild(payment);
            });
        } else {
            const empty = document.createElement("div");
            empty.className = "text-center py-3";

            const icon = document.createElement("div");
            icon.className = "mb-2 text-secondary";
            icon.innerHTML = '<i class="fa-solid fa-receipt fa-2x"></i>';

            const message = document.createElement("div");
            message.className = "fw-semibold text-secondary";
            message.textContent = "No posted contribution";

            const description = document.createElement("small");
            description.className = "text-muted";
            description.textContent =
                "No payment record found for this period.";

            empty.append(icon, message, description);
            content.appendChild(empty);
        }

        const popover = new Popover(buttonRef.current, {
            title: paid ? "Contribution Details" : "Unpaid Contribution",
            content,
            trigger: "focus",
            placement: "auto",
            container: "body",
            html: true,
            customClass: "contribution-popover",
        });

        return () => popover.dispose();

    }, [contributions, paid]);

    return (
        <button
            ref={buttonRef}
            type="button"
            className={`contribution-indicator ${
                paid ? "paid" : "unpaid"
            }`}
            title={paid ? "View contribution details" : "No contribution"}
            aria-label={
                paid ? "View contribution details" : "Unpaid contribution"
            }
        >
            <i className={`fa-solid ${paid ? "fa-check" : "fa-xmark"}`}></i>
        </button>
    );
}

export default function Employees() {
    const navigate = useNavigate();

    const [pagination, setPagination] = useState({
        current_page: 1,
        last_page: 1,
        per_page: 10,
        total: 0,
    });

    const [employees, setEmployees] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const fetchEmployees = async (page = 1, searchTerm = search) => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/employees", {
                params: {
                    page,
                    search: searchTerm,
                },
            });

            const data = response.data;

            setEmployees(data.data || []);

            setPagination({
                current_page: data.current_page,
                last_page: data.last_page,
                per_page: data.per_page,
                total: data.total,
            });

        } catch (err) {
            setError(
                err.response?.status === 401
                    ? "Please log in to access employee records."
                    : "Unable to retrieve employees."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchEmployees(1, search);
        }, 300);

        return () => clearTimeout(timer);
    }, [search]);

    const currency = (amount) =>
        new Intl.NumberFormat("en-PH", {
            style: "currency",
            currency: "PHP",
        }).format(Number(amount || 0));

    const months = [
        { number: 1, label: "Jan" },
        { number: 2, label: "Feb" },
        { number: 3, label: "Mar" },
        { number: 4, label: "Apr" },
        { number: 5, label: "May" },
        { number: 6, label: "Jun" },
        { number: 7, label: "Jul" },
        { number: 8, label: "Aug" },
        { number: 9, label: "Sep" },
        { number: 10, label: "Oct" },
        { number: 11, label: "Nov" },
        { number: 12, label: "Dec" },
    ];

    const getMonthlyContribution = (employee, month) => {
        const amount = Number(employee.monthly_contributions?.[month] || 0);

        return amount > 0 ? currency(amount) : "-";
    };

    const getPeriodStatus = (employee, month, period) => {
        const periodData =
            employee.monthly_contributions?.[month]?.[period];

        return <ContributionPopover periodData={periodData} />;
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

    const handlePageChange = (page) => {
        if (
            page === "..." ||
            page < 1 ||
            page > pagination.last_page ||
            page === pagination.current_page
        ) {
            return;
        }

        fetchEmployees(page, search);
    };
    return (
        <>
            <div className="d-flex justify-content-end align-items-center mb-4">
                <button
                    className="btn btn-primary-custom btn-sm"
                    onClick={() => navigate("/employees/create")}
                >
                    <i className="fa-solid fa-plus me-2"></i>
                    Add Employee
                </button>
            </div>

            <div className="content-card">
                <div className="row mb-3">
                    <div className="col-md-5">
                        <div className="input-group">
                            <span className="input-group-text bg-white">
                                <i className="fa-solid fa-search text-muted"></i>
                            </span>
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search employee number or name..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="alert alert-warning small">{error}</div>
                )}

                <div className="table-responsive">
                    <table className="table table-hover">
                        <thead>
                            <tr>
                                <th rowSpan="2">Employee No.</th>
                                <th rowSpan="2">Employee Name</th>

                                {months.map((month) => (
                                    <th
                                        key={month.number}
                                        colSpan={2}
                                        className="text-center border-start"
                                    >
                                        {month.label}
                                    </th>
                                ))}

                                <th rowSpan="2">Total Contributions</th>
                                <th rowSpan="2">Status</th>
                                <th rowSpan="2">Action</th>
                            </tr>

                            <tr>
                                {months.map((month) => (
                                    <React.Fragment key={month.number}>
                                        <th className="text-center border-start">1st</th>
                                        <th className="text-center">2nd</th>
                                    </React.Fragment>
                                ))}
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="29" className="text-center py-5">
                                        <div className="spinner-border spinner-border-sm text-success me-2"></div>
                                        Loading employees...
                                    </td>
                                </tr>
                            ) : employees.length ? (
                                employees.map((employee) => (
                                    <tr key={employee.id}>
                                        <td className="fw-semibold">
                                            {employee.employee_no}
                                        </td>

                                        <td>
                                            <div className="fw-semibold">
                                                {employee.full_name}
                                            </div>
                                            <small className="text-muted">
                                                {employee.email || "No email"}
                                            </small>
                                        </td>

                                        {months.map(month => (
                                            <React.Fragment key={month.number}>
                                                {/* First half of the month */}
                                                <td className="text-center border-start">
                                                    <ContributionPopover
                                                        periodData={employee.monthly_contributions?.[month.number]?.[1]}
                                                    />
                                                </td>

                                                {/* Second half of the month */}
                                                <td className="text-center">
                                                    <ContributionPopover
                                                        periodData={employee.monthly_contributions?.[month.number]?.[2]}
                                                    />
                                                </td>
                                            </React.Fragment>
                                        ))}

                                        <td className="text-end fw-semibold text-nowrap">
                                            {currency(employee.total_contributions)}
                                        </td>

                                        <td>
                                            <span className={`badge ${
                                                employee.status === "active"
                                                    ? "text-bg-success"
                                                    : "text-bg-secondary"
                                            }`}>
                                                {employee.status}
                                            </span>
                                        </td>

                                        <td className="text-center">
                                            <button
                                                className="btn btn-sm btn-light"
                                                title="View Profile"
                                                onClick={() =>
                                                    navigate(`/employees/${employee.id}`)
                                                }
                                            >
                                                <i className="fa-solid fa-eye"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="17" className="text-center text-muted py-5">
                                        No employee records found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                {!loading && employees.length > 0 && (
                    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mt-3">
                        <small className="text-muted">
                            Showing{" "}
                            {(pagination.current_page - 1) * pagination.per_page + 1}
                            {" "}to{" "}
                            {Math.min(
                                pagination.current_page * pagination.per_page,
                                pagination.total
                            )}
                            {" "}of {pagination.total} employees
                        </small>

                        <nav>
                            <ul className="pagination pagination-sm mb-0">
                                <li className={`page-item ${
                                    pagination.current_page === 1 ? "disabled" : ""
                                }`}>
                                    <button
                                        className="page-link"
                                        onClick={() =>
                                            handlePageChange(pagination.current_page - 1)
                                        }
                                        disabled={pagination.current_page === 1}
                                    >
                                       &lt;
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

                                <li className={`page-item ${
                                    pagination.current_page === pagination.last_page
                                        ? "disabled"
                                        : ""
                                }`}>
                                    <button
                                        className="page-link"
                                        onClick={() =>
                                            handlePageChange(pagination.current_page + 1)
                                        }
                                        disabled={
                                            pagination.current_page === pagination.last_page
                                        }
                                    >
                                        &gt;
                                    </button>
                                </li>
                            </ul>
                        </nav>
                    </div>
                )}
            </div>
        </>
    );
}
