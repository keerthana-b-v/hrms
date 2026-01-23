// import axios from "axios"

// const API_URL =
//   typeof window !== "undefined" && window.__ENV__
//     ? window.__ENV__.VITE_API_URL
//     : import.meta.env.VITE_API_URL || "http://localhost:5000"

// const api = axios.create({
//   baseURL: API_URL,
//   headers: {
//     "Content-Type": "application/json",
//   },
// })

// // Add token to requests
// api.interceptors.request.use((config) => {
//   const token = localStorage.getItem("authToken")
//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`
//   }
//   return config
// })

// export const loginWithPassword = async (email, password) => {
//   try {
//     const response = await api.post("/auth/login-password", { email, password })
//     return response.data
//   } catch (error) {
//     throw error.response?.data || error
//   }
// }

// export const requestPasswordResetOTP = async (email) => {
//   try {
//     const response = await api.post("/auth/request-otp", { email })
//     return response.data
//   } catch (error) {
//     throw error.response?.data || error
//   }
// }

// export const verifyPasswordResetOTP = async (email, otp) => {
//   try {
//     const response = await api.post("/auth/verify-otp", { email, otp })
//     return response.data
//   } catch (error) {
//     throw error.response?.data || error
//   }
// }

// export const resetPassword = async (resetToken, newPassword, confirmPassword) => {
//   try {
//     const response = await api.post("/auth/reset-password", {
//       reset_token: resetToken,
//       new_password: newPassword,
//       confirm_password: confirmPassword,
//     })
//     return response.data
//   } catch (error) {
//     throw error.response?.data || error
//   }
// }

// export const verifyOTP = async (email, otp) => {
//   try {
//     const response = await api.post("/auth/verify-otp", { email, otp })
//     return response.data
//   } catch (error) {
//     throw error.response?.data || error
//   }
// }

// export const getDashboardData = async (departmentId) => {
//   try {
//     const params = departmentId ? { department_id: departmentId } : {}
//     const response = await api.get("/dashboard", { params })
//     return response.data
//   } catch (error) {
//     throw error.response?.data || error
//   }
// }

// export const getEmployeeDashboardData = async () => {
//   try {
//     const response = await api.get("/dashboard/employee")
//     return response.data
//   } catch (error) {
//     throw error.response?.data || error
//   }
// }

// export const getDepartments = async () => {
//   try {
//     const response = await api.get("/api/employee/departments")
//     return response.data.data
//   } catch (error) {
//     console.error("[v0] Error in getDepartments:", error.message)
//     throw error.response?.data || error
//   }
// }

// export const getJobTitles = async (departmentId) => {
//   try {
//     const response = await api.get("/api/employee/job-titles", {
//       params: { department_id: departmentId },
//     })
//     console.log("[v0] Job titles API response:", response.data)
//     return response.data.data
//   } catch (error) {
//     console.error("[v0] Error in getJobTitles:", error.message)
//     throw error.response?.data || error
//   }
// }

// export const getManagers = async (departmentId) => {
//   try {
//     const response = await api.get("/api/employee/managers", {
//       params: { department_id: departmentId },
//     })
//     console.log("[v0] Managers API response:", response.data)
//     return response.data.data
//   } catch (error) {
//     console.error("[v0] Error in getManagers:", error.message)
//     throw error.response?.data || error
//   }
// }

// export const registerEmployee = async (formData) => {
//   try {
//     const response = await api.post("/employee/register", formData)
//     return response.data
//   } catch (error) {
//     throw error.response?.data || error
//   }
// }

// export const uploadFile = async (file) => {
//   try {
//     const formData = new FormData()
//     formData.append("file", file)

//     const response = await api.post("/employee/upload", formData, {
//       headers: {
//         "Content-Type": "multipart/form-data",
//       },
//     })
//     return response.data
//   } catch (error) {
//     throw error.response?.data || error
//   }
// }

// export default api

// src/services/api.js

// import axios from "axios"
// // 🔥 FIX: Import only the required utility functions from utils/auth
// import { getToken, logout } from "../utils/auth"

// const API_URL =
//   typeof window !== "undefined" && window.__ENV__
//     ? window.__ENV__.VITE_API_URL
//     : import.meta.env.VITE_API_URL || "http://localhost:5000"

