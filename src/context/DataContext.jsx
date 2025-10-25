import { createContext, useContext, useReducer } from 'react'

// Initial state
const initialState = {
  rawData: null,
  processedData: null,
  dataInfo: null,
  model: null,
  predictions: null,
  metrics: null,
  isLoading: false,
  error: null
}

// Action types
const ActionTypes = {
  SET_RAW_DATA: 'SET_RAW_DATA',
  SET_PROCESSED_DATA: 'SET_PROCESSED_DATA',
  SET_DATA_INFO: 'SET_DATA_INFO',
  SET_MODEL: 'SET_MODEL',
  SET_PREDICTIONS: 'SET_PREDICTIONS',
  SET_METRICS: 'SET_METRICS',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  CLEAR_DATA: 'CLEAR_DATA'
}

// Reducer
const dataReducer = (state, action) => {
  switch (action.type) {
    case ActionTypes.SET_RAW_DATA:
      return { ...state, rawData: action.payload, error: null }
    case ActionTypes.SET_PROCESSED_DATA:
      return { ...state, processedData: action.payload }
    case ActionTypes.SET_DATA_INFO:
      return { ...state, dataInfo: action.payload }
    case ActionTypes.SET_MODEL:
      return { ...state, model: action.payload }
    case ActionTypes.SET_PREDICTIONS:
      return { ...state, predictions: action.payload }
    case ActionTypes.SET_METRICS:
      return { ...state, metrics: action.payload }
    case ActionTypes.SET_LOADING:
      return { ...state, isLoading: action.payload }
    case ActionTypes.SET_ERROR:
      return { ...state, error: action.payload, isLoading: false }
    case ActionTypes.CLEAR_DATA:
      return initialState
    default:
      return state
  }
}

// Context
const DataContext = createContext()

// Provider
export const DataProvider = ({ children }) => {
  const [state, dispatch] = useReducer(dataReducer, initialState)

  const actions = {
    setRawData: (data) => dispatch({ type: ActionTypes.SET_RAW_DATA, payload: data }),
    setProcessedData: (data) => dispatch({ type: ActionTypes.SET_PROCESSED_DATA, payload: data }),
    setDataInfo: (info) => dispatch({ type: ActionTypes.SET_DATA_INFO, payload: info }),
    setModel: (model) => dispatch({ type: ActionTypes.SET_MODEL, payload: model }),
    setPredictions: (predictions) => dispatch({ type: ActionTypes.SET_PREDICTIONS, payload: predictions }),
    setMetrics: (metrics) => dispatch({ type: ActionTypes.SET_METRICS, payload: metrics }),
    setLoading: (loading) => dispatch({ type: ActionTypes.SET_LOADING, payload: loading }),
    setError: (error) => dispatch({ type: ActionTypes.SET_ERROR, payload: error }),
    clearData: () => dispatch({ type: ActionTypes.CLEAR_DATA })
  }

  return (
    <DataContext.Provider value={{ ...state, ...actions }}>
      {children}
    </DataContext.Provider>
  )
}

// Hook
export const useData = () => {
  const context = useContext(DataContext)
  if (!context) {
    throw new Error('useData must be used within a DataProvider')
  }
  return context
}
