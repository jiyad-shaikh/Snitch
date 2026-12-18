import {configureStore} from '@reduxjs/toolkit'
import authReducer from '../features/auth/state/auth.slice'

const appSlice = configureStore({
  reducers: {
    auth: authReducer,
  }
})
