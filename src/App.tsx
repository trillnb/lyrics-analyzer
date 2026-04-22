import { useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useAppStore } from './store/useAppStore'
import { Header } from './components/Header'
import { Toast } from './components/ui/Toast'
import { Home } from './pages/Home'
import { History } from './pages/History'

function ThemeSync() {
  const theme = useAppStore((s) => s.theme)
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeSync />
      <div className="min-h-screen bg-bg-base text-text-primary">
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/history" element={<History />} />
        </Routes>
        <Toast />
      </div>
    </BrowserRouter>
  )
}
