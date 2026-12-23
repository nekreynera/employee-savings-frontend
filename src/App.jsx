
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import ModulePage from "./pages/ModulePage";
import EmployeeProfile from "./pages/EmployeeProfile";
import Contribution from "./pages/Contributions";
import Loan from "./pages/Loans";
import LoanPayments from "./pages/LoanPayments";
import EmployeeCreate from "./pages/EmployeeCreate";
import ReleasedLoans from "./pages/ReleasedLoans";
import CollectionReports from "./pages/CollectionReports";
import SystemSettings from "./pages/SystemSettings";


// Protect authenticated routes
function ProtectedRoute() {
    const token = localStorage.getItem("token");

    return token ? <Outlet /> : <Navigate to="/login" replace />;
}

// Prevent logged-in users from returning to login
function GuestRoute() {
     const token = localStorage.getItem("token");

    return token
        ? <Navigate to="/" replace />
        : <Outlet />;
}

export default function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* Guest Routes */}
                <Route element={<GuestRoute />}>
                    <Route path="/login" element={<Login />} />
                </Route>

                {/* Protected Routes */}
                <Route element={<ProtectedRoute />}>
                    <Route element={<MainLayout />}>
                        <Route path="/" element={<Dashboard />} />

                        <Route path="/employees" element={<Employees />} />
                        <Route path="/employees/create" element={<EmployeeCreate />} />
                        <Route path="/employees/:id" element={<EmployeeProfile />} />

                        <Route path="/contributions" element={<Contribution />} />


                        <Route path="/loans" element={<Loan />} />

                        <Route path="/released-loans" element={<ReleasedLoans />}/>

                        <Route path="/repayments" element={<LoanPayments />} />

                        <Route
                            path="/reports/collections"
                            element={<CollectionReports/>}
                        />

                        <Route
                            path="/reports/loans"
                            element={
                                <ModulePage
                                    title="Loan Reports"
                                    description="View loan releases, outstanding balances and repayments."
                                    icon="fa-solid fa-chart-line"
                                />
                            }
                        />

                        <Route
                            path="/settings"
                            element={<SystemSettings/>}
                        />

                        <Route
                            path="*"
                            element={
                                <ModulePage
                                    title="Page Not Found"
                                    description="The requested page does not exist."
                                    icon="fa-solid fa-circle-exclamation"
                                />
                            }
                        />
                    </Route>
                </Route>

            </Routes>
        </BrowserRouter>
    );
}
