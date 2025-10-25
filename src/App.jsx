import { Routes, Route } from 'react-router-dom'
import { DataProvider } from './context/DataContext'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import DataUpload from './pages/DataUpload'
import EDA from './pages/EDA'
import Preprocessing from './pages/Preprocessing'
import Modeling from './pages/Modeling'
import Results from './pages/Results'

function App() {
  try {
    return (
      <DataProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/data" element={<DataUpload />} />
            <Route path="/eda" element={<EDA />} />
            <Route path="/preprocessing" element={<Preprocessing />} />
            <Route path="/modeling" element={<Modeling />} />
            <Route path="/results" element={<Results />} />
          </Routes>
        </Layout>
      </DataProvider>
    )
  } catch (error) {
    console.error('App Error:', error)
    return (
      <div className="min-h-screen bg-red-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-800">Hata Oluştu</h1>
          <p className="text-red-600">{error.message}</p>
        </div>
      </div>
    )
  }
}

export default App
