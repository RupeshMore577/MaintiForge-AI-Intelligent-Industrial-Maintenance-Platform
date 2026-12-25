
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

const TOKEN_KEY = "maintiforge-token";
const USER_KEY = "maintiforge-user";

export type UserRole =
  | "OPERATOR"
  | "MAINTENANCE_ENGINEER"
  | "FACTORY_MANAGER";

export interface AuthUser {
  id: number;
  fullName: string;
  firstName: string | null;
  lastName: string | null;
  profilePhotoUrl: string | null;
  email: string;
  role: UserRole;
  enabled: boolean;
  createdAt: string;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: AuthUser;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
}

export interface ProfileUpdateRequest {
  firstName: string;
  lastName: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface ProfilePhotoResponse {
  profilePhotoUrl: string;
}

function getAuthHeaders(): Headers {
  const headers = new Headers();
  const token = localStorage.getItem(TOKEN_KEY);

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return headers;
}

async function getErrorMessage(response: Response): Promise<string> {
  let message = `Request failed (${response.status})`;

  try {
    const error = await response.json();
    message =
      error.message ||
      error.detail ||
      error.error ||
      message;
  } catch {
    // Keep default error message.
  }

  return message;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = getAuthHeaders();

  new Headers(options.headers).forEach((value, key) => {
    headers.set(key, value);
  });

  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  if (response.status === 204) {
    return undefined as T;
  }

  if (response.status === 204 || response.headers.get("content-length") === "0") {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

function saveUser(user: AuthUser): void {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export const authApi = {
  async login(email: string, password: string): Promise<LoginResponse> {
    const result = await request<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    localStorage.setItem(TOKEN_KEY, result.accessToken);
    saveUser(result.user);

    return result;
  },

  async register(data: RegisterRequest): Promise<AuthUser> {
    return request<AuthUser>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async getProfile(): Promise<AuthUser> {
    const user = await request<AuthUser>("/auth/profile");
    saveUser(user);
    return user;
  },

  async updateProfile(
    data: ProfileUpdateRequest
  ): Promise<AuthUser> {
    const user = await request<AuthUser>("/auth/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    });

    saveUser(user);
    return user;
  },

  async changePassword(
    data: ChangePasswordRequest
  ): Promise<void> {
    await request<void>("/auth/change-password", {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  async uploadProfilePhoto(file: File): Promise<ProfilePhotoResponse> {
    const formData = new FormData();
    formData.append("file", file);

    const result = await request<ProfilePhotoResponse>(
      "/auth/profile/photo",
      {
        method: "POST",
        body: formData,
      }
    );

    // Refresh the stored user with the new photo URL.
    await this.getProfile();

    return result;
  },

  async getProfilePhoto(): Promise<Blob> {
    const photoUrl = this.getUser()?.profilePhotoUrl;

    if (!photoUrl) {
      throw new Error("No profile photo is available");
    }

    const response = await fetch(
      `http://localhost:8080${photoUrl}`,
      {
        headers: getAuthHeaders(),
      }
    );

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.blob();
  },

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  },

  getUser(): AuthUser | null {
    const storedUser = localStorage.getItem(USER_KEY);

    if (!storedUser) return null;

    try {
      return JSON.parse(storedUser) as AuthUser;
    } catch {
      localStorage.removeItem(USER_KEY);
      return null;
    }
  },

  isAuthenticated(): boolean {
    return Boolean(this.getToken() && this.getUser());
  },
};

export const api = {
  get: <T>(endpoint: string) =>
    request<T>(endpoint),

  post: <T>(endpoint: string, data: unknown) =>
    request<T>(endpoint, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  put: <T>(endpoint: string, data: unknown) =>
    request<T>(endpoint, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  patch: <T>(endpoint: string, data?: unknown) =>
    request<T>(endpoint, {
      method: "PATCH",
      body: data === undefined ? undefined : JSON.stringify(data),
    }),

  delete: <T>(endpoint: string) =>
    request<T>(endpoint, { method: "DELETE" }),
};
