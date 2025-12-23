import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  stats: null,
  analytics: null,
  recentClaims: [],
  loading: false,
  error: null,
};

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    // Placeholder reducers
  },
});

export default dashboardSlice.reducer;