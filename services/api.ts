import * as SecureStore from 'expo-secure-store';
import type {
  SendCodeRequest,
  SendCodeResponse,
  VerifyCodeRequest,
  VerifyCodeResponse,
  GetMeResponse,
  LogoutResponse,
  GetModelsRequest,
  GetModelsResponse,
  GetModelDetailResponse,
  DownloadModelResponse,
  ErrorResponse,
} from '@/types/api';

// API 配置
const API_BASE_URL = __DEV__ ? 'http://localhost:4000' : 'https://api.lumi-web.com';

const TOKEN_KEY = 'auth-token';

// Token 管理
export const tokenManager = {
  async getToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(TOKEN_KEY);
    } catch (error) {
      console.error('Failed to get token:', error);
      return null;
    }
  },

  async setToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    } catch (error) {
      console.error('Failed to set token:', error);
    }
  },

  async removeToken(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    } catch (error) {
      console.error('Failed to remove token:', error);
    }
  },
};

// API 请求封装
class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T | ErrorResponse> {
    const url = `${this.baseUrl}${endpoint}`;
    const token = await tokenManager.getToken();

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    // 如果有token，添加到headers（注意：API使用Cookie，这里可能需要调整）
    if (token) {
      headers['Cookie'] = `${TOKEN_KEY}=${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        credentials: 'include', // 包含 cookies
      });

      // 从响应头中提取token（如果有Set-Cookie）
      const setCookie = response.headers.get('set-cookie');
      if (setCookie) {
        const tokenMatch = setCookie.match(/auth-token=([^;]+)/);
        if (tokenMatch) {
          await tokenManager.setToken(tokenMatch[1]);
        }
      }

      const data = await response.json();

      if (!response.ok) {
        return data as ErrorResponse;
      }

      return data as T;
    } catch (error) {
      console.error('API request failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Network error',
        code: 'NETWORK_ERROR',
      } as ErrorResponse;
    }
  }

  // 发送验证码
  async sendCode(payload: SendCodeRequest): Promise<SendCodeResponse | ErrorResponse> {
    return this.request<SendCodeResponse>('/api/auth/send-code', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // 验证码登录
  async verifyCode(payload: VerifyCodeRequest): Promise<VerifyCodeResponse | ErrorResponse> {
    return this.request<VerifyCodeResponse>('/api/auth/verify-code', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  // 获取当前用户信息
  async getMe(): Promise<GetMeResponse | ErrorResponse> {
    return this.request<GetMeResponse>('/api/auth/me', {
      method: 'GET',
    });
  }

  // 退出登录
  async logout(): Promise<LogoutResponse | ErrorResponse> {
    const result = await this.request<LogoutResponse>('/api/auth/logout', {
      method: 'POST',
    });
    await tokenManager.removeToken();
    return result;
  }

  // 获取模型列表
  async getModels(params?: GetModelsRequest): Promise<GetModelsResponse | ErrorResponse> {
    const queryParams = new URLSearchParams();

    if (params?.sortBy) {
      queryParams.append('sortBy', params.sortBy);
    }
    if (params?.limit !== undefined) {
      queryParams.append('limit', params.limit.toString());
    }
    if (params?.offset !== undefined) {
      queryParams.append('offset', params.offset.toString());
    }

    const queryString = queryParams.toString();
    const endpoint = queryString ? `/api/gallery/models?${queryString}` : '/api/gallery/models';

    return this.request<GetModelsResponse>(endpoint, {
      method: 'GET',
    });
  }

  // 获取模型详情
  async getModelDetail(id: string): Promise<GetModelDetailResponse | ErrorResponse> {
    return this.request<GetModelDetailResponse>(`/api/gallery/models/${id}`, {
      method: 'GET',
    });
  }

  // 增加模型下载计数
  async downloadModel(id: string): Promise<DownloadModelResponse | ErrorResponse> {
    return this.request<DownloadModelResponse>(`/api/gallery/models/${id}/download`, {
      method: 'POST',
    });
  }
}

// 导出 API 实例
export const api = new ApiClient(API_BASE_URL);

// 辅助函数：判断是否为错误响应
export function isErrorResponse(response: unknown): response is ErrorResponse {
  return (response as ErrorResponse).success === false;
}
