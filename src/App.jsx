import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./components/contexts/ThemeContext";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ResumeForm from "./pages/ResumeForm";
import ResumePreview from "./pages/ResumePreview";

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/resume-form" element={<ResumeForm />} />
          <Route path="/resume-form/:id" element={<ResumeForm />} />
          <Route path="/resume-preview" element={<ResumePreview />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;