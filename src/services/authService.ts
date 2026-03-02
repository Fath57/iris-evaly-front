import axiosInstance from '../lib/axios';

export interface Student {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  student_number: string;
  phone?: string;
  birth_date?: string;
  profile_completed?: boolean;
  classes?: any[];
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  data: {
    student: Student;
    token: string;
  };
  message: string;
}

export interface LoginErrorResponse {
  success: boolean;
  message: string;
  requires_password_setup?: boolean;
}

export interface SetupPasswordRequest {
  email: string;
  password: string;
  password_confirmation: string;
}

export interface ChangePasswordRequest {
  current_password: string;
  password: string;
  password_confirmation: string;
}

export interface ChangePasswordResponse {
  success: boolean;
  message: string;
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const response = await axiosInstance.post<LoginResponse>('/api/students/login', {
      email: credentials.email,
      password: credentials.password,
    });
    return response.data;
  },

  async setupPassword(data: SetupPasswordRequest): Promise<LoginResponse> {
    const response = await axiosInstance.post<LoginResponse>('/api/students/setup-password', data);
    return response.data;
  },

  async changePassword(data: ChangePasswordRequest): Promise<ChangePasswordResponse> {
    const response = await axiosInstance.post<ChangePasswordResponse>('/api/students/change-password', data);
    return response.data;
  },

  async logout(): Promise<void> {
    await axiosInstance.post('/api/students/logout');
  },

  async getProfile(): Promise<Student> {
    const response = await axiosInstance.get<{ success: boolean; data: Student }>('/api/students/profile');
    return response.data.data;
  },

  async updateProfile(data: Partial<Student>): Promise<Student> {
    const response = await axiosInstance.put<{ success: boolean; data: Student }>('/api/students/profile', data);
    return response.data.data;
  },
};
