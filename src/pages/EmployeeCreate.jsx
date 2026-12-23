
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Swal from "sweetalert2";
import api from "../api/axios";

const initialForm = {
    employee_no: "",
    first_name: "",
    middle_name: "",
    last_name: "",
    suffix: "",
    email: "",
    contact_number: "",
    department: "",
    position: "",
    date_hired: "",
    contribution_amount: "",
    status: "active",
};

export default function EmployeeCreate() {
    const navigate = useNavigate();

    const [form, setForm] = useState(initialForm);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));

        if (errors[name]) {
            setErrors((prev) => ({
                ...prev,
                [name]: "",
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setErrors({});

        try {
            const response = await api.post("/employees", {
                ...form,
                contribution_amount: Number(form.contribution_amount),
            });

            await Swal.fire({
                toast: true,
                position: "top-end",
                icon: "success",
                title: response.data.message || "Employee added successfully.",
                showConfirmButton: false,
                timer: 3000,
                timerProgressBar: true,
            });

            navigate("/employees");

        } catch (error) {
            if (error.response?.status === 422) {
                setErrors(error.response.data.errors || {});

                Swal.fire({
                    toast: true,
                    position: "top-end",
                    icon: "error",
                    title: "Please check the required fields.",
                    showConfirmButton: false,
                    timer: 3000,
                });
            } else {
                Swal.fire({
                    icon: "error",
                    title: "Unable to save employee",
                    text: error.response?.data?.message ||
                        "Something went wrong. Please try again.",
                });
            }
        } finally {
            setLoading(false);
        }
    };

    const renderError = (field) => {
        if (!errors[field]) return null;

        return (
            <div className="text-danger small mt-1">
                {errors[field][0]}
            </div>
        );
    };

    return (
        <div className="container-fluid">

            {/* Page Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
                <div>
                    <h5 className="fw-bold mb-1">Add Employee</h5>
                    <small className="text-muted">
                        Register a new employee member.
                    </small>
                </div>

                <Link to="/employees" className="btn btn-outline-secondary btn-sm">
                    <i className="fa-solid fa-arrow-left me-2"></i>
                    Back to Employees
                </Link>
            </div>

            <form onSubmit={handleSubmit}>

                {/* Personal Information */}
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-header bg-white py-3">
                        <h6 className="fw-bold mb-0">
                            <i className="fa-solid fa-user me-2 text-success"></i>
                            Personal Information
                        </h6>
                    </div>

                    <div className="card-body">
                        <div className="row g-3">

                            <div className="col-md-3">
                                <label className="form-label">
                                    Employee Number <span className="text-danger">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="employee_no"
                                    className={`form-control ${errors.employee_no ? "is-invalid" : ""}`}
                                    value={form.employee_no}
                                    onChange={handleChange}
                                    required
                                />
                                {renderError("employee_no")}
                            </div>

                            <div className="col-md-3">
                                <label className="form-label">
                                    First Name <span className="text-danger">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="first_name"
                                    className="form-control"
                                    value={form.first_name}
                                    onChange={handleChange}
                                    required
                                />
                                {renderError("first_name")}
                            </div>

                            <div className="col-md-3">
                                <label className="form-label">Middle Name</label>
                                <input
                                    type="text"
                                    name="middle_name"
                                    className="form-control"
                                    value={form.middle_name}
                                    onChange={handleChange}
                                />
                                {renderError("middle_name")}
                            </div>

                            <div className="col-md-3">
                                <label className="form-label">
                                    Last Name <span className="text-danger">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="last_name"
                                    className="form-control"
                                    value={form.last_name}
                                    onChange={handleChange}
                                    required
                                />
                                {renderError("last_name")}
                            </div>

                            <div className="col-md-3">
                                <label className="form-label">Suffix</label>
                                <select
                                    name="suffix"
                                    className="form-select"
                                    value={form.suffix}
                                    onChange={handleChange}
                                >
                                    <option value="">None</option>
                                    <option value="Jr.">Jr.</option>
                                    <option value="Sr.">Sr.</option>
                                    <option value="II">II</option>
                                    <option value="III">III</option>
                                    <option value="IV">IV</option>
                                </select>
                                {renderError("suffix")}
                            </div>

                            <div className="col-md-4">
                                <label className="form-label">Email Address</label>
                                <input
                                    type="email"
                                    name="email"
                                    className="form-control"
                                    value={form.email}
                                    onChange={handleChange}
                                />
                                {renderError("email")}
                            </div>

                            <div className="col-md-4">
                                <label className="form-label">Contact Number</label>
                                <input
                                    type="text"
                                    name="contact_number"
                                    className="form-control"
                                    value={form.contact_number}
                                    onChange={handleChange}
                                    placeholder="09XXXXXXXXX"
                                />
                                {renderError("contact_number")}
                            </div>

                        </div>
                    </div>
                </div>

                {/* Employment Information */}
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-header bg-white py-3">
                        <h6 className="fw-bold mb-0">
                            <i className="fa-solid fa-briefcase me-2 text-success"></i>
                            Employment Information
                        </h6>
                    </div>

                    <div className="card-body">
                        <div className="row g-3">

                            <div className="col-md-4">
                                <label className="form-label">Department / Office</label>
                                <input
                                    type="text"
                                    name="department"
                                    className="form-control"
                                    value={form.department}
                                    onChange={handleChange}
                                />
                                {renderError("department")}
                            </div>

                            <div className="col-md-4">
                                <label className="form-label">Position</label>
                                <input
                                    type="text"
                                    name="position"
                                    className="form-control"
                                    value={form.position}
                                    onChange={handleChange}
                                />
                                {renderError("position")}
                            </div>

                            <div className="col-md-4">
                                <label className="form-label">Date Hired</label>
                                <input
                                    type="date"
                                    name="date_hired"
                                    className="form-control"
                                    value={form.date_hired}
                                    onChange={handleChange}
                                />
                                {renderError("date_hired")}
                            </div>

                        </div>
                    </div>
                </div>

                {/* Membership Information */}
                <div className="card border-0 shadow-sm mb-4">
                    <div className="card-header bg-white py-3">
                        <h6 className="fw-bold mb-0">
                            <i className="fa-solid fa-piggy-bank me-2 text-success"></i>
                            Savings Membership Information
                        </h6>
                    </div>

                    <div className="card-body">
                        <div className="row g-3">

                            <div className="col-md-4">
                                <label className="form-label">
                                    Contribution Amount per Salary Period
                                    <span className="text-danger"> *</span>
                                </label>
                                <div className="input-group">
                                    <span className="input-group-text">₱</span>
                                    <input
                                        type="number"
                                        name="contribution_amount"
                                        className="form-control"
                                        value={form.contribution_amount}
                                        onChange={handleChange}
                                        min="0"
                                        step="0.01"
                                        required
                                    />
                                </div>
                                {renderError("contribution_amount")}
                                <small className="text-muted">
                                    Amount deducted or contributed every salary period.
                                </small>
                            </div>

                            <div className="col-md-4">
                                <label className="form-label">
                                    Membership Status
                                </label>
                                <select
                                    name="status"
                                    className="form-select"
                                    value={form.status}
                                    onChange={handleChange}
                                >
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                                {renderError("status")}
                            </div>

                        </div>
                    </div>
                </div>

                {/* Form Actions */}
                <div className="d-flex justify-content-end gap-2 mb-4">
                    <Link to="/employees" className="btn btn-light border">
                        Cancel
                    </Link>

                    <button
                        type="submit"
                        className="btn btn-success"
                        disabled={loading}
                        style={{ backgroundColor: "#005F4B", borderColor: "#005F4B" }}
                    >
                        {loading ? (
                            <>
                                <span className="spinner-border spinner-border-sm me-2"></span>
                                Saving...
                            </>
                        ) : (
                            <>
                                <i className="fa-solid fa-floppy-disk me-2"></i>
                                Save Employee
                            </>
                        )}
                    </button>
                </div>

            </form>
        </div>
    );
}
