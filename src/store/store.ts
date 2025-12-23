import { configureStore } from '@reduxjs/toolkit';
import authSlice from './slices/authSlice';
import claimsSlice from './slices/claimsSlice';
import approvalsSlice from './slices/approvalsSlice';
import commentsSlice from './slices/commentsSlice';
import documentsSlice from './slices/documentsSlice';
import notificationsSlice from './slices/notificationsSlice';
import dashboardSlice from './slices/dashboardSlice';
import categoriesSlice from './slices/categoriesSlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    claims: claimsSlice,
    approvals: approvalsSlice,
    comments: commentsSlice,
    documents: documentsSlice,
    notifications: notificationsSlice,
    dashboard: dashboardSlice,
    categories: categoriesSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;