import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import Assessment from "@/pages/Assessment";
import AssessmentResult from "@/pages/AssessmentResult";
import Documents from "@/pages/Documents";
import Process from "@/pages/Process";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import UserCenter from "@/pages/UserCenter";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/assessment" element={<Assessment />} />
        <Route path="/assessment/:id" element={<AssessmentResult />} />
        <Route path="/documents" element={<Documents />} />
        <Route path="/documents/:caseId" element={<Documents />} />
        <Route path="/process" element={<Process />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/user/cases" element={<UserCenter />} />
      </Routes>
    </Router>
  );
}
