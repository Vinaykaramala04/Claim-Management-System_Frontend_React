import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { approvalService } from '../../services/approvalService';
import type { ApprovalRequestDto, ApprovalResponseDto } from '../../services/approvalService';

interface ApprovalsState {
  approvals: ApprovalResponseDto[];
  pendingApprovals: ApprovalResponseDto[];
  loading: boolean;
  error: string | null;
}

const initialState: ApprovalsState = {
  approvals: [],
  pendingApprovals: [],
  loading: false,
  error: null,
};

export const processApprovalAsync = createAsyncThunk(
  'approvals/processApproval',
  async (approvalData: ApprovalRequestDto, { rejectWithValue }) => {
    try {
      return await approvalService.processApproval(approvalData);
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchPendingApprovalsAsync = createAsyncThunk(
  'approvals/fetchPendingApprovals',
  async (_, { rejectWithValue }) => {
    try {
      return await approvalService.getPendingApprovals();
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const approvalsSlice = createSlice({
  name: 'approvals',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(processApprovalAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(processApprovalAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.approvals.push(action.payload);
      })
      .addCase(processApprovalAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchPendingApprovalsAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.pendingApprovals = action.payload;
      });
  },
});

export const { clearError } = approvalsSlice.actions;
export default approvalsSlice.reducer;