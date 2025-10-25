import { useState } from 'react'
import { motion } from 'framer-motion'
import { Download, TrendingUp, BarChart3, Target, Code, Calculator } from 'lucide-react'
import { useData } from '../context/DataContext'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  ScatterChart,
  Scatter
} from 'recharts'

const Results = () => {
  const { model, metrics, predictions, rawData, dataInfo } = useData()
  const [activeTab, setActiveTab] = useState('summary')

  const tabs = [
    { id: 'summary', label: 'Özet', icon: BarChart3 },
    { id: 'features', label: 'Feature Importance', icon: TrendingUp },
    { id: 'predictions', label: 'Tahminler', icon: Target },
    { id: 'manual', label: 'Manuel Tahmin', icon: Calculator },
    { id: 'code', label: 'Kod Görünümü', icon: Code }
  ]

  const modelSummary = model && metrics ? {
    algorithm: model.name || 'Unknown Model',
    trainScore: parseFloat(metrics.r2),
    testScore: parseFloat(metrics.adjustedR2),
    mse: parseFloat(metrics.mse),
    rmse: parseFloat(metrics.rmse),
    mae: parseFloat(metrics.mae),
    mape: parseFloat(metrics.mape)
  } : null

  const featureImportance = [
    { feature: 'Feature_1', importance: 0.35, color: 'bg-blue-500' },
    { feature: 'Feature_2', importance: 0.28, color: 'bg-green-500' },
    { feature: 'Feature_3', importance: 0.18, color: 'bg-purple-500' },
    { feature: 'Feature_4', importance: 0.12, color: 'bg-orange-500' },
    { feature: 'Feature_5', importance: 0.07, color: 'bg-pink-500' }
  ]

  const handleDownloadPredictions = () => {
    if (!predictions) {
      alert('Önce model eğitin!')
      return
    }
    // CSV download functionality would go here
    console.log('Downloading predictions...')
  }

  if (!model || !metrics) {
    return (
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <h1 className="text-3xl font-bold gradient-text">Model Sonuçları</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Önce modelleme sayfasından bir model eğitin
          </p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <h1 className="text-3xl font-bold gradient-text">Model Sonuçları</h1>
        <p className="text-gray-600 dark:text-gray-300">
          Eğitilen modelin performansını ve tahminlerini inceleyin
        </p>
      </motion.div>

      {/* Tab Navigation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700"
      >
        <div className="flex flex-wrap border-b border-gray-200 dark:border-gray-700">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'text-purple-600 dark:text-purple-400 border-b-2 border-purple-600 dark:border-purple-400'
                    : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {/* Summary Tab */}
          {activeTab === 'summary' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Model Bilgileri</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-300">Algoritma:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{modelSummary.algorithm}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-300">Train Score:</span>
                      <span className="font-semibold text-green-600">{modelSummary.trainScore}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-300">Test Score:</span>
                      <span className="font-semibold text-blue-600">{modelSummary.testScore}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Performans Metrikleri</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-300">MSE:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{modelSummary.mse}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-300">RMSE:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{modelSummary.rmse}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-300">MAE:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{modelSummary.mae}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-300">MAPE:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{modelSummary.mape}%</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Performans Grafiği</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[
                      { name: 'MSE', value: parseFloat(metrics.mse) },
                      { name: 'RMSE', value: parseFloat(metrics.rmse) },
                      { name: 'MAE', value: parseFloat(metrics.mae) },
                      { name: 'R²', value: parseFloat(metrics.r2) },
                      { name: 'Adj R²', value: parseFloat(metrics.adjustedR2) }
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="value" fill="#8b5cf6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </motion.div>
          )}

          {/* Feature Importance Tab */}
          {activeTab === 'features' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Feature Importance</h3>
              <div className="space-y-4">
                {featureImportance.map((item, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-300">{item.feature}</span>
                      <span className="font-semibold text-gray-900 dark:text-white">{item.importance}</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${item.color}`}
                        style={{ width: `${item.importance * 100}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Predictions Tab */}
          {activeTab === 'predictions' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Tahmin Sonuçları</h3>
                <button
                  onClick={handleDownloadPredictions}
                  className="flex items-center space-x-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all duration-300"
                >
                  <Download className="w-4 h-4" />
                  <span>CSV İndir</span>
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-2 px-3 font-semibold text-gray-900 dark:text-white">Index</th>
                      <th className="text-left py-2 px-3 font-semibold text-gray-900 dark:text-white">Actual</th>
                      <th className="text-left py-2 px-3 font-semibold text-gray-900 dark:text-white">Predicted</th>
                      <th className="text-left py-2 px-3 font-semibold text-gray-900 dark:text-white">Error</th>
                    </tr>
                  </thead>
                  <tbody>
                    {predictions ? predictions.actual.slice(0, 10).map((actual, index) => (
                      <tr key={index} className="border-b border-gray-100 dark:border-gray-700">
                        <td className="py-2 px-3 text-gray-600 dark:text-gray-300">{index + 1}</td>
                        <td className="py-2 px-3 text-gray-600 dark:text-gray-300">{actual.toFixed(2)}</td>
                        <td className="py-2 px-3 text-gray-600 dark:text-gray-300">{predictions.predicted[index].toFixed(2)}</td>
                        <td className="py-2 px-3 text-gray-600 dark:text-gray-300">{Math.abs(actual - predictions.predicted[index]).toFixed(3)}</td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan="4" className="py-4 text-center text-gray-500 dark:text-gray-400">
                          Tahmin verisi bulunamadı
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* Manual Prediction Tab */}
          {activeTab === 'manual' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Manuel Tahmin</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Feature 1
                    </label>
                    <input
                      type="number"
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="Değer girin"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Feature 2
                    </label>
                    <input
                      type="number"
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="Değer girin"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Feature 3
                    </label>
                    <input
                      type="number"
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="Değer girin"
                    />
                  </div>
                  <button className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-2 px-4 rounded-lg font-semibold hover:shadow-lg transition-all duration-300">
                    Tahmin Yap
                  </button>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                  <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Tahmin Sonucu</h4>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-2">
                      2.45
                    </div>
                    <p className="text-gray-600 dark:text-gray-300">
                      Model tahmini
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Code View Tab */}
          {activeTab === 'code' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Python Kodu</h3>
              <div className="bg-gray-900 rounded-lg p-6 overflow-x-auto">
                <pre className="text-green-400 text-sm">
{`import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error, r2_score

# Veri yükleme
df = pd.read_csv('data.csv')

# Eksik veri işleme
df = df.fillna(df.mean())

# Kategorik kodlama
df = pd.get_dummies(df, columns=['category'])

# Train-test split
X = df.drop('target', axis=1)
y = df['target']
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)

# Model eğitimi
model = RandomForestRegressor(n_estimators=100, random_state=42)
model.fit(X_train, y_train)

# Tahminler
y_pred = model.predict(X_test)

# Metrikler
mse = mean_squared_error(y_test, y_pred)
r2 = r2_score(y_test, y_pred)
print(f'MSE: {mse:.4f}')
print(f'R²: {r2:.4f}')`}
                </pre>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  )
}

export default Results
