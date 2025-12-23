import { api } from './apiClient';
import { COMMENT_ENDPOINTS } from '../constants/apiEndpoints';

export interface CommentCreateDto {
  claimId: number;
  comment: string;
  isInternal?: boolean;
}

export interface CommentResponseDto {
  commentId: number;
  claimId: number;
  userId: number;
  comment: string;
  isInternal: boolean;
  createdAt: string;
  userName: string;
}

export const commentService = {
  // Add comment
  addComment: async (commentData: CommentCreateDto): Promise<CommentResponseDto> => {
    return api.post<CommentResponseDto>(COMMENT_ENDPOINTS.CREATE, commentData);
  },

  // Get comments by claim ID
  getCommentsByClaimId: async (claimId: number): Promise<CommentResponseDto[]> => {
    return api.get<CommentResponseDto[]>(COMMENT_ENDPOINTS.GET_BY_CLAIM(claimId));
  },

  // Delete comment
  deleteComment: async (id: number): Promise<void> => {
    return api.delete(COMMENT_ENDPOINTS.DELETE(id));
  },
};