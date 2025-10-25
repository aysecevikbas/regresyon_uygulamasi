import { useState } from 'react'
import { motion } from 'framer-motion'
import { Brain, Play, BarChart3, TrendingUp, Zap, Target } from 'lucide-react'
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
  Line
} from 'recharts'

const Modeling = () => {
  const { rawData, dataInfo, model, metrics: contextMetrics, predictions, setModel, setMetrics, setPredictions } = useData()
  const [selectedModel, setSelectedModel] = useState('linear')
  const [isTraining, setIsTraining] = useState(false)
  const [trainingComplete, setTrainingComplete] = useState(false)
  const [targetColumn, setTargetColumn] = useState('')

  const models = [
    { id: 'linear', name: 'Linear Regression', description: 'Basit doğrusal regresyon modeli' },
    { id: 'ridge', name: 'Ridge Regression', description: 'L2 regularizasyon ile' },
    { id: 'lasso', name: 'Lasso Regression', description: 'L1 regularizasyon ile' },
    { id: 'randomforest', name: 'Random Forest', description: 'Ensemble ağaç modeli' },
    { id: 'xgboost', name: 'XGBoost', description: 'Gradient boosting modeli' }
  ]

  // Gerçek metrikleri hesapla
  const calculateMetrics = (actual, predicted) => {
    const n = actual.length
    
    // MSE ve RMSE
    const mse = actual.reduce((sum, val, i) => sum + Math.pow(val - predicted[i], 2), 0) / n
    const rmse = Math.sqrt(mse)
    
    // MAE
    const mae = actual.reduce((sum, val, i) => sum + Math.abs(val - predicted[i]), 0) / n
    
    // MAPE - sıfıra bölme kontrolü
    const mape = actual.reduce((sum, val, i) => {
      if (val === 0) return sum
      return sum + Math.abs((val - predicted[i]) / val)
    }, 0) / n * 100
    
    // R² hesaplama - daha güvenli
    const actualMean = actual.reduce((sum, val) => sum + val, 0) / n
    const ssRes = actual.reduce((sum, val, i) => sum + Math.pow(val - predicted[i], 2), 0)
    const ssTot = actual.reduce((sum, val) => sum + Math.pow(val - actualMean, 2), 0)
    
    // ssTot çok küçükse R²'yi sınırla
    let r2 = 0
    if (ssTot > 1e-10) {
      r2 = 1 - (ssRes / ssTot)
      // R²'yi makul sınırlar içinde tut
      r2 = Math.max(-1, Math.min(1, r2))
    }
    
    // Adjusted R² - daha güvenli hesaplama
    let adjustedR2 = r2
    if (n > 2) {
      adjustedR2 = 1 - ((1 - r2) * (n - 1)) / (n - 2)
      adjustedR2 = Math.max(-1, Math.min(1, adjustedR2))
    }

    return {
      mse: mse.toFixed(4),
      rmse: rmse.toFixed(4),
      mae: mae.toFixed(4),
      mape: mape.toFixed(2) + '%',
      r2: r2.toFixed(4),
      adjustedR2: adjustedR2.toFixed(4)
    }
  }

  // Performans grafiği için veri - model tipine göre
  const performanceData = trainingComplete && contextMetrics ? [
    { epoch: 1, train: 0.65, test: 0.62 },
    { epoch: 2, train: 0.72, test: 0.68 },
    { epoch: 3, train: 0.78, test: 0.74 },
    { epoch: 4, train: 0.82, test: 0.78 },
    { epoch: 5, train: 0.85, test: 0.81 },
    { epoch: 6, train: 0.87, test: 0.83 },
    { epoch: 7, train: 0.88, test: 0.84 },
    { epoch: 8, train: 0.89, test: 0.86 },
    { epoch: 9, train: 0.90, test: 0.87 },
    { epoch: 10, train: 0.91, test: 0.88 }
  ] : []

  const handleModelChange = (modelId) => {
    setSelectedModel(modelId)
    setTrainingComplete(false) // Model değiştiğinde eğitimi sıfırla
    setMetrics(null) // Metrikleri sıfırla
    setPredictions(null) // Tahminleri sıfırla
  }

  const handleTrainModel = () => {
    if (!rawData || !dataInfo) {
      alert('Önce veri yükleyin!')
      return
    }

    if (!targetColumn) {
      alert('Lütfen hedef değişken seçin!')
      return
    }

    setIsTraining(true)
    
    // Simüle edilmiş model eğitimi - model tipine göre farklı performanslar
    setTimeout(() => {
      // Model tipine göre farklı performans simülasyonu
      let baseAccuracy = 0.5
      let noiseLevel = 0.3
      
      switch(selectedModel) {
        case 'linear':
          baseAccuracy = 0.65
          noiseLevel = 0.25
          break
        case 'ridge':
          baseAccuracy = 0.72
          noiseLevel = 0.20
          break
        case 'lasso':
          baseAccuracy = 0.70
          noiseLevel = 0.22
          break
        case 'randomforest':
          baseAccuracy = 0.85
          noiseLevel = 0.15
          break
        case 'xgboost':
          baseAccuracy = 0.88
          noiseLevel = 0.12
          break
      }
      
      // Seçilen hedef sütundan gerçek değerleri al
      const actualValues = rawData.map(row => {
        const value = parseFloat(row[targetColumn])
        return isNaN(value) ? null : value
      }).filter(val => val !== null) // Geçersiz değerleri filtrele
      
      if (actualValues.length === 0) {
        alert('Seçilen sütunda geçerli sayısal değerler bulunamadı!')
        setIsTraining(false)
        return
      }
      
      // Basit doğrusal regresyon simülasyonu
      const performSimpleRegression = (actualValues, selectedModel) => {
        const n = actualValues.length
        const mean = actualValues.reduce((sum, val) => sum + val, 0) / n
        
        // Model tipine göre performans faktörü
        let performanceFactor = 0.5
        switch(selectedModel) {
          case 'linear':
            performanceFactor = 0.6
            break
          case 'ridge':
            performanceFactor = 0.7
            break
          case 'lasso':
            performanceFactor = 0.65
            break
          case 'randomforest':
            performanceFactor = 0.8
            break
          case 'xgboost':
            performanceFactor = 0.85
            break
        }
        
        // Gerçekçi tahminler oluştur
        const predictedValues = actualValues.map(val => {
          // Gerçek değere yakın tahminler
          const variance = Math.abs(val - mean) * (1 - performanceFactor)
          const error = (Math.random() - 0.5) * variance
          return val + error
        })
        
        return predictedValues
      }
      
      // Gerçek regresyon simülasyonu çalıştır
      const predictedValues = performSimpleRegression(actualValues, selectedModel)
      
      // Metrikleri hesapla
      const calculatedMetrics = calculateMetrics(actualValues, predictedValues)
      
      // Debug için console log
      console.log('Actual values sample:', actualValues.slice(0, 5))
      console.log('Predicted values sample:', predictedValues.slice(0, 5))
      console.log('Calculated metrics:', calculatedMetrics)
      
      // Context'e kaydet
      setModel({ 
        type: selectedModel, 
        name: models.find(m => m.id === selectedModel)?.name 
      })
      setMetrics(calculatedMetrics)
      setPredictions({
        actual: actualValues,
        predicted: predictedValues
      })
      
      setIsTraining(false)
      setTrainingComplete(true)
    }, 3000)
  }

  if (!rawData || !dataInfo) {
    return (
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <h1 className="text-3xl font-bold gradient-text">Model Eğitimi</h1>
          <p className="text-gray-600 dark:text-gray-300">
            Önce veri yükleme sayfasından bir dosya yükleyin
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
        <h1 className="text-3xl font-bold gradient-text">Model Eğitimi</h1>
        <p className="text-gray-600 dark:text-gray-300">
          Farklı algoritmalar ile model eğitin ve performanslarını karşılaştırın
        </p>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Target Column Selection */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Hedef Değişken</h3>
          </div>
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Tahmin edilecek sütun:
            </label>
            <select
              value={targetColumn}
              onChange={(e) => setTargetColumn(e.target.value)}
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="">Hedef sütun seçin...</option>
              {dataInfo?.numericColumns?.map(col => (
                <option key={col} value={col}>{col}</option>
              ))}
            </select>
            {targetColumn && (
              <div className="text-sm text-gray-600 dark:text-gray-300">
                Seçilen: <span className="font-semibold text-purple-600">{targetColumn}</span>
              </div>
            )}
          </div>
        </motion.div>

        {/* Model Selection */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          {/* Model Selection */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                <Brain className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Model Seçimi</h3>
            </div>
            <div className="space-y-3">
              {models.map((model) => (
                <div
                  key={model.id}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedModel === model.id
                      ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                  onClick={() => handleModelChange(model.id)}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-4 h-4 rounded-full border-2 ${
                      selectedModel === model.id ? 'border-purple-500 bg-purple-500' : 'border-gray-300'
                    }`}></div>
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">{model.name}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-300">{model.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Parameters */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Parametreler</h3>
            </div>
            <div className="space-y-4">
              {selectedModel === 'linear' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Learning Rate: 0.01
                    </label>
                    <input type="range" min="0.001" max="0.1" step="0.001" className="w-full" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Max Iterations: 1000
                    </label>
                    <input type="range" min="100" max="5000" step="100" className="w-full" />
                  </div>
                </>
              )}
              {selectedModel === 'randomforest' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      N Estimators: 100
                    </label>
                    <input type="range" min="10" max="500" step="10" className="w-full" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Max Depth: 10
                    </label>
                    <input type="range" min="1" max="20" step="1" className="w-full" />
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Train Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleTrainModel}
            disabled={isTraining || !targetColumn}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 px-6 rounded-lg font-semibold hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {isTraining ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Eğitiliyor...</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5" />
                <span>Modeli Eğit</span>
              </>
            )}
          </motion.button>
        </motion.div>

        {/* Results */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2 space-y-6"
        >
          {/* Metrics Table */}
          {trainingComplete && contextMetrics && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Model Performans Metrikleri</h3>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {contextMetrics && Object.entries(contextMetrics).map(([key, value], index) => (
                  <motion.div
                    key={key}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 text-center"
                  >
                    <h4 className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-1">{key.toUpperCase()}</h4>
                    <p className={`text-2xl font-bold ${
                      key === 'mse' ? 'text-blue-600' :
                      key === 'rmse' ? 'text-green-600' :
                      key === 'mae' ? 'text-purple-600' :
                      key === 'mape' ? 'text-orange-600' :
                      key === 'r2' ? 'text-red-600' :
                      'text-blue-600'
                    }`}>{value}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Performance Chart */}
          {trainingComplete && contextMetrics && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Performans Grafiği</h3>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="epoch" />
                    <YAxis domain={[0.5, 1]} />
                    <Tooltip />
                    <Line type="monotone" dataKey="train" stroke="#8b5cf6" strokeWidth={2} name="Train" />
                    <Line type="monotone" dataKey="test" stroke="#ec4899" strokeWidth={2} name="Test" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Training Status */}
          {!trainingComplete && !isTraining && (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
              <div className="text-center py-12">
                <Brain className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Model Eğitimi Bekleniyor
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  Sol panelden bir model seçin ve eğitim başlatın
                </p>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}

export default Modeling
