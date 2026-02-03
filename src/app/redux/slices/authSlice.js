import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  productCartCount,
  productWishlistCount,
  postCheckout,
  getUserAddressKey,
  notificationListData,
} from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { deleteCookie } from "cookies-next";

const initialState = {
  isAuthenticated: false,
  userInfo: {},
  wishCount: 0,
  cartCount: 0,
  socialInfo: {},
  userAddres: [],
  notificationList: [],
  notificationCount: 0,
  checkoutDetails: {},
  cartItemSelected: {},
  cartItemSelected: {},
  cartItemInfo: {},
  firebaseToken: null,
  sellerSearchProduct: "",
  buyerSearchProduct: "",
  selectedCategories: [],
};

export const updateWishlistCount = createAsyncThunk(
  "auth/updateWishlistCount",
  async (_, { dispatch }) => {
    try {
      const response = await productWishlistCount();
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        dispatch(setWishCount(response?.data?.count));
      }
    } catch (error) {
      console.error("Failed to fetch cart count:", error);
    }
  }
);

export const updateCartCount = createAsyncThunk(
  "auth/updateCartCount",
  async (_, { dispatch }) => {
    try {
      const response = await productCartCount();
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        dispatch(setCartCount(response?.data?.cart_count));
      }
    } catch (error) {
      console.error("Failed to fetch cart count:", error);
    }
  }
);

export const fetchUserAddress = createAsyncThunk(
  "auth/fetchUserAddress",
  async () => {
    try {
      const response = await getUserAddressKey();
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        return response?.data?.address_list;
      } else {
        throw new Error("Failed to fetch user addresses");
      }
    } catch (error) {
      console.error("Failed to fetch user addresses:", error);
      throw error;
    }
  }
);

export const fetchCheckoutAmount = createAsyncThunk(
  "auth/fetchCheckoutAmount",
  async (postData, { rejectWithValue }) => {
    try {
      const response = await postCheckout(postData);
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        return response?.data;
      } else {
        throw new Error("Failed to fetch checkout amount");
      }
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchNotificationList = createAsyncThunk(
  "auth/fetchNotificationList",
  async () => {
    const response = await notificationListData();
    if (response?.status_code === STATUS_CODES.SUCCESS) {
      return response?.data;
    }
    throw new Error("Failed to fetch notifications");
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    userLogoutClear: (state, action) => {
      state.pushNotificationData = {};
      state.firebaseToken = null;
      deleteCookie("isAuthenticated");
    },
    setFirebaseToken: (state, action) => {
      state.firebaseToken = action.payload;
    },
    handlelogin: (state, action) => {
      let response = action.payload;
      state.isAuthenticated = response?.user_detail?.authtoken;
      state.userInfo = response;
    },

    handleLogout: (state) => {
      state.provinceData = {};
      state.isAuthenticated = false;
      state.userInfo = {};
      state.wishCount = 0;
      state.cartCount = 0;
      state.userAddres = [];
      state.notificationList = [];
      state.notificationCount = 0;
      state.checkoutDetails = {};
      state.cartItemSelected = {};
      state.cartItemSelected = {};
      state.cartItemInfo = {};
      state.firebaseToken = null;
      state.sellerSearchProduct = "";
      state.buyerSearchProduct = "";
      state.selectedCategories = [];
    },
    updateSocialInfo: (state, action) => {
      state.socialInfo = action.payload;
    },
    setWishCount: (state, action) => {
      state.wishCount = action.payload;
    },
    setCartCount: (state, action) => {
      state.cartCount = action.payload;
    },
    setUserInfo: (state, action) => {
      state.userInfo = { ...action.payload };
    },
    updateBusinessInfo: (state, action) => {
      state.userInfo.business_info = action.payload;
    },
    updateCartItemSelected: (state, action) => {
      state.cartItemSelected = action.payload;
    },

    setNotificationList: (state, action) => {
      state.notificationList = action.payload;
    },

    setNotificationCount: (state, action) => {
      state.notificationCount = action.payload;
    },
    updateCartItemInfo: (state, action) => {
      state.cartItemInfo = action.payload;
    },
    headerSearchProduct: (state, action) => {
      state.sellerSearchProduct = action.payload;
      state.buyerSearchProduct = action.payload;
    },
    clearCartList: (state) => {
      state.checkoutDetails.cartList = [];
    },
    setSelectedCategories: (state, action) => {
      state.selectedCategories = action.payload;
    },
  },

  extraReducers: (builder) => {
    builder
      // Handling fetchUserAddress API
      .addCase(fetchUserAddress.fulfilled, (state, action) => {
        state.userAddres = action.payload;
      })
      .addCase(fetchUserAddress.rejected, (state, action) => {
        state.error = action.payload || action.error.message;
      })
      // Handling fetchCheckoutAmount API
      .addCase(fetchCheckoutAmount.pending, (state) => {
        state.error = null;
      })
      .addCase(fetchCheckoutAmount.fulfilled, (state, action) => {
        const { amount_details, cart_list } = action.payload;
        state.checkoutDetails = {
          amountDetails: amount_details,
          cartList: cart_list || {},
          sellId: cart_list?.[0]?.seller_id || null,
        };
      })
      .addCase(fetchCheckoutAmount.rejected, (state, action) => {
        state.error = action.payload || action.error.message;
      });

    builder
      .addCase(fetchNotificationList.pending, (state) => {
        state.error = null;
      })
      .addCase(fetchNotificationList.fulfilled, (state, action) => {
        state.notificationList = action.payload.notification;
        state.notificationCount = action.payload.count;
      })
      .addCase(fetchNotificationList.rejected, (state, action) => {
        console.error(action.error.message);
      });
  },
});

export const {
  userLogoutClear,
  setFirebaseToken,
  handlelogin,
  handleLogoutetWishCount,
  setWishCount,
  setCartCount,
  handleLogout,
  updateSocialInfo,
  setUserInfo,
  updateBusinessInfo,
  updateCartItemSelected,
  setNotificationList,
  setNotificationCount,
  updateCartItemInfo,
  headerSearchProduct,
  clearCartList,
  setSelectedCategories,
} = authSlice.actions;
export default authSlice.reducer;
