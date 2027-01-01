
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import ProtectedRoute from "./components/ProtectedRoute";
import EmployeesPage from "./pages/EmployeesPage";
import DepartmentsPage from "./pages/DepartmentsPage";
import ProfilePage from "./pages/ProfilePage";
import ChangePasswordPage from "./pages/ChangePasswordPage";
import SOPManagementPage from "./pages/SOPManagementPage";
import MySOPsPage from "./pages/MySOPsPage";
import DailyReportsPage from "./pages/DailyReportsPage";
import CreateDailyReportPage from "./pages/CreateDailyReportPage";
import ReportDetailsPage from "./pages/ReportDetailsPage";
import EditDailyReportPage from "./pages/EditDailyReportPage";
import TeamReportsPage from "./pages/TeamReportsPage";
import TeamReportDetailsPage from "./pages/TeamReportDetailsPage";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route path="/employees" element={<EmployeesPage />} />
          <Route path="/departments" element={<DepartmentsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route
            path="/change-password"
            element={<ChangePasswordPage />}
          />

          {/* SOP Routes */}
          <Route path="/sops" element={<SOPManagementPage />} />
          <Route path="/my-sops" element={<MySOPsPage />} />

          {/* Daily Report Routes */}
          <Route
            path="/daily-reports"
            element={<DailyReportsPage />}
          />

          <Route
            path="/daily-reports/create"
            element={<CreateDailyReportPage />}
          />
          <Route
            path="/daily-reports/:id/edit"
            element={<EditDailyReportPage />}
          />

          <Route
            path="/daily-reports/:id"
            element={<ReportDetailsPage />}
          />
          <Route
            path="/team-reports"
            element={<TeamReportsPage />}
          />   
          <Route
            path="/team-reports/:id"
            element={<TeamReportDetailsPage />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
