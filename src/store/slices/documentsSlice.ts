import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { documentService } from '../../services/documentService';
import type { DocumentResponseDto } from '../../services/documentService';

interface DocumentsState {
  documents: DocumentResponseDto[];
  loading: boolean;
  error: string | null;
}

const initialState: DocumentsState = {
  documents: [],
  loading: false,
  error: null,
};

export const fetchDocumentsByClaimAsync = createAsyncThunk(
  'documents/fetchByClaimId',
  async (claimId: number, { rejectWithValue }) => {
    try {
      return await documentService.getDocumentsByClaimId(claimId);
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const documentsSlice = createSlice({
  name: 'documents',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDocumentsByClaimAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDocumentsByClaimAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.documents = action.payload;
      })
      .addCase(fetchDocumentsByClaimAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError } = documentsSlice.actions;
export default documentsSlice.reducer;