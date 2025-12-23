import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { commentService } from '../../services/commentService';
import type { CommentCreateDto, CommentResponseDto } from '../../services/commentService';

interface CommentsState {
  comments: CommentResponseDto[];
  loading: boolean;
  error: string | null;
}

const initialState: CommentsState = {
  comments: [],
  loading: false,
  error: null,
};

export const fetchCommentsByClaimAsync = createAsyncThunk(
  'comments/fetchByClaimId',
  async (claimId: number, { rejectWithValue }) => {
    try {
      return await commentService.getCommentsByClaimId(claimId);
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const addCommentAsync = createAsyncThunk(
  'comments/addComment',
  async (commentData: CommentCreateDto, { rejectWithValue }) => {
    try {
      return await commentService.addComment(commentData);
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const commentsSlice = createSlice({
  name: 'comments',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCommentsByClaimAsync.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCommentsByClaimAsync.fulfilled, (state, action) => {
        state.loading = false;
        state.comments = action.payload;
      })
      .addCase(fetchCommentsByClaimAsync.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(addCommentAsync.fulfilled, (state, action) => {
        state.comments.push(action.payload);
      });
  },
});

export const { clearError } = commentsSlice.actions;
export default commentsSlice.reducer;