// const api = axios.create({
//   baseURL: API_URL,
//   headers: {
//     "Content-Type": "application/json",
//   },
// })

// // --- AXIOS INTERCEPTORS ---

// // 1. Request Interceptor (Add token to outgoing requests)
// api.interceptors.request.use((config) => {
//   const token = getToken() // Use the imported function
//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`
//   }
//   return config
// })

// // 2. CRITICAL Response Interceptor (Handle global Unauthorized/Forbidden errors)
// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     const originalRequest = error.config

//     // Check if the error is a 401 or 403 response
//     if (error.response?.status === 401 || error.response?.status === 403) {
//       const isAuthRoute = ['/auth/login-password', '/auth/verify-otp', '/auth/reset-password'].some(route => originalRequest.url.includes(route));

//       if (!isAuthRoute) {
//         console.error("[AXIOS INTERCEPTOR] Global 401/403 detected. Logging out.")
//         logout() // Use the imported logout function
//       }
//     }
//     return Promise.reject(error)
//   }
// );

// // --- API FUNCTIONS (UNMODIFIED) ---

// export const loginWithPassword = async (email, password) => {
//   try {
//     const response = await api.post("/auth/login-password", { email, password })
//     console.log("[v0] API Response:", response.data)
//     return response.data
//   } catch (error) {
//     console.log("[v0] API Error:", error.response?.data || error)
//     throw error.response?.data || error
//   }
// }

// export const requestPasswordResetOTP = async (email) => {
//   try {
//     const response = await api.post("/auth/request-otp", { email })
//     return response.data
//   } catch (error) {
//     throw error.response?.data || error
//   }
// }

// export const verifyPasswordResetOTP = async (email, otp) => {
//   try {
//     const response = await api.post("/auth/verify-otp", { email, otp })
//     return response.data
//   } catch (error) {
//     throw error.response?.data || error
//   }
// }

// export const resetPassword = async (resetToken, newPassword, confirmPassword) => {
//   try {
//     const response = await api.post("/auth/reset-password", {
//       reset_token: resetToken,
//       new_password: newPassword,
//       confirm_password: confirmPassword,
//     })
//     return response.data
//   } catch (error) {
//     throw error.response?.data || error
//   }
// }

// export const verifyOTP = async (email, otp) => {
//   try {
//     const response = await api.post("/auth/verify-otp", { email, otp })
//     return response.data
//   } catch (error) {
//     throw error.response?.data || error
//   }
// }

// export const getDashboardData = async (departmentId) => {
//   try {
//     const params = departmentId ? { department_id: departmentId } : {}
//     const response = await api.get("/dashboard", { params })
//     return response.data
//   } catch (error) {
//     throw error.response?.data || error
//   }
// }

// export const getEmployeeDashboardData = async () => {
//   try {
//     const response = await api.get("/dashboard/employee")
//     return response.data
//   } catch (error) {
//     throw error.response?.data || error
//   }
// }

// export const getDepartments = async () => {
//   try {
//     const response = await api.get("/api/employee/departments")
//     return response.data.data
//   } catch (error) {
//     console.error("[v0] Error in getDepartments:", error.message)
//     throw error.response?.data || error
//   }
// }

// export const getJobTitles = async (departmentId) => {
//   try {
//     const response = await api.get("/api/employee/job-titles", {
//       params: { department_id: departmentId },
//     })
//     console.log("[v0] Job titles API response:", response.data)
//     return response.data.data
//   } catch (error) {
//     console.error("[v0] Error in getJobTitles:", error.message)
//     throw error.response?.data || error
//   }
// }

// export const getManagers = async (departmentId) => {
//   try {
//     const response = await api.get("/api/employee/managers", {
//       params: { department_id: departmentId },
//     })
//     console.log("[v0] Managers API response:", response.data)
//     return response.data.data
//   } catch (error) {
//     console.error("[v0] Error in getManagers:", error.message)
//     throw error.response?.data || error
//   }
// }

// export const registerEmployee = async (formData) => {
//   try {
//     const response = await api.post("/employee/register", formData)
//     return response.data
//   } catch (error) {
//     throw error.response?.data || error
//   }
// }

