import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { ClaimsState, ClaimResponseDto, ClaimCreateDto, UpdateStatusRequest } from '../../types/claim.types';
import { claimService } from '../../services/claimService';
import { approvalService } from '../../services/approvalService';

const initialState: ClaimsState = {
  claims: [],
  currentClaim: null,
  myClaims: [],
  pendingApprovals: [],
  loading: false,
  error: null,
  totalCount: 0,
  currentPage: 1,
  pageSize: 10,
};

// Async thunks
export const createClaimAsync = createAsyncThunk(
  'claims/createClaim',
  async (claimData: ClaimCreateDto, { rejectWithValue }) => {
    try {
      return await claimService.createClaim(claimData);
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchMyClaimsAsync = createAsyncThunk(
  'claims/fetchMyClaims',
  async (_, { rejectWithValue }) => {
    try {
      return await claimService.getMyClaims();
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchClaimByIdAsync = createAsyncThunk(
  'claims/fetchClaimById',
  async (id: number, { rejectWithValue }) => {
    try {
      return await claimService.getClaimById(id);
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchPendingApprovalsAsync = createAsyncThunk(
  'claims/fetchPendingApprovals',
  async (_, { rejectWithValue }) => {
    try {
      return await approvalService.getPendingApprovals();
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateClaimStatusAsync = createAsyncThunk(
  'claims/updateClaimStatus',
  async ({ id, status, comments }: { id: number; status: number; comments?: string }, { rejectWithValue }) => {
    try {
      const updatedClaim = await claimService.updateClaimStatus(id, status, comments);
      return updatedClaim;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const claimsSlice = createSlice({
  name: 'claims',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    setClaims: (state, action: PayloadAction<ClaimResponseDto[]>) => {
      state.claims = action.payload;
    },
    setCurrentClaim: (state, action: PayloadAction<ClaimResponseDto | null>) => {
      state.currentClaim = action.payload;
    },
    addClaim: (state, action: PayloadAction<ClaimResponseDto>) => {
      state.claims.unshift(action.payload);
      state.myClaims.unshift(action.payload);
    },
    updateClaim: (state, action: PayloadAction<ClaimResponseDto>) => {
      const index = state.claims.findIndex(claim => claim.claimId === action.payload.claimId);
      if (index !== -1) {
        state.claims[index] = action.payload;
      }
      if (state.currentClaim?.claimId === action.payload.claimId) {
        state.currentClaim = action.payload;
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Create claim
      .addCase(createClaimAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createClaimAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.claims.unshift(action.payload);
        state.myClaims.unshift(action.payload);
      })
      .addCase(createClaimAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch my claims
      .addCase(fetchMyClaimsAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyClaimsAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.myClaims = action.payload;
      })
      .addCase(fetchMyClaimsAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch claim by ID
      .addCase(fetchClaimByIdAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchClaimByIdAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.currentClaim = action.payload;
      })
      .addCase(fetchClaimByIdAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch pending approvals
      .addCase(fetchPendingApprovalsAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPendingApprovalsAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.pendingApprovals = action.payload;
      })
      .addCase(fetchPendingApprovalsAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Update claim status
      .addCase(updateClaimStatusAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateClaimStatusAsync.fulfilled, (state, action) => {
        state.loading = false;
        const updatedClaim = action.payload;
        // Update claim in all relevant arrays
        const updateClaimInArray = (claims: ClaimResponseDto[]) => {
          const index = claims.findIndex(claim => claim.claimId === updatedClaim.claimId);
          if (index !== -1) {
            claims[index] = updatedClaim;
          }
        };
        updateClaimInArray(state.claims);
        updateClaimInArray(state.myClaims);
        updateClaimInArray(state.pendingApprovals);
        if (state.currentClaim?.claimId === updatedClaim.claimId) {
          state.currentClaim = updatedClaim;
        }
      })
      .addCase(updateClaimStatusAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setLoading,
  setError,
  setClaims,
  setCurrentClaim,
  addClaim,
  updateClaim,
  clearError,
} = claimsSlice.actions;



export default claimsSlice.reducer;