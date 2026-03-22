import { HashRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import EmergencyDetail from './pages/EmergencyDetail'
import PanicMode from './pages/PanicMode'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/emergency/:id" element={<EmergencyDetail />} />
        <Route path="/panic/:id" element={<PanicMode />} />
      </Routes>
    </HashRouter>
  )
}
