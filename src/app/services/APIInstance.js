import axios from "axios";
import { DEVICE_TYPE, localStorageKeys, ROUTES } from "../utils/Constant";
import { STATUS_CODES } from "../utils/statusCode";
import { getErrorMessage } from "../utils/errorCodes";
import Toster from "../utils/Toaster";
import moment from "moment-timezone";
import { deleteCookie, getCookie, setCookie } from "cookies-next";
import { handleLogout } from "../redux/slices/authSlice";
import { store } from "../redux/store";

const API_BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

// const language = getCookie("localLanguage");
// const savedLanguage = localStorage.getItem("localLanguage");

const apiInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Device-Type": DEVICE_TYPE.TYPE,
    // "Device-Id": deviceIdForLocal,
    // "Device-Token": localStorage.getItem(process.env.NEXT_PUBLIC_FIREBASE_TOKEN)
    // ? localStorage.getItem(process.env.NEXT_PUBLIC_FIREBASE_TOKEN)
    // : localStorage.getItem(process.env.NEXT_PUBLIC_DEVICE_TOKEN),
    // "Device-Language": language || savedLanguage || "en", // Dynamically set language
    "Device-Timezone": moment.tz.guess(),
  },
});

apiInstance.interceptors.request.use(
  (config) => {
    let deviceIdForLocal = "";
    if (typeof window !== "undefined") {
      deviceIdForLocal = localStorage.getItem(
        process.env.NEXT_PUBLIC_DEVICE_ID
      );
    }

    if (!deviceIdForLocal) {
      const uint32 = window.crypto.getRandomValues(new Uint32Array(1))[0];
      deviceIdForLocal = uint32.toString(32);
      localStorage.setItem(process.env.NEXT_PUBLIC_DEVICE_ID, deviceIdForLocal);
    }

    let deviceToken = "";
    if (typeof window !== "undefined") {
      deviceToken = localStorage.getItem(process.env.NEXT_PUBLIC_DEVICE_TOKEN);
    }

    if (!deviceToken) {
      const uint32 = window.crypto.getRandomValues(new Uint32Array(1))[0];
      deviceToken = uint32.toString(32);
      localStorage.setItem(process.env.NEXT_PUBLIC_DEVICE_TOKEN, deviceToken);
    }

    const dynamicLanguage =
      getCookie("localLanguage") ||
      localStorage.getItem("localLanguage") ||
      "es";
    config.headers["Device-Language"] = dynamicLanguage;
    config.headers["Device-Id"] = deviceIdForLocal;
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add interceptors to include token and handle response codes
apiInstance.interceptors.request.use(
  (config) => {
    const token = getCookie("isAuthenticated"); // Fetch token from local storage
    if (token) {
      // config.headers["access-token"] = token; // Add the 'access-token' header
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiInstance.interceptors.response.use(
  (response) => {
    // const code = response?.data?.status_code;
    const code =
      response?.data?.status_code ||
      (response?.data?.status === "fail"
        ? STATUS_CODES.VALIDATION_ERROR
        : STATUS_CODES.SUCCESS);
    if (code === STATUS_CODES.VALIDATION_ERROR) {
      const msg = response?.data?.message;
      if (msg) {
        Toster(msg, "error");
      }
    } else if (code !== STATUS_CODES.SUCCESS) {
      Toster(t(getErrorMessage(code)), "error");
      return Promise.reject(response);
    }
    return response;
  },
  (error) => {
    const errRes = error.response?.data;
    const errResLang = error.response?.config?.headers["Device-Language"];

    if (
      errRes?.status_code == STATUS_CODES.BAD_REQUEST &&
      (errRes.error_type == "ACCESS_DENIED" ||
        errRes.error_type == "USER_NOT_FOUND" ||
        errRes.error_type == "ACCOUNT_INACTIVE" ||
        errRes.error_type == "ACCOUNT_BLOCKED" ||
        errRes.error_type == "SESSION_EXPIRED" ||
        errRes.error_type == "INVALID_TOKEN" ||
        errRes.error_type == "INVALID_USER_TYPE")
    ) {
      if (errRes.error_type == "INVALID_USER_TYPE") {
        Toster(error.response?.data?.message, "error");
      } else {
        if (errResLang == "en") {
          Toster("Your session is expired, please login again", "error");
        } else {
          Toster(
            "Su sesión ha caducado, por favor inicie sesión de nuevo",
            "error"
          );
        }
      }

      deleteCookie("isAuthenticated");
      deleteCookie("userData");
      deleteCookie("userResponse");
      setCookie("localLanguage", "es");
      localStorage.setItem("localLanguage", "es");
      // Dispatch Redux Logout
      if (typeof window !== "undefined") {
        store.dispatch(handleLogout());
      }
      window.location.href = "/" + "es" + ROUTES.LOGIN;
      return false;
    }
    if (error.response?.data?.status_code) {
      Toster(error.response?.data?.message, "error");
      return Promise.reject(error);
    }
  }
);

// API methods
export const getMethod = async (url, params) => {
  const response = await apiInstance.get(url, { params });
  return response.data;
};

// export const postMethod = async (url, data, headerData={}) => {
//   const headers = headerData;
//   const response = await apiInstance.post(url, data,{headers});
//   return response.data;
// };

export const postMethod = async (url, data) => {
  const response = await apiInstance.post(url, data);
  return response.data;
};

export const putMethod = async (url, data) => {
  const response = await apiInstance.put(url, data);
  return response.data;
};

export const deleteMethod = async (url) => {
  const response = await apiInstance.delete(url);
  return response.data;
};

export const patchMethod = async (url, data) => {
  const response = await apiInstance.patch(url, data);
  return response.data;
};
