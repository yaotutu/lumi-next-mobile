// API 响应基础类型
export interface SuccessResponse {
  success: true;
  message?: string;
}

export interface ErrorResponse {
  success: false;
  error: string;
  code: string;
  details?: unknown;
}

// 用户类型
export interface User {
  id: string;
  email: string;
  name: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// 认证相关
export interface SendCodeRequest {
  email: string;
}

export interface SendCodeResponse extends SuccessResponse {}

export interface VerifyCodeRequest {
  email: string;
  code: string;
}

export interface VerifyCodeResponse {
  success: true;
  data: {
    user: User;
    message: string;
  };
}

export interface GetMeResponse {
  success: true;
  data: {
    user: User;
  };
}

export interface LogoutResponse extends SuccessResponse {}

// 模型相关类型
export interface GalleryModel {
  id: string;
  name: string;
  description?: string;
  previewImageUrl?: string;
  modelUrl?: string;
  creatorId: string;
  creatorName?: string;
  likeCount: number;
  downloadCount: number;
  viewCount: number;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface GetModelsRequest {
  sortBy?: 'latest' | 'popular';
  limit?: number;
  offset?: number;
}

export interface GetModelsResponse {
  success: true;
  data: {
    models: GalleryModel[];
    total: number;
    hasMore: boolean;
  };
}

export interface GetModelDetailResponse {
  success: true;
  data: GalleryModel;
}

export interface DownloadModelResponse extends SuccessResponse {}
