/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { AcceptInvite } from "./pages/AcceptInvite";
import { AdminLayout, StudentLayout } from "./components/Layout";
import { AdminDashboard } from "./pages/AdminDashboard";
import { AdminStudents } from "./pages/AdminStudents";
import { AdminCourses } from "./pages/AdminCourses";
import { AdminCourseEditor } from "./pages/AdminCourseEditor";
import { AdminAnalytics } from "./pages/AdminAnalytics";
import { AdminSettings } from "./pages/AdminSettings";
import { AdminSupport } from "./pages/AdminSupport";
import { StudentDashboard } from "./pages/StudentDashboard";
import { StudentCourses } from "./pages/StudentCourses";
import { StudentProfile } from "./pages/StudentProfile";
import { StudentTasks } from "./pages/StudentTasks";
import { ExamViewer } from "./pages/ExamViewer";
import { StudentProgress } from "./pages/StudentProgress";
import { VirtualClassroom } from "./pages/VirtualClassroom";
import { CertificateViewer } from "./pages/CertificateViewer";
import { Chatbot } from "./components/Chatbot";
import { ForgotPassword } from "./pages/ForgotPassword";
import { ResetPassword } from "./pages/ResetPassword";
import { DiagnosticProvider } from "./context/DiagnosticContext";
import { DiagnosticError } from "./components/DiagnosticError";

export default function App() {
  return (
    <DiagnosticProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/accept-invite" element={<AcceptInvite />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="courses" element={<AdminCourses />} />
            <Route path="courses/:courseId" element={<AdminCourseEditor />} />
            <Route path="students" element={<AdminStudents />} />
            <Route path="analytics" element={<AdminAnalytics />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="support" element={<AdminSupport />} />
          </Route>

          <Route path="/student" element={<StudentLayout />}>
            <Route index element={<StudentDashboard />} />
            <Route path="courses" element={<StudentCourses />} />
            <Route path="progress" element={<StudentProgress />} />
            <Route path="tasks" element={<StudentTasks />} />
            <Route path="profile" element={<StudentProfile />} />
          </Route>

          <Route path="/student/course/:courseId/learn" element={<VirtualClassroom />} />
          <Route path="/student/course/:courseId/lesson/:lessonId" element={<ExamViewer />} />
          <Route path="/student/certificates/:id" element={<CertificateViewer />} />
        </Routes>
        <Chatbot />
        <DiagnosticError />
      </Router>
    </DiagnosticProvider>
  );
}
