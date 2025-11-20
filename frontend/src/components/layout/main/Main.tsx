import { Navigate, Route, Routes } from "react-router-dom";
import Login from "../../auth/login/Login";
import Register from "../../auth/register/Register";
import VacationsPage from "../../vacations/VacationsPage";
import ManageVacations from "../../admin/ManageVacations";
import ReportsPage from "../../reports/ReportsPage";
import NotFound from "../not-found/NotFound";

export default function Main() {
    return (
        <Routes>
            <Route path="/" element={<Navigate to="/login" />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/vacations" element={<VacationsPage />} />
            <Route path="/admin/vacations" element={<ManageVacations />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
}
