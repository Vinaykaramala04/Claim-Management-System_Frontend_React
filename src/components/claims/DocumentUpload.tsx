import React, { useState, useEffect } from 'react';
import { Upload, Button, message, List, Space, Spin } from 'antd';
import { UploadOutlined, EyeOutlined, DownloadOutlined, FileOutlined } from '@ant-design/icons';
import { documentService } from '../../services/documentService';
import type { DocumentResponseDto } from '../../services/documentService';

interface DocumentUploadProps {
  claimId: number;
  onUploadSuccess?: () => void;
}

export const DocumentUpload: React.FC<DocumentUploadProps> = ({ claimId, onUploadSuccess }) => {
  const [uploading, setUploading] = useState(false);
  const [documents, setDocuments] = useState<DocumentResponseDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDocuments();
  }, [claimId]);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const docs = await documentService.getClaimDocuments(claimId);
      setDocuments(docs || []);
    } catch (error: any) {
      console.error('Error fetching documents:', error);
      // Don't show error message for missing documents, just show empty state
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (file: File) => {
    setUploading(true);
    try {
      await documentService.uploadDocument(file, claimId);
      message.success('Document uploaded successfully');
      onUploadSuccess?.();
      fetchDocuments(); // Refresh document list
    } catch (error: any) {
      message.error(error.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (documentId: number, fileName: string) => {
    try {
      await documentService.downloadDocument(documentId, fileName);
    } catch (error: any) {
      message.error('Download failed');
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (loading) {
    return <Spin size="small" />;
  }

  return (
    <div>
      <Upload
        beforeUpload={(file) => {
          handleUpload(file);
          return false;
        }}
        showUploadList={false}
        style={{ marginBottom: 16 }}
      >
        <Button icon={<UploadOutlined />} loading={uploading} block>
          Upload Document
        </Button>
      </Upload>
      
      {documents.length > 0 && (
        <List
          size="small"
          dataSource={documents}
          renderItem={(doc) => (
            <List.Item
              actions={[
                <Button
                  key="download"
                  type="link"
                  size="small"
                  icon={<DownloadOutlined />}
                  onClick={() => handleDownload(doc.documentId, doc.originalFileName)}
                >
                  Download
                </Button>
              ]}
            >
              <List.Item.Meta
                avatar={<FileOutlined />}
                title={doc.originalFileName}
                description={`${formatFileSize(doc.fileSize)} • ${new Date(doc.uploadedAt).toLocaleDateString()} • ${doc.uploaderName}`}
              />
            </List.Item>
          )}
        />
      )}
      
      {documents.length === 0 && (
        <div style={{ textAlign: 'center', color: '#999', padding: '16px 0' }}>
          No documents uploaded
        </div>
      )}
    </div>
  );
};