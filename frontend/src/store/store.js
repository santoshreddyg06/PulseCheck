import { configureStore } from '@reduxjs/toolkit'
import monitorsReducer from './monitorsSlice'

export const store = configureStore({
  reducer: {
    monitors: monitorsReducer,
  },
})
