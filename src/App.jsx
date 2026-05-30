import { Routes, Route } from 'react-router-dom'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'
import ResumeForm from './pages/ResumeForm'
import ResumePreview from './pages/ResumePreview'
import ResumePreviewTemplate from './pages/ResumePreviewTemplate'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/resume-form" element={<ResumeForm />} />
      <Route path="/resume-form/:id" element={<ResumeForm />} />
      <Route path="/resume-preview" element={<ResumePreview />} />
      <Route path="/resume-preview-template" element={<ResumePreviewTemplate />} />
    </Routes>
  )
}

export default App