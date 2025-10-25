import { useState } from 'react'
import { motion } from 'framer-motion'
import { Settings, RefreshCw, CheckCircle, AlertTriangle, Lightbulb } from 'lucide-react'
import { useData } from '../context/DataContext'

const Preprocessing = () => {
  const { rawData, dataInfo } = useData()
  const [missingDataStrategy, setMissingDataStrategy] = useState('mean')
  const [categoricalEncoding, setCategoricalEncoding] = useState('onehot')
  const [targetVariable, setTargetVariable] = useState('')
  const [trainTestRatio, setTrainTestRatio] = useState(0.8)

  // Akıllı öneriler fonksiyonu
  const getSmartSuggestions = () => {
    if (!dataInfo) return []

    const suggestions = []
    
    // Eksik veri önerileri
    Object.entries(dataInfo.missingData).forEach(([col, info]) => {
      if (info.percentage > 50) {
        suggestions.push({
          type: 'warning',
          column: col,
          message: `${col} sütununda %${info.percentage.toFixed(1)} eksik veri var. Bu sütunu silmeyi düşünün.`,
          recommendation: 'drop'
        })
      } else if (info.percentage > 20) {
        suggestions.push({
          type: 'info',
          column: col,
          message: `${col} sütununda %${info.percentage.toFixed(1)} eksik veri var.`,
          recommendation: dataInfo.numericColumns.includes(col) ? 'median' : 'mode'
        })
      } else if (info.percentage > 0) {
        suggestions.push({
          type: 'success',
          column: col,
          message: `${col} sütununda %${info.percentage.toFixed(1)} eksik veri var.`,
          recommendation: dataInfo.numericColumns.includes(col) ? 'mean' : 'mode'
        })
      }
    })

    // Kategorik veri önerileri
    Object.entries(dataInfo.valueCounts).forEach(([col, counts]) => {
      if (counts.length > 20) {
        suggestions.push({
          type: 'warning',
          column: col,
          message: `${col} sütununda ${counts.length} farklı kategori var. Label encoding kullanın.`,
          recommendation: 'label'
        })
      } else if (counts.length > 5) {
        suggestions.push({
          type: 'info',
          column: col,
          message: `${col} sütununda ${counts.length} kategori var.`,
          recommendation: 'onehot'
        })
      }
    })

    return suggestions
  }

  const suggestions = getSmartSuggestions()

  if (!rawData || !dataInfo) {
    return (
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <h1 className="text-3xl font-bold gradient-text">Veri Ön İşleme</h1>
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
        <h1 className="text-3xl font-bold gradient-text">Veri Ön İşleme</h1>
        <p className="text-gray-600 dark:text-gray-300">
          Verinizi model eğitimi için hazırlayın
        </p>
      </motion.div>

      {/* Smart Suggestions Panel */}
      {suggestions.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800"
        >
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
              <Lightbulb className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Akıllı Öneriler</h3>
          </div>
          <div className="space-y-3">
            {suggestions.map((suggestion, index) => (
              <div key={index} className={`p-3 rounded-lg border ${
                suggestion.type === 'warning' ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' :
                suggestion.type === 'info' ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800' :
                'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
              }`}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className={`text-sm font-medium ${
                      suggestion.type === 'warning' ? 'text-red-800 dark:text-red-200' :
                      suggestion.type === 'info' ? 'text-yellow-800 dark:text-yellow-200' :
                      'text-green-800 dark:text-green-200'
                    }`}>
                      {suggestion.message}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                      Önerilen yöntem: <span className="font-semibold">{suggestion.recommendation}</span>
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      if (suggestion.recommendation === 'drop') {
                        alert(`${suggestion.column} sütunu silinecek`)
                      } else if (['mean', 'median', 'mode'].includes(suggestion.recommendation)) {
                        setMissingDataStrategy(suggestion.recommendation)
                      } else if (['onehot', 'label'].includes(suggestion.recommendation)) {
                        setCategoricalEncoding(suggestion.recommendation)
                      }
                    }}
                    className={`px-3 py-1 rounded text-xs font-medium ${
                      suggestion.type === 'warning' ? 'bg-red-600 text-white hover:bg-red-700' :
                      suggestion.type === 'info' ? 'bg-yellow-600 text-white hover:bg-yellow-700' :
                      'bg-green-600 text-white hover:bg-green-700'
                    }`}
                  >
                    Uygula
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Settings Panel */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          {/* Missing Data Handling */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Eksik Veri İşleme</h3>
            </div>
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Strateji Seçin:
              </label>
              <select
                value={missingDataStrategy}
                onChange={(e) => setMissingDataStrategy(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="mean">Ortalama (Mean)</option>
                <option value="median">Medyan (Median)</option>
                <option value="mode">Mod (Mode)</option>
                <option value="drop">Satırları Sil (Drop)</option>
              </select>
            </div>
          </div>

          {/* Categorical Encoding */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                <Settings className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Kategorik Kodlama</h3>
            </div>
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Kodlama Yöntemi:
              </label>
              <select
                value={categoricalEncoding}
                onChange={(e) => setCategoricalEncoding(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="onehot">One-Hot Encoding</option>
                <option value="label">Label Encoding</option>
              </select>
            </div>
          </div>

          {/* Target Variable & Split */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                <RefreshCw className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Model Ayarları</h3>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Hedef Değişken:
                </label>
                <select
                  value={targetVariable}
                  onChange={(e) => setTargetVariable(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="">Hedef değişken seçin</option>
                  {dataInfo.columns.map(col => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Train/Test Oranı: {trainTestRatio}
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="0.9"
                  step="0.1"
                  value={trainTestRatio}
                  onChange={(e) => setTrainTestRatio(parseFloat(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                  <span>50%</span>
                  <span>90%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Process Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 px-6 rounded-lg font-semibold hover:shadow-lg transition-all duration-300"
          >
            Veriyi İşle
          </motion.button>
        </motion.div>

        {/* Results Panel */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-6"
        >
          {/* Before/After Comparison */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Öncesi/Sonrası Karşılaştırma</h3>
            </div>
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">İşlem Öncesi:</h4>
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 text-sm">
                  <div className="flex justify-between">
                    <span>Satır Sayısı:</span>
                    <span className="font-semibold">1000</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sütun Sayısı:</span>
                    <span className="font-semibold">15</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Eksik Veri:</span>
                    <span className="font-semibold text-red-600">5.2%</span>
                  </div>
                </div>
              </div>
              <div>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">İşlem Sonrası:</h4>
                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3 text-sm">
                  <div className="flex justify-between">
                    <span>Satır Sayısı:</span>
                    <span className="font-semibold">1000</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Sütun Sayısı:</span>
                    <span className="font-semibold">18</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Eksik Veri:</span>
                    <span className="font-semibold text-green-600">0%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Data Preview */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">İşlenmiş Veri Önizleme</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-2 px-3 font-semibold text-gray-900 dark:text-white">Feature 1</th>
                    <th className="text-left py-2 px-3 font-semibold text-gray-900 dark:text-white">Feature 2</th>
                    <th className="text-left py-2 px-3 font-semibold text-gray-900 dark:text-white">Target</th>
                  </tr>
                </thead>
                <tbody>
                  {[1, 2, 3, 4, 5].map((row) => (
                    <tr key={row} className="border-b border-gray-100 dark:border-gray-700">
                      <td className="py-2 px-3 text-gray-600 dark:text-gray-300">{Math.random().toFixed(2)}</td>
                      <td className="py-2 px-3 text-gray-600 dark:text-gray-300">{Math.random().toFixed(2)}</td>
                      <td className="py-2 px-3 text-gray-600 dark:text-gray-300">{Math.random().toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default Preprocessing
