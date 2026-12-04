import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ role, children }) {

    const token = localStorage.getItem("token");

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    try {

        const payload = JSON.parse(
            atob(
                token.split(".")[1]
                    .replace(/-/g, "+")
                    .replace(/_/g, "/")
            )
        );

        if (
            !Number.isFinite(payload.exp) ||
            payload.exp * 1000 <= Date.now()
        ) {
            return <Navigate to="/login" replace />;
        }

        if (payload.role !== role) {
            return <Navigate to="/login" replace />;
        }

        return children;

    } catch {

        return <Navigate to="/login" replace />;

    }
}