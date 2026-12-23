
import { useState } from "react";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    PointElement,
    LineElement,
    Tooltip,
    Legend,
    Filler,
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    PointElement,
    LineElement,
    Tooltip,
    Legend,
    Filler
);

// SAMPLE DATA - Replace with API data later
const reportData = {
    2026: {
        totalCollected: 730000,
        transactions: 730,
        activeContributors: 30,
        expectedCollection: 840000,

        monthly: [
            60000, 60000, 62000, 58000,
            65000, 60000, 62000, 60000,
            64000, 62000, 57000, 60000,
        ],

        paymentMethods: [
            { name: "Cash", amount: 280000 },
            { name: "Bank Transfer", amount: 250000 },
            { name: "Online Wallet", amount: 200000 },
        ],

        periods: [
            { name: "1st Salary Date", amount: 365000 },
            { name: "2nd Salary Date", amount: 365000 },
        ],

        recentCollections: [
            {
                id: 1,
                employee_no: "EMP-0011",
                employee: "Sofia Morales Aquino",
                date: "2026-11-04",
                period: "2nd",
                amount: 1000,
                method: "GCash",
                reference: "GC-20261104-001",
            },
            {
                id: 2,
                employee_no: "EMP-0016",
                employee: "Francis Perez Aquino",
                date: "2026-11-04",
                period: "2nd",
                amount: 1000,
                method: "Cash",
                reference: "CSH-20261104-002",
            },
            {
                id: 3,
                employee_no: "EMP-0013",
                employee: "Patricia Gonzales Bautista",
                date: "2026-11-03",
                period: "1st",
                amount: 1000,
                method: "Bank Transfer",
                reference: "BT-20261103-003",
            },
            {
                id: 4,
                employee_no: "EMP-0012",
                employee: "Daniel Ramos Castillo",
                date: "2026-11-03",
                period: "1st",
                amount: 1000,
                method: "Maya",
                reference: "MY-20261103-004",
            },
            {
                id: 5,
                employee_no: "EMP-0022",
                employee: "Richard Lim Cruz",
                date: "2026-11-02",
                period: "2nd",
                amount: 1000,
                method: "Cash",
                reference: "CSH-20261102-005",
            },
        ],
    },
};

const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-PH", {
        style: "currency",
        currency: "PHP",
        maximumFractionDigits: 0,
    }).format(Number(amount || 0));

const formatDate = (date) =>
    new Date(date + "T00:00:00").toLocaleDateString("en-PH", {
        month: "short",
        day: "2-digit",
        year: "numeric",
    });