// export const uploadFile = async (file) => {
//   try {
//     const formData = new FormData()
//     formData.append("file", file)

//     const response = await api.post("/employee/upload", formData, {
//       headers: {
//         "Content-Type": "multipart/form-data",
//       },
//     })
//     return response.data
//   } catch (error) {
//     throw error.response?.data || error
//   }
// }

// export default api

import axios from "axios"
import { getToken, logout } from "../utils/auth"

const API_URL =
  typeof window !== "undefined" && window.__ENV__
    ? window.__ENV__.VITE_API_URL
    : import.meta.env.VITE_API_URL || "http://localhost:5000"

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

// --- AXIOS INTERCEPTORS ---

// 1. Request Interceptor (Add token to outgoing requests)
api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 2. Response Interceptor (Handle global Unauthorized/Forbidden errors)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const originalRequest = error.config

    // Check if the error is a 401 or 403 response
    if (error.response?.status === 401 || error.response?.status === 403) {
      const isAuthRoute = ['/auth/login-password', '/auth/verify-otp', '/auth/reset-password'].some(route => originalRequest.url.includes(route));

      if (!isAuthRoute) {
        console.error("[AXIOS INTERCEPTOR] Global 401/403 detected. Logging out.")
        logout()
      }
    }
    return Promise.reject(error)
  }
);

// --- API FUNCTIONS ---

export const loginWithPassword = async (email, password) => {
  try {
    const response = await api.post("/auth/login-password", { email, password })
    console.log("[v0] API Response:", response.data)
    return response.data
  } catch (error) {
    console.log("[v0] API Error:", error.response?.data || error)
    throw error.response?.data || error
  }
}

export const requestPasswordResetOTP = async (email) => {
  try {
    const response = await api.post("/auth/request-otp", { email })
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

export const verifyPasswordResetOTP = async (email, otp) => {
  try {
    const response = await api.post("/auth/verify-otp", { email, otp })
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

export const resetPassword = async (resetToken, newPassword, confirmPassword) => {
  try {
    const response = await api.post("/auth/reset-password", {
      reset_token: resetToken,
      new_password: newPassword,
      confirm_password: confirmPassword,
    })
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

export const verifyOTP = async (email, otp) => {
  try {
    const response = await api.post("/auth/verify-otp", { email, otp })
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

export const getDashboardData = async (departmentId) => {
  try {
    const params = departmentId ? { department_id: departmentId } : {}
    const response = await api.get("/dashboard", { params })
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

export const getEmployeeDashboardData = async () => {
  try {
    const response = await api.get("/dashboard/employee")
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

export const getDepartments = async () => {
  try {
    const response = await api.get("/api/employee/departments")
    return response.data.data
  } catch (error) {
    console.error("[v0] Error in getDepartments:", error.message)
    throw error.response?.data || error
  }
}

export const getJobTitles = async (departmentId) => {
  try {
    const response = await api.get("/api/employee/job-titles", {
      params: { department_id: departmentId },
    })
    console.log("[v0] Job titles API response:", response.data)
    return response.data.data
  } catch (error) {
    console.error("[v0] Error in getJobTitles:", error.message)
    throw error.response?.data || error
  }
}

export const getManagers = async (departmentId) => {
  try {
    const response = await api.get("/api/employee/managers", {
      params: { department_id: departmentId },
    })
    console.log("[v0] Managers API response:", response.data)
    return response.data.data
  } catch (error) {
    console.error("[v0] Error in getManagers:", error.message)
    throw error.response?.data || error
  }
}

// 🔥 UPDATED: Added /api prefix to be consistent with getDepartments
export const registerEmployee = async (formData) => {
  try {
    const response = await api.post("/api/employee/register", formData)
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

// 🔥 UPDATED: Added /api prefix
export const uploadFile = async (file) => {
  try {
    const formData = new FormData()
    formData.append("file", file)

    const response = await api.post("/api/employee/upload", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

export const getOnboardingProgress = async () => {
  try {
    const response = await api.get("/api/onboarding/progress")
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

export const submitOnboarding = async (data) => {
  try {
    const response = await api.post("/api/onboarding/submit", data)
    return response.data
  } catch (error) {
    throw error.response?.data || error
  }
}

export default api