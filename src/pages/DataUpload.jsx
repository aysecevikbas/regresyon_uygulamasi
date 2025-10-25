import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Upload, FileText, Eye, AlertCircle, CheckCircle } from 'lucide-react'
import Papa from 'papaparse'
import * as XLSX from 'xlsx'
import { useData } from '../context/DataContext'

const DataUpload = () => {
  const { rawData, dataInfo, setRawData, setDataInfo, setLoading, setError, isLoading, error } = useData()
  const [file, setFile] = useState(null)
  const [previewRows, setPreviewRows] = useState(5)

  const getDataInfo = (data) => {
    if (!data || data.length === 0) return null

    const columns = Object.keys(data[0])
    const shape = { rows: data.length, cols: columns.length }
    
    // Missing data analysis
    const missingData = {}
    columns.forEach(col => {
      const missing = data.filter(row => row[col] === null || row[col] === undefined || row[col] === '').length
      missingData[col] = { count: missing, percentage: (missing / data.length) * 100 }
    })

    // Basic statistics
    const numericColumns = columns.filter(col => {
      return data.some(row => !isNaN(parseFloat(row[col])) && isFinite(row[col]))
    })

    const categoricalColumns = columns.filter(col => !numericColumns.includes(col))

    const describe = {}
    numericColumns.forEach(col => {
      const values = data.map(row => parseFloat(row[col])).filter(val => !isNaN(val))
      if (values.length > 0) {
        const mean = values.reduce((a, b) => a + b, 0) / values.length
        describe[col] = {
          count: values.length,
          mean: mean,
          std: Math.sqrt(values.reduce((sq, n) => sq + Math.pow(n - mean, 2), 0) / values.length),
          min: Math.min(...values),
          max: Math.max(...values),
          median: values.sort((a, b) => a - b)[Math.floor(values.length / 2)]
        }
      }
    })

    // Value counts for categorical columns
    const valueCounts = {}
    categoricalColumns.forEach(col => {
      const counts = {}
      data.forEach(row => {
        const value = row[col] || 'Missing'
        counts[value] = (counts[value] || 0) + 1
      })
      valueCounts[col] = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10) // Top 10 values
    })

    // Data info summary
    const dataInfoSummary = {
      totalRows: data.length,
      totalColumns: columns.length,
      numericColumns: numericColumns.length,
      categoricalColumns: categoricalColumns.length,
      memoryUsage: JSON.stringify(data).length,
      duplicateRows: data.length - new Set(data.map(row => JSON.stringify(row))).size
    }

    return { shape, columns, missingData, describe, numericColumns, categoricalColumns, valueCounts, dataInfo: dataInfoSummary }
  }

  const handleFileUpload = useCallback((event) => {
    const uploadedFile = event.target.files[0]
    if (!uploadedFile) return

    setFile(uploadedFile)
    setError(null)
    setLoading(true)

    const reader = new FileReader()
    const fileExtension = uploadedFile.name.split('.').pop().toLowerCase()

    reader.onload = (e) => {
      try {
        let parsedData = null

        if (fileExtension === 'csv') {
          Papa.parse(e.target.result, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
              parsedData = results.data
              setRawData(parsedData)
              setDataInfo(getDataInfo(parsedData))
              setLoading(false)
            },
            error: (error) => {
              setError(`CSV parse hatası: ${error.message}`)
              setLoading(false)
            }
          })
        } else if (['xlsx', 'xls'].includes(fileExtension)) {
          const workbook = XLSX.read(e.target.result, { type: 'binary' })
          const sheetName = workbook.SheetNames[0]
          const worksheet = workbook.Sheets[sheetName]
          parsedData = XLSX.utils.sheet_to_json(worksheet, { header: 1 })
          
          // Convert to object format with headers
          const headers = parsedData[0]
          const rows = parsedData.slice(1)
          parsedData = rows.map(row => {
            const obj = {}
            headers.forEach((header, index) => {
              obj[header] = row[index]
            })
            return obj
          })
          
          setRawData(parsedData)
          setDataInfo(getDataInfo(parsedData))
          setLoading(false)
        } else {
          setError('Desteklenmeyen dosya formatı. Sadece CSV ve Excel dosyaları desteklenir.')
          setLoading(false)
        }
      } catch (err) {
        setError(`Dosya okuma hatası: ${err.message}`)
        setLoading(false)
      }
    }

    if (fileExtension === 'csv') {
      reader.readAsText(uploadedFile)
    } else {
      reader.readAsBinaryString(uploadedFile)
    }
  }, [setRawData, setDataInfo, setLoading, setError])

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <h1 className="text-3xl font-bold gradient-text">Veri Yükleme</h1>
        <p className="text-gray-600 dark:text-gray-300">
          CSV veya Excel dosyanızı yükleyerek analiz sürecine başlayın
        </p>
      </motion.div>

      {/* File Upload Area */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-8"
      >
        <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center hover:border-purple-400 transition-colors">
          <input
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleFileUpload}
            className="hidden"
            id="file-upload"
          />
          <label htmlFor="file-upload" className="cursor-pointer">
            <div className="space-y-4">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto">
                <Upload className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Dosya Seçin
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  CSV veya Excel dosyası yükleyin
                </p>
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Desteklenen formatlar: .csv, .xlsx, .xls
              </div>
            </div>
          </label>
        </div>

        {isLoading && (
          <div className="mt-4 text-center">
            <div className="inline-flex items-center space-x-2 text-purple-600">
              <div className="w-4 h-4 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
              <span>Dosya yükleniyor...</span>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <div className="flex items-center space-x-2 text-red-600 dark:text-red-400">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          </div>
        )}

        {file && !isLoading && !error && (
          <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <div className="flex items-center space-x-2 text-green-600 dark:text-green-400">
              <CheckCircle className="w-5 h-5" />
              <span>{file.name} başarıyla yüklendi</span>
            </div>
          </div>
        )}
      </motion.div>

      {/* Data Information Cards */}
      {dataInfo && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {/* Shape Card */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Veri Boyutu</h3>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Satır Sayısı:</span>
                <span className="font-semibold text-gray-900 dark:text-white">{dataInfo.shape.rows}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-300">Sütun Sayısı:</span>
                <span className="font-semibold text-gray-900 dark:text-white">{dataInfo.shape.cols}</span>
              </div>
            </div>
          </div>

          {/* Columns Card */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                <Eye className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Sütunlar</h3>
            </div>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {dataInfo.columns.map((col, index) => (
                <div key={index} className="text-sm text-gray-600 dark:text-gray-300">
                  {col}
                </div>
              ))}
            </div>
          </div>

          {/* Data Info Card */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Veri Bilgileri</h3>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-300">Sayısal Sütun:</span>
                <span className="font-semibold text-gray-900 dark:text-white">{dataInfo.dataInfo.numericColumns}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-300">Kategorik Sütun:</span>
                <span className="font-semibold text-gray-900 dark:text-white">{dataInfo.dataInfo.categoricalColumns}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-300">Tekrar Eden Satır:</span>
                <span className="font-semibold text-gray-900 dark:text-white">{dataInfo.dataInfo.duplicateRows}</span>
              </div>
            </div>
          </div>

          {/* Value Counts Card */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900 rounded-lg flex items-center justify-center">
                <Eye className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Value Counts</h3>
            </div>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {Object.keys(dataInfo.valueCounts).length > 0 ? (
                Object.entries(dataInfo.valueCounts).map(([col, counts]) => (
                  <div key={col} className="text-sm">
                    <div className="font-medium text-gray-900 dark:text-white mb-1">{col}:</div>
                    {counts.slice(0, 3).map(([value, count]) => (
                      <div key={value} className="flex justify-between text-xs text-gray-600 dark:text-gray-300 ml-2">
                        <span className="truncate">{value}</span>
                        <span>{count}</span>
                      </div>
                    ))}
                  </div>
                ))
              ) : (
                <div className="text-sm text-gray-500 dark:text-gray-400">Kategorik veri bulunamadı</div>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* Data Preview */}
      {rawData && dataInfo && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Veri Önizleme</h3>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600 dark:text-gray-300">Satır sayısı:</span>
              <select
                value={previewRows}
                onChange={(e) => setPreviewRows(parseInt(e.target.value))}
                className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  {dataInfo.columns.map((col, index) => (
                    <th key={index} className="text-left py-2 px-3 font-semibold text-gray-900 dark:text-white">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rawData.slice(0, previewRows).map((row, rowIndex) => (
                  <tr key={rowIndex} className="border-b border-gray-100 dark:border-gray-700">
                    {dataInfo.columns.map((col, colIndex) => (
                      <td key={colIndex} className="py-2 px-3 text-gray-600 dark:text-gray-300">
                        {row[col] || '-'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Describe Table */}
      {dataInfo && Object.keys(dataInfo.describe).length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Sayısal Verilerin İstatistikleri</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-2 px-3 font-semibold text-gray-900 dark:text-white">Sütun</th>
                  <th className="text-left py-2 px-3 font-semibold text-gray-900 dark:text-white">Count</th>
                  <th className="text-left py-2 px-3 font-semibold text-gray-900 dark:text-white">Mean</th>
                  <th className="text-left py-2 px-3 font-semibold text-gray-900 dark:text-white">Std</th>
                  <th className="text-left py-2 px-3 font-semibold text-gray-900 dark:text-white">Min</th>
                  <th className="text-left py-2 px-3 font-semibold text-gray-900 dark:text-white">Max</th>
                  <th className="text-left py-2 px-3 font-semibold text-gray-900 dark:text-white">Median</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(dataInfo.describe).map(([col, stats]) => (
                  <tr key={col} className="border-b border-gray-100 dark:border-gray-700">
                    <td className="py-2 px-3 text-gray-600 dark:text-gray-300 font-medium">{col}</td>
                    <td className="py-2 px-3 text-gray-600 dark:text-gray-300">{stats.count}</td>
                    <td className="py-2 px-3 text-gray-600 dark:text-gray-300">{stats.mean.toFixed(2)}</td>
                    <td className="py-2 px-3 text-gray-600 dark:text-gray-300">{stats.std.toFixed(2)}</td>
                    <td className="py-2 px-3 text-gray-600 dark:text-gray-300">{stats.min.toFixed(2)}</td>
                    <td className="py-2 px-3 text-gray-600 dark:text-gray-300">{stats.max.toFixed(2)}</td>
                    <td className="py-2 px-3 text-gray-600 dark:text-gray-300">{stats.median.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default DataUpload