export default function CollectionReports() {
    const [selectedYear, setSelectedYear] = useState("2026");

    const report = reportData[selectedYear];

    const collectionRate = report.expectedCollection > 0
        ? (report.totalCollected / report.expectedCollection) * 100
        : 0;

    // Monthly collection bar chart
    const monthlyChartData = {
        labels: [
            "Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
        ],
        datasets: [
            {
                label: "Collections",
                data: report.monthly,
                backgroundColor: "#005F4B",
                borderRadius: 6,
                barThickness: 28,
            },
        ],
    };

    const monthlyChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                callbacks: {
                    label: (context) =>
                        " " + formatCurrency(context.raw),
                },
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    callback: (value) => "₱" + (value / 1000) + "k",
                },
                grid: { color: "#edf0f1" },
            },
            x: {
                grid: { display: false },
            },
        },
    };

    // Payment method doughnut chart
    const paymentChartData = {
        labels: report.paymentMethods.map((item) => item.name),
        datasets: [
            {
                data: report.paymentMethods.map((item) => item.amount),
                backgroundColor: ["#005F4B", "#3B82F6", "#FF6F1F"],
                borderWidth: 0,
                hoverOffset: 5,
            },
        ],
    };

    const paymentChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "68%",
        plugins: {
            legend: {
                position: "bottom",
                labels: {
                    usePointStyle: true,
                    padding: 18,
                    font: { size: 11 },
                },
            },
            tooltip: {
                callbacks: {
                    label: (context) =>
                        `${context.label}: ${formatCurrency(context.raw)}`,
                },
            },
        },
    };

    // Contribution period comparison
    const periodChartData = {
        labels: report.periods.map((item) => item.name),
        datasets: [
            {
                label: "Collections",
                data: report.periods.map((item) => item.amount),
                backgroundColor: ["#005F4B", "#FF6F1F"],
                borderRadius: 6,
                barThickness: 45,
            },
        ],
    };

    const periodChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                callbacks: {
                    label: (context) => formatCurrency(context.raw),
                },
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    callback: (value) => "₱" + (value / 1000) + "k",
                },
                grid: { color: "#edf0f1" },
            },
            x: { grid: { display: false } },
        },
    };

    return (
        <>
            {/* Header */}
            <div className="d-flex justify-content-end align-items-center mb-4">

                <div className="d-flex align-items-center gap-2">
                    <label className="small text-muted">Year:</label>
                    <select
                        className="form-select form-select-sm"
                        style={{ width: 110 }}
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(e.target.value)}
                    >
                        <option value="2026">2026</option>
                    </select>

                    <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        onClick={() => window.print()}
                    >
                        <i className="fa-solid fa-print me-1"></i>
                        Print
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="row g-3 mb-4">
                <div className="col-xl-3 col-md-6">
                    <div className="stat-card">
                        <div className="d-flex justify-content-between align-items-center">
                            <div>
                                <div className="stat-label">Total Collections</div>
                                <div className="stat-value">
                                    {formatCurrency(report.totalCollected)}
                                </div>
                                <small className="text-success">
                                    <i className="fa-solid fa-arrow-trend-up me-1"></i>
                                    Year-to-date
                                </small>
                            </div>
                            <div className="stat-icon"
                                style={{ background: "#e6f1ed", color: "#005F4B" }}>
                                <i className="fa-solid fa-piggy-bank"></i>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-3 col-md-6">
                    <div className="stat-card">
                        <div className="d-flex justify-content-between align-items-center">
                            <div>
                                <div className="stat-label">Transactions</div>
                                <div className="stat-value">
                                    {report.transactions.toLocaleString("en-PH")}
                                </div>
                                <small className="text-muted">Posted contributions</small>
                            </div>
                            <div className="stat-icon"
                                style={{ background: "#e8f1ff", color: "#3B82F6" }}>
                                <i className="fa-solid fa-receipt"></i>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-3 col-md-6">
                    <div className="stat-card">
                        <div className="d-flex justify-content-between align-items-center">
                            <div>
                                <div className="stat-label">Active Contributors</div>
                                <div className="stat-value">
                                    {report.activeContributors}
                                </div>
                                <small className="text-muted">Active employees</small>
                            </div>
                            <div className="stat-icon"
                                style={{ background: "#fff3e8", color: "#FF6F1F" }}>
                                <i className="fa-solid fa-users"></i>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-xl-3 col-md-6">
                    <div className="stat-card">
                        <div className="d-flex justify-content-between align-items-center">
                            <div>
                                <div className="stat-label">Collection Rate</div>
                                <div className="stat-value">
                                    {collectionRate.toFixed(1)}%
                                </div>
                                <small className="text-muted">
                                    Against expected collection
                                </small>
                            </div>
                            <div className="stat-icon"
                                style={{ background: "#f0ebff", color: "#7952b3" }}>
                                <i className="fa-solid fa-chart-line"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Collection Rate Progress */}
            <div className="content-card mb-4">
                <div className="d-flex justify-content-between align-items-center mb-2">
                    <div>
                        <h6 className="section-title mb-1">Annual Collection Target</h6>
                        <small className="text-muted">
                            Actual collections versus expected collections
                        </small>
                    </div>
                    <span className="fw-bold text-success">
                        {collectionRate.toFixed(1)}%
                    </span>
                </div>

                <div className="progress" style={{ height: 12 }}>
                    <div
                        className="progress-bar"
                        role="progressbar"
                        style={{
                            width: `${Math.min(collectionRate, 100)}%`,
                            backgroundColor: "#005F4B",
                        }}
                        aria-valuenow={collectionRate}
                        aria-valuemin="0"
                        aria-valuemax="100"
                    />
                </div>

                <div className="d-flex justify-content-between mt-2">
                    <small className="text-muted">
                        Collected: {formatCurrency(report.totalCollected)}
                    </small>
                    <small className="text-muted">
                        Expected: {formatCurrency(report.expectedCollection)}
                    </small>
                </div>
            </div>

            {/* Charts */}
            <div className="row g-3 mb-4">
                <div className="col-lg-8">
                    <div className="content-card h-100">
                        <div className="mb-3">
                            <h6 className="section-title mb-1">
                                Monthly Collection Trend
                            </h6>
                            <small className="text-muted">
                                Total contributions collected per month
                            </small>
                        </div>

                        <div style={{ height: 300 }}>
                            <Bar
                                data={monthlyChartData}
                                options={monthlyChartOptions}
                            />
                        </div>
                    </div>
                </div>

                <div className="col-lg-4">
                    <div className="content-card h-100">
                        <div className="mb-3">
                            <h6 className="section-title mb-1">
                                Payment Method Distribution
                            </h6>
                            <small className="text-muted">
                                Collections grouped by payment method
                            </small>
                        </div>

                        <div style={{ height: 300 }}>
                            <Doughnut
                                data={paymentChartData}
                                options={paymentChartOptions}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Period Comparison */}
            <div className="row g-3 mb-4">
                <div className="col-lg-6">
                    <div className="content-card h-100">
                        <div className="mb-3">
                            <h6 className="section-title mb-1">
                                Contribution Period Comparison
                            </h6>
                            <small className="text-muted">
                                1st versus 2nd salary-date collections
                            </small>
                        </div>

                        <div style={{ height: 260 }}>
                            <Bar
                                data={periodChartData}
                                options={periodChartOptions}
                            />
                        </div>
                    </div>
                </div>

                <div className="col-lg-6">
                    <div className="content-card h-100">
                        <h6 className="section-title mb-3">
                            Payment Method Breakdown
                        </h6>

                        {report.paymentMethods.map((item, index) => {
                            const percentage =
                                (item.amount / report.totalCollected) * 100;

                            return (
                                <div className="mb-4" key={item.name}>
                                    <div className="d-flex justify-content-between mb-2">
                                        <span className="small fw-semibold">
                                            {item.name}
                                        </span>
                                        <span className="small text-muted">
                                            {formatCurrency(item.amount)}
                                            {" "}({percentage.toFixed(1)}%)
                                        </span>
                                    </div>

                                    <div className="progress" style={{ height: 9 }}>
                                        <div
                                            className="progress-bar"
                                            style={{
                                                width: `${percentage}%`,
                                                backgroundColor: [
                                                    "#005F4B",
                                                    "#3B82F6",
                                                    "#FF6F1F",
                                                ][index],
                                            }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Recent Collections */}
            <div className="content-card">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
                    <div>
                        <h6 className="section-title mb-1">
                            Recent Collections
                        </h6>
                        <small className="text-muted">
                            Latest posted contribution transactions
                        </small>
                    </div>

                    <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        onClick={() => window.print()}
                    >
                        <i className="fa-solid fa-download me-1"></i>
                        Export / Print
                    </button>
                </div>

                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead>
                            <tr>
                                <th>Employee No.</th>
                                <th>Employee Name</th>
                                <th>Date</th>
                                <th>Period</th>
                                <th>Payment Method</th>
                                <th>Reference No.</th>
                                <th className="text-end">Amount</th>
                            </tr>
                        </thead>

                        <tbody>
                            {report.recentCollections.map((item) => (
                                <tr key={item.id}>
                                    <td className="fw-semibold">
                                        {item.employee_no}
                                    </td>
                                    <td>{item.employee}</td>
                                    <td>{formatDate(item.date)}</td>
                                    <td>
                                        <span className="badge text-bg-light border">
                                            {item.period} Salary
                                        </span>
                                    </td>
                                    <td>{item.method}</td>
                                    <td className="text-muted">
                                        {item.reference}
                                    </td>
                                    <td className="text-end fw-semibold">
                                        {formatCurrency(item.amount)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>

                        <tfoot>
                            <tr>
                                <th colSpan="6" className="text-end">
                                    Total of displayed transactions
                                </th>
                                <th className="text-end text-success">
                                    {formatCurrency(
                                        report.recentCollections.reduce(
                                            (sum, item) => sum + item.amount,
                                            0
                                        )
                                    )}
                                </th>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                <div className="mt-3">
                    <small className="text-muted">
                        Showing sample recent transactions. Full transaction
                        listing and pagination can be connected to the API.
                    </small>
                </div>
            </div>

            {/* Sample data notice */}
            <div className="text-end mt-3">
                <small className="text-muted">
                    <i className="fa-solid fa-circle-info me-1"></i>
                    Demonstration data for {selectedYear}. Not actual financial records.
                </small>
            </div>
        </>
    );
}
