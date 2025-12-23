import { api, uploadFile } from './apiClient';
import { DOCUMENT_ENDPOINTS } from '../constants/apiEndpoints';

export interface DocumentResponseDto {
  documentId: number;
  claimId: number;
  fileName: string;
  originalFileName: string;
  filePath: string;
  fileSize: number;
  contentType: string;
  uploadedAt: string;
  uploadedBy: number;
  uploaderName: string;
}

export const documentService = {
  // Upload document
  uploadDocument: async (
    file: File, 
    claimId: number, 
    onProgress?: (progress: number) => void
  ): Promise<DocumentResponseDto> => {
    const url = `${DOCUMENT_ENDPOINTS.UPLOAD}?claimId=${claimId}`;
    return uploadFile(url, file, onProgress);
  },

  // Get documents by claim ID
  getDocumentsByClaimId: async (claimId: number): Promise<DocumentResponseDto[]> => {
    return api.get<DocumentResponseDto[]>(DOCUMENT_ENDPOINTS.GET_BY_CLAIM(claimId));
  },

  // Get claim documents (alias for consistency)
  getClaimDocuments: async (claimId: number): Promise<DocumentResponseDto[]> => {
    return documentService.getDocumentsByClaimId(claimId);
  },

  // Download document
  downloadDocument: async (documentId: number, fileName: string): Promise<void> => {
    try {
      const response = await fetch(`https://localhost:7232/api/ClaimDocument/${documentId}/download`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      
      if (!response.ok) {
        throw new Error('Download failed');
      }
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download error:', error);
      throw error;
    }
  },

  // Delete document
  deleteDocument: async (id: number): Promise<void> => {
    return api.delete(DOCUMENT_ENDPOINTS.DELETE(id));
  },
};