import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Upload, BarChart3, Brain, TrendingUp, ArrowRight } from 'lucide-react'

const HomePage = () => {
  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center space-y-6"
      >
        <h1 className="text-4xl md:text-6xl font-bold gradient-text">
          Regression Metrics App
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
          Veri analizi sürecini adım adım takip edin. CSV/Excel dosyalarınızı yükleyin, 
          keşifsel analiz yapın, model eğitin ve sonuçları görselleştirin.
        </p>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <Link
            to="/data"
            className="inline-flex items-center space-x-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-4 rounded-lg font-semibold hover:shadow-lg transition-all duration-300 hover:scale-105"
          >
            <Upload className="w-5 h-5" />
            <span>Veri Yüklemeye Başla</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </motion.div>
      </motion.div>

      {/* Features Grid */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.6 }}
        className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {[
          {
            icon: Upload,
            title: "Veri Yükleme",
            description: "CSV ve Excel dosyalarınızı kolayca yükleyin ve veri yapısını inceleyin.",
            color: "from-blue-500 to-cyan-500"
          },
          {
            icon: BarChart3,
            title: "Keşifsel Analiz",
            description: "Korelasyon matrisleri, eksik veri analizi ve dağılım grafikleri.",
            color: "from-green-500 to-emerald-500"
          },
          {
            icon: Brain,
            title: "Model Eğitimi",
            description: "Linear Regression, Random Forest, XGBoost ve daha fazlası.",
            color: "from-purple-500 to-pink-500"
          },
          {
            icon: TrendingUp,
            title: "Sonuç Analizi",
            description: "MSE, RMSE, MAE, R² gibi metriklerle model performansını değerlendirin.",
            color: "from-orange-500 to-red-500"
          }
        ].map((feature, index) => {
          const Icon = feature.icon
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 + index * 0.1, duration: 0.5 }}
              className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <div className={`w-12 h-12 bg-gradient-to-r ${feature.color} rounded-lg flex items-center justify-center mb-4`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                {feature.description}
              </p>
            </motion.div>
          )
        })}
      </motion.div>

      {/* Process Steps */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.6 }}
        className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-2xl p-8"
      >
        <h2 className="text-2xl font-bold text-center mb-8 text-gray-900 dark:text-white">
          Analiz Süreci
        </h2>
        <div className="grid md:grid-cols-5 gap-4">
          {[
            { step: "1", title: "Veri Yükle", desc: "CSV/Excel dosyası yükle" },
            { step: "2", title: "EDA", desc: "Keşifsel veri analizi" },
            { step: "3", title: "Ön İşleme", desc: "Veri temizleme ve hazırlama" },
            { step: "4", title: "Modelleme", desc: "Model eğitimi ve optimizasyon" },
            { step: "5", title: "Sonuçlar", desc: "Performans metrikleri" }
          ].map((item, index) => (
            <div key={index} className="text-center">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full flex items-center justify-center font-bold text-lg mx-auto mb-3">
                {item.step}
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                {item.title}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

export default HomePage
