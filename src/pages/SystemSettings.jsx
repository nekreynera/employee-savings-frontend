
import { useState } from "react";

const initialSettings = {
    contribution: {
        defaultAmount: 1000,
        firstSalaryDay: 10,
        secondSalaryDay: 25,
        allowCustomAmount: true,
    },
    loan: {
        interestMethod: "diminishing_balance",
        interestRate: 2,
        defaultTerm: 3,
        allowFlexibleTerm: true,
        minimumContributionMonths: 3,
        contributionMultiplier: 2,
        eligibilityPolicy: "minimum_period",
    },
    repayment: {
        frequency: "monthly",
        allowEarlyPayment: true,
        allowPartialPayment: true,
    },
    payment: {
        cash: true,
        bankTransfer: true,
        onlineWallet: true,
        gcash: true,
        maya: true,
    },
};

export default function SystemSettings() {
    const [settings, setSettings] = useState(initialSettings);
    const [activeTab, setActiveTab] = useState("contributions");
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    const updateSetting = (section, field, value) => {
        setSettings((prev) => ({
            ...prev,
            [section]: {
                ...prev[section],
                [field]: value,
            },
        }));

        setSaved(false);
    };

    const handleSave = async () => {
        setSaving(true);
        setSaved(false);

        try {
            // TODO: Connect to Laravel API
            // await api.put("/settings", settings);

            console.log("Settings to save:", settings);

            // Temporary demonstration
            await new Promise((resolve) => setTimeout(resolve, 500));

            setSaved(true);
        } catch (error) {
            console.error("Unable to save settings:", error);
        } finally {
            setSaving(false);
        }
    };

    const handleReset = () => {
        if (!window.confirm("Reset all settings to their default values?")) {
            return;
        }

        setSettings(initialSettings);
        setSaved(false);
    };

    const tabs = [
        {
            id: "contributions",
            label: "Contributions",
            icon: "fa-solid fa-piggy-bank",
        },
        {
            id: "loans",
            label: "Loan Policies",
            icon: "fa-solid fa-hand-holding-dollar",
        },
        {
            id: "repayment",
            label: "Repayment",
            icon: "fa-solid fa-calendar-check",
        },
        {
            id: "payments",
            label: "Payment Methods",
            icon: "fa-solid fa-wallet",
        },
    ];

    const InputField = ({
        label,
        value,
        onChange,
        type = "number",
        help,
        min,
        max,
        suffix,
    }) => (
        <div className="mb-3">
            <label className="form-label fw-semibold">{label}</label>

            <div className="input-group">
                <input
                    type={type}
                    className="form-control"
                    value={value}
                    min={min}
                    max={max}
                    onChange={(e) =>
                        onChange(
                            type === "number"
                                ? Number(e.target.value)
                                : e.target.value
                        )
                    }
                />

                {suffix && (
                    <span className="input-group-text">{suffix}</span>
                )}
            </div>

            {help && (
                <small className="text-muted">{help}</small>
            )}
        </div>
    );

    const Toggle = ({ label, description, checked, onChange }) => (
        <div className="d-flex justify-content-between align-items-center py-3 border-bottom">
            <div className="pe-3">
                <div className="fw-semibold small">{label}</div>
                {description && (
                    <small className="text-muted">{description}</small>
                )}
            </div>

            <div className="form-check form-switch mb-0">
                <input
                    className="form-check-input"
                    type="checkbox"
                    role="switch"
                    checked={checked}
                    onChange={(e) => onChange(e.target.checked)}
                />
            </div>
        </div>
    );

    return (
        <>
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
                <div>
                    <h4 className="page-title">System Settings</h4>
                    <p className="page-subtitle mb-0">
                        Configure contribution rules, loan policies, and system preferences.
                    </p>
                </div>
            </div>

            <div className="row g-3">
                {/* Settings Navigation */}
                <div className="col-lg-3">
                    <div className="content-card p-2">
                        <div className="px-3 pt-3 pb-2">
                            <small className="text-muted fw-bold">
                                CONFIGURATION
                            </small>
                        </div>

                        <div className="nav flex-column nav-pills">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    type="button"
                                    className={`nav-link text-start d-flex align-items-center gap-2 mb-1 ${
                                        activeTab === tab.id
                                            ? "active"
                                            : "text-secondary"
                                    }`}
                                    style={{
                                        fontSize: 13,
                                        fontWeight: 600,
                                    }}
                                    onClick={() => setActiveTab(tab.id)}
                                >
                                    <i className={tab.icon}></i>
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="content-card mt-3">
                        <div className="d-flex gap-2 align-items-center mb-2">
                            <i className="fa-solid fa-circle-info text-success"></i>
                            <strong className="small">Configuration Guide</strong>
                        </div>
                        <small className="text-muted">
                            Changes to these settings may affect future
                            contributions and loan applications. Existing
                            transactions should retain their recorded values.
                        </small>
                    </div>
                </div>

                {/* Settings Content */}
                <div className="col-lg-9">
                    <div className="content-card">
                        {/* CONTRIBUTIONS */}
                        {activeTab === "contributions" && (
                            <>
                                <div className="mb-4">
                                    <h6 className="section-title mb-1">
                                        Contribution Configuration
                                    </h6>
                                    <small className="text-muted">
                                        Set the standard contribution amount and salary collection schedule.
                                    </small>
                                </div>

                                <div className="row">
                                    <div className="col-md-6">
                                        <InputField
                                            label="Default Contribution Amount"
                                            value={settings.contribution.defaultAmount}
                                            onChange={(value) =>
                                                updateSetting("contribution", "defaultAmount", value)
                                            }
                                            suffix="PHP"
                                            min={0}
                                            help="Default amount assigned to employees."
                                        />
                                    </div>

                                    <div className="col-md-6">
                                        <InputField
                                            label="First Salary Date"
                                            value={settings.contribution.firstSalaryDay}
                                            onChange={(value) =>
                                                updateSetting("contribution", "firstSalaryDay", value)
                                            }
                                            suffix="Day"
                                            min={1}
                                            max={31}
                                        />
                                    </div>

                                    <div className="col-md-6">
                                        <InputField
                                            label="Second Salary Date"
                                            value={settings.contribution.secondSalaryDay}
                                            onChange={(value) =>
                                                updateSetting("contribution", "secondSalaryDay", value)
                                            }
                                            suffix="Day"
                                            min={1}
                                            max={31}
                                        />
                                    </div>
                                </div>

                                <hr />

                                <h6 className="section-title mb-2">
                                    Employee Contribution Options
                                </h6>

                                <Toggle
                                    label="Allow Custom Contribution Amount"
                                    description="Allow administrators to assign different contribution amounts per employee."
                                    checked={settings.contribution.allowCustomAmount}
                                    onChange={(value) =>
                                        updateSetting("contribution", "allowCustomAmount", value)
                                    }
                                />
                            </>
                        )}

                        {/* LOAN POLICIES */}
                        {activeTab === "loans" && (
                            <>
                                <div className="mb-4">
                                    <h6 className="section-title mb-1">
                                        Loan Eligibility and Policies
                                    </h6>
                                    <small className="text-muted">
                                        Configure eligibility requirements and loan interest computation.
                                    </small>
                                </div>

                                <div className="mb-4">
                                    <label className="form-label fw-semibold">
                                        Loan Eligibility Policy
                                    </label>

                                    <select
                                        className="form-select"
                                        value={settings.loan.eligibilityPolicy}
                                        onChange={(e) =>
                                            updateSetting("loan", "eligibilityPolicy", e.target.value)
                                        }
                                    >
                                        <option value="all_active">
                                            All Active Members
                                        </option>
                                        <option value="minimum_period">
                                            Minimum Contribution Period
                                        </option>
                                        <option value="contribution_based">
                                            Based on Accumulated Contributions
                                        </option>
                                    </select>

                                    <small className="text-muted">
                                        Select the primary eligibility policy applied to loan applications.
                                    </small>
                                </div>

                                {settings.loan.eligibilityPolicy === "minimum_period" && (
                                    <div className="row">
                                        <div className="col-md-6">
                                            <InputField
                                                label="Minimum Contribution Period"
                                                value={settings.loan.minimumContributionMonths}
                                                onChange={(value) =>
                                                    updateSetting("loan", "minimumContributionMonths", value)
                                                }
                                                suffix="Months"
                                                min={1}
                                            />
                                        </div>
                                    </div>
                                )}

                                {settings.loan.eligibilityPolicy === "contribution_based" && (
                                    <div className="row">
                                        <div className="col-md-6">
                                            <InputField
                                                label="Loan Limit Multiplier"
                                                value={settings.loan.contributionMultiplier}
                                                onChange={(value) =>
                                                    updateSetting("loan", "contributionMultiplier", value)
                                                }
                                                suffix="x"
                                                min={0}
                                                help="Example: 2 means the maximum loan is twice the accumulated contributions."
                                            />
                                        </div>
                                    </div>
                                )}

                                <hr />

                                <h6 className="section-title mb-3">
                                    Interest Configuration
                                </h6>

                                <div className="row">
                                    <div className="col-md-6 mb-3">
                                        <label className="form-label fw-semibold">
                                            Interest Computation Method
                                        </label>

                                        <select
                                            className="form-select"
                                            value={settings.loan.interestMethod}
                                            onChange={(e) =>
                                                updateSetting("loan", "interestMethod", e.target.value)
                                            }
                                        >
                                            <option value="diminishing_balance">
                                                Diminishing Balance
                                            </option>
                                        </select>

                                        <small className="text-muted">
                                            Interest is calculated using the outstanding principal balance.
                                        </small>
                                    </div>

                                    <div className="col-md-6">
                                        <InputField
                                            label="Interest Rate"
                                            value={settings.loan.interestRate}
                                            onChange={(value) =>
                                                updateSetting("loan", "interestRate", value)
                                            }
                                            suffix="% per month"
                                            min={0}
                                        />
                                    </div>

                                    <div className="col-md-6">
                                        <InputField
                                            label="Default Loan Term"
                                            value={settings.loan.defaultTerm}
                                            onChange={(value) =>
                                                updateSetting("loan", "defaultTerm", value)
                                            }
                                            suffix="Months"
                                            min={1}
                                        />
                                    </div>
                                </div>

                                <Toggle
                                    label="Allow Flexible Loan Terms"
                                    description="Allow loan applications without a fixed installment term."
                                    checked={settings.loan.allowFlexibleTerm}
                                    onChange={(value) =>
                                        updateSetting("loan", "allowFlexibleTerm", value)
                                    }
                                />
                            </>
                        )}

                        {/* REPAYMENT */}
                        {activeTab === "repayment" && (
                            <>
                                <div className="mb-4">
                                    <h6 className="section-title mb-1">
                                        Repayment Configuration
                                    </h6>
                                    <small className="text-muted">
                                        Configure loan repayment schedules and payment options.
                                    </small>
                                </div>

                                <div className="mb-4">
                                    <label className="form-label fw-semibold">
                                        Default Repayment Frequency
                                    </label>

                                    <select
                                        className="form-select"
                                        value={settings.repayment.frequency}
                                        onChange={(e) =>
                                            updateSetting("repayment", "frequency", e.target.value)
                                        }
                                    >
                                        <option value="monthly">Monthly</option>
                                        <option value="semi_monthly">Semi-monthly</option>
                                        <option value="weekly">Weekly</option>
                                    </select>
                                </div>

                                <Toggle
                                    label="Allow Early Loan Payments"
                                    description="Allow employees to pay before the scheduled due date."
                                    checked={settings.repayment.allowEarlyPayment}
                                    onChange={(value) =>
                                        updateSetting("repayment", "allowEarlyPayment", value)
                                    }
                                />

                                <Toggle
                                    label="Allow Partial Payments"
                                    description="Allow repayments lower than the scheduled installment amount."
                                    checked={settings.repayment.allowPartialPayment}
                                    onChange={(value) =>
                                        updateSetting("repayment", "allowPartialPayment", value)
                                    }
                                />
                            </>
                        )}

                        {/* PAYMENT METHODS */}
                        {activeTab === "payments" && (
                            <>
                                <div className="mb-4">
                                    <h6 className="section-title mb-1">
                                        Accepted Payment Methods
                                    </h6>
                                    <small className="text-muted">
                                        Enable or disable available contribution and repayment methods.
                                    </small>
                                </div>

                                <Toggle
                                    label="Cash"
                                    description="Accept payments made directly to the administrator or cashier."
                                    checked={settings.payment.cash}
                                    onChange={(value) =>
                                        updateSetting("payment", "cash", value)
                                    }
                                />

                                <Toggle
                                    label="Bank Transfer"
                                    description="Accept payments through bank transfers."
                                    checked={settings.payment.bankTransfer}
                                    onChange={(value) =>
                                        updateSetting("payment", "bankTransfer", value)
                                    }
                                />

                                <Toggle
                                    label="Online Wallet"
                                    description="Accept payments through supported digital wallets."
                                    checked={settings.payment.onlineWallet}
                                    onChange={(value) =>
                                        updateSetting("payment", "onlineWallet", value)
                                    }
                                />

                                {settings.payment.onlineWallet && (
                                    <div className="ps-4">
                                        <Toggle
                                            label="GCash"
                                            description="Accept GCash payments."
                                            checked={settings.payment.gcash}
                                            onChange={(value) =>
                                                updateSetting("payment", "gcash", value)
                                            }
                                        />

                                        <Toggle
                                            label="Maya"
                                            description="Accept Maya payments."
                                            checked={settings.payment.maya}
                                            onChange={(value) =>
                                                updateSetting("payment", "maya", value)
                                            }
                                        />
                                    </div>
                                )}
                            </>
                        )}

                        {/* Footer Actions */}
                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mt-4 pt-3 border-top">
                            <button
                                type="button"
                                className="btn btn-outline-secondary btn-sm"
                                onClick={handleReset}
                            >
                                <i className="fa-solid fa-rotate-left me-1"></i>
                                Reset Defaults
                            </button>

                            <div className="d-flex align-items-center gap-3">
                                {saved && (
                                    <small className="text-success">
                                        <i className="fa-solid fa-circle-check me-1"></i>
                                        Settings saved (demo)
                                    </small>
                                )}

                                <button
                                    type="button"
                                    className="btn btn-primary-custom btn-sm"
                                    onClick={handleSave}
                                    disabled={saving}
                                >
                                    {saving ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fa-solid fa-save me-1"></i>
                                            Save Settings
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
