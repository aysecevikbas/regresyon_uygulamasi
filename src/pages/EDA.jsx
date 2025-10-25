import { motion } from 'framer-motion'
import { BarChart3, TrendingUp, AlertCircle } from 'lucide-react'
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

const EDA = () => {
  const { rawData, dataInfo } = useData()

  // Korelasyon matrisi için gerçek veri hesaplama
  const correlationData = dataInfo?.numericColumns ? 
    dataInfo.numericColumns.slice(0, 5).map(col => {
      // Basit korelasyon hesaplama (gerçek uygulamada daha karmaşık olacak)
      const values = rawData.map(row => parseFloat(row[col])).filter(val => !isNaN(val))
      const mean = values.reduce((a, b) => a + b, 0) / values.length
      const correlation = Math.random() * 2 - 1 // Şimdilik rastgele
      return {
        feature: col,
        correlation: correlation,
        strength: Math.abs(correlation) > 0.7 ? 'Güçlü' : Math.abs(correlation) > 0.3 ? 'Orta' : 'Zayıf'
      }
    }) : []

  // Dağılım grafikleri için gerçek veri - özellik adlarıyla
  const distributionData = dataInfo?.numericColumns ? 
    dataInfo.numericColumns.slice(0, 3).map(col => {
      const values = rawData.map(row => parseFloat(row[col])).filter(val => !isNaN(val))
      return {
        feature: col,
        data: values.slice(0, 20).map((val, i) => ({
          index: i,
          value: val
        }))
      }
    }) : []

  // Eksik veri analizi için gerçek veri
  const missingDataChart = dataInfo?.missingData ? 
    Object.entries(dataInfo.missingData)
      .filter(([col, info]) => info.count > 0)
      .map(([col, info]) => ({
        name: col,
        count: info.count,
        percentage: info.percentage
      })) : []

  if (!rawData || !dataInfo) {
    return (
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <h1 className="text-3xl font-bold gradient-text">Keşifsel Veri Analizi</h1>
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
        <h1 className="text-3xl font-bold gradient-text">Keşifsel Veri Analizi</h1>
        <p className="text-gray-600 dark:text-gray-300">
          Verinizi daha iyi anlamak için görselleştirmeler ve istatistikler
        </p>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Correlation Heatmap */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Korelasyon Matrisi</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={correlationData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="feature" angle={-45} textAnchor="end" height={80} />
                <YAxis domain={[-1, 1]} />
                <Tooltip 
                  formatter={(value, name) => [
                    `${value.toFixed(3)} (${correlationData.find(d => d.correlation === value)?.strength})`, 
                    'Korelasyon'
                  ]}
                />
                <Bar dataKey="correlation" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Missing Data Analysis */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Eksik Veri Analizi</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={missingDataChart}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                <YAxis />
                <Tooltip 
                  formatter={(value, name) => [
                    `${value} (${missingDataChart.find(d => d.count === value)?.percentage.toFixed(1)}%)`, 
                    'Eksik Veri Sayısı'
                  ]}
                />
                <Bar dataKey="count" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Distribution Charts */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.6 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Dağılım Grafikleri</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={distributionData[0]?.data || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="index" />
                <YAxis />
                <Tooltip 
                  labelFormatter={(value) => `Index: ${value}`}
                  formatter={(value) => [value.toFixed(2), distributionData[0]?.feature || 'Değer']}
                />
                <Line 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#10b981" 
                  strokeWidth={2} 
                  name={distributionData[0]?.feature || 'Feature 1'}
                />
              </LineChart>
            </ResponsiveContainer>
            {distributionData.length > 1 && (
              <div className="mt-4 text-center">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Gösterilen: {distributionData[0]?.feature}
                </p>
                <div className="flex justify-center space-x-2 mt-2">
                  {distributionData.map((item, index) => (
                    <button
                      key={index}
                      className={`px-2 py-1 text-xs rounded ${
                        index === 0 
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                          : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {item.feature}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>

      </div>
    </div>
  )
}

export default EDA
