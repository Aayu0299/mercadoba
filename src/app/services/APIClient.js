import {
  CATEGORY_LIST,
  HOME_CATEGORY_LIST,
  OPTION_BANNER,
  PRODUCT_LIST,
  SUPERMARKET_BANNER,
  SUPERMARKET_CATEGORY,
  COMBO_CATEGORY_KEY,
  SUPERMARKET_CATEGORY_KEY,
  PRODUCT_DETAIL,
  USER_SIGNUP,
  USER_LOGIN,
  PRODUCT_WISHLIST,
  PRODUCT_WISHLIST_COUNT,
  PROVINCE_LIST,
  MUNICIPALITY_LIST,
  REPORT_TITLE,
  REPORT_PRODUCT,
  MAKE_OFFER,
  FORGET_PASSWORD,
  PRODUCT_ADD_CART,
  PRODUCT_CART_COUNT,
  QUESTION_ANSWER,
  UPDATE_PROVINCE,
  RESEND_EMAIL,
  EMAIL_STATUS,
  PHONE_VERIFY,
  BUSINESS_INFO,
  PRODUCT_WISHLIST_LISTING,
  DELETE_WISHLIST_PRODUCT,
  PRODUCT_CART_LIST,
  CHECK_SOCIAL_SIGNUP,
  SOCIAL_SIGNUP,
  ADD_PROVINCE,
  REFERRAL_CODE,
  NEW_ORDER,
  ACCEPT_NEW_ORDER,
  CATEGORY_V1,
  BRAND_V1,
  VARIENT_V1,
  OFFER_LIST,
  OFFER_DETAIL,
  CHECKOUT_PRODUCT,
  COUPON_LIST,
  CHECK_COUPON,
  ADD_REFERRAL,
  SELLER_ADDRESS,
  USER_ADDRESS,
  USER_ADDRESS_STATUS,
  CART_CONFIRMATION,
  PAYMENT_TYPE,
  CARD_LIST,
  BMS_PAY,
  CHANGE_PASSWORD,
  FEEDBACK,
  USER_DELETE,
  USER_DETAILS,
  UPDATE_PROFILE,
  UPDATE_AVTAR,
  SWITCH_ACCOUNT,
  SWITCH_FORM,
  TRIPO_PAYMENT_LINK,
  NEW_PAYMENT,
  POLICY_CONTENT,
  BUYER_ORDER_DETAIL,
  NEW_ORDER_DETAIL,
  MY_ORDER,
  ORDER_TRACK_STATUS,
  ADD_ORDER_SIGNATURE,
  DISPUTE_INFO,
  UPDATE_DISPUTE_INFO,
  DISPUTE_TILTLE,
  SELLER_DETAILS,
  SELLER_UPDATE_PROFILE,
  SELLER_UPDATE_AVTAR,
  SHIPING_CHARGE_LIST,
  SHIPING_CHARGE_ADD,
  SHIPING_CHARGE_DELETE,
  SHIPING_CHARGE_UPDATE,
  BUYER_MY_ORDER,
  CANCEL_MY_ORDER,
  SEND_REVIEW,
  ADMIN_COMMISION,
  ADD_WAREHOUSE_ADDRESS,
  WAREHOUSE_ADDRESS_LIST,
  WAREHOUSE_DELETE,
  WAREHOUSE_ADDRESS_UPDATE,
  PROFILE_STATUS_CHANGE,
  PRODUCT_COMPONENT,
  WARRANTY,
  ADMIN_COMMISSION,
  PRODUCT_ATTACHMENTS,
  PRODUCT_DELETE_ATTACHMENTS,
  FEATURE_PRODUCT_ATTACHMENTS,
  FEATURE_PRODUCT_DELETE_ATTACHMENTS,
  PRODUCT,
  MY_PRODUCT,
  NOTIFICATION_LIST,
  NOTIFICATION_READ,
  REJECTED_ORDER,
  OFFER_ACCEPT_ACTION,
  DELETED_PRODUCT,
  RESTRE_DELETE_PRODUCT,
  MY_PRODUCT_LIST,
  PERMANENT_DELETE_PRODUCT,
  PROMOTE_LIST,
  WALLET,
  PRODUCT_RETURN,
  READY_TO_PICKUP,
  PROMOTE_PRODUCT,
  SELLER_LIST,
  WAREHOUSE_ADDRESS,
  WALLET_LIST,
  WALLET_AMOUNT,
  WITHDRAW_DETAIL,
  WALLET_AMOUNT_REQUEST_DELETE,
  ADD_WALLET_WITHDRAW,
  WALLET_PROVIENCE,
  GLOBAL_DISCOUNT,
  TEMPLATE,
  TRANSIT_TIME,
  EDIT_TEMPLATE,
  UPDATE_PRODUCT,
  TEMPLATE_SETTING,
  UPDATE_INTERNATIONAL,
  GET_REFFERAL,
  CHANGE_LANGUAGE,
  TRANSIT_TIME_LIST,
  CREATE_CUSTOMER,
  ADD_CARD,
  CARD_PAY,
  CARD_DELETE,
  DEDUCT_AMOUNT,
  PAYMENT_SAVE,
} from "./APIEndPoints";

import {
  deleteMethod,
  getMethod,
  patchMethod,
  postMethod,
  putMethod,
} from "./APIInstance";

//API: Sign up user
export const handleUserSignup = async (data) => {
  try {
    // const customHeader = {"Device-Token": process.env.NEXT_PUBLIC_DEVICE_TOKEN}
    const response = await postMethod(USER_SIGNUP, data);
    return response;
  } catch (error) {
    // console.error("Getting error in signup api", error);
  }
};

//API: Seller resend email
export const handleResendEmail = async (data) => {
  try {
    // const customHeader = {"Device-Token": process.env.NEXT_PUBLIC_DEVICE_TOKEN}
    const response = await getMethod(RESEND_EMAIL, data);
    return response;
  } catch (error) {
    // console.error("Getting error in signup api", error);
  }
};

//API: Seller resend email
export const handleVerifyEmail = async (data) => {
  try {
    // const customHeader = {"Device-Token": process.env.NEXT_PUBLIC_DEVICE_TOKEN}
    const response = await getMethod(EMAIL_STATUS, data);
    return response;
  } catch (error) {
    // console.error("Getting error in signup api", error);
  }
};

//API: Seller verfiy phone
export const handleVerifyPhone = async (data) => {
  try {
    const response = await postMethod(PHONE_VERIFY, data);
    return response;
  } catch (error) {
    // console.error("Getting error in handleVerifyPhone, error);
  }
};

//API: Seller business info
export const postBusinessInfo = async (data) => {
  try {
    const response = await postMethod(BUSINESS_INFO, data);
    return response;
  } catch (error) {
    // console.error("Getting error postBusinessInfo", error);
  }
};

//API: Login user
export const handleUserLogin = async (data) => {
  try {
    // const customHeader = {"Device-Token": process.env.NEXT_PUBLIC_DEVICE_TOKEN}
    const response = await postMethod(USER_LOGIN, data);
    return response;
  } catch (error) {
    // console.error("Getting error in signup api", error);
  }
};

//API: user forget password
export const forgetPassword = async (data) => {
  try {
    const response = await putMethod(FORGET_PASSWORD, data);
    return response;
  } catch (error) {
    // console.error("Getting error in signup api", error);
  }
};

//API: Check Social Signup
export const checkSocialSignup = async (data) => {
  try {
    const response = await putMethod(CHECK_SOCIAL_SIGNUP, data);
    return response;
  } catch (error) {
    // console.error("Getting error in checkSocialSignup api", error);
  }
};

//API: Social Signup
export const socialSignup = async (data) => {
  try {
    const response = await postMethod(SOCIAL_SIGNUP, data);
    return response;
  } catch (error) {
    // console.error("Getting error in socialSignup api", error);
  }
};

//API: Fetch Category
export const fetchCategory = async () => {
  try {
    const response = await getMethod(CATEGORY_V1);
    return response;
  } catch (error) {
    // console.error("Getting error in fetchCategory api", error);
  }
};

//API: Fetch Brand
export const fetchBrand = async (id) => {
  try {
    const response = await getMethod(`${BRAND_V1}/${id}`);
    return response;
  } catch (error) {
    // console.error("Getting error in fetchBrand api", error);
  }
};

//API: Fetch Variant
export const fetchVariant = async (id) => {
  try {
    const response = await getMethod(`${VARIENT_V1}/${id}`);
    return response;
  } catch (error) {
    // console.error("Getting error in fetchVariant api", error);
  }
};

// API: get banner  image list
export const getBannerImage = async () => {
  try {
    const response = await getMethod(OPTION_BANNER);
    return response;
  } catch (error) {
    console.error("Getting error in statistics api", error);
  }
};

//API: get category list
export const getHomeCategoryList = async () => {
  try {
    const response = await getMethod(HOME_CATEGORY_LIST);
    return response;
  } catch (error) {
    console.error("Getting error in statistics api", error);
  }
};

// API: get category list with dynamic supermarketType
export const getSupermarket = async (supermarketType) => {
  const url = `v2/super-market/${supermarketType}`;
  try {
    const response = await getMethod(url);
    return response;
  } catch (error) {
    console.error("Error in fetching supermarket list:", error);
    return null;
  }
};

//API: get category list
export const getCategoryList = async () => {
  try {
    const response = await getMethod(CATEGORY_LIST);
    return response;
  } catch (error) {
    console.error("Getting error in statistics api", error);
  }
};

// App API: get banner  image list
export const getSupermarketBanner = async () => {
  try {
    const response = await getMethod(SUPERMARKET_BANNER);
    return response;
  } catch (error) {
    console.error("Getting error in statistics api", error);
  }
};

export const getSupermarketCategory = async () => {
  try {
    const response = await getMethod(SUPERMARKET_CATEGORY);
    return response;
  } catch (error) {
    console.error("Getting error in statistics api", error);
  }
};

export const getSupermarketProduct = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString();
    const productUrl = `${PRODUCT_LIST}?${queryParams}`;
    const response = await getMethod(productUrl);
    return response;
  } catch (error) {
    console.error("Error in fetching supermarket products:", error);
    return null;
  }
};

export const getSupermarketCategoryKey = async () => {
  try {
    const response = await getMethod(SUPERMARKET_CATEGORY_KEY);
    return response;
  } catch (error) {
    console.error("Getting error in statistics api", error);
  }
};

export const getProductList = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString();
    const productUrl = `${PRODUCT_LIST}?${queryParams}`;
    const response = await getMethod(productUrl);
    return response;
  } catch (error) {
    console.error("Error in fetching supermarket products:", error);
    return null;
  }
};

export const getComboCategoryKey = async () => {
  try {
    const response = await getMethod(COMBO_CATEGORY_KEY);
    return response;
  } catch (error) {
    console.error("Getting error in statistics api", error);
  }
};

export const getProductDetailData = async (productID, params = {}) => {
  if (!productID) {
    return null;
  }
  try {
    const queryParams = new URLSearchParams(params).toString();
    const productUrl = `${PRODUCT_DETAIL}/${productID}?${queryParams}`;
    const response = await getMethod(productUrl);
    return response;
  } catch (error) {
    return null;
  }
};

//API: product wishlist
export const addProductWishlist = async (data) => {
  try {
    const response = await postMethod(PRODUCT_WISHLIST, data);
    return response;
  } catch (error) {}
};

export const productWishlistCount = async () => {
  try {
    const response = await getMethod(PRODUCT_WISHLIST_COUNT);
    return response;
  } catch (error) {}
};

export const getWishList = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString();
    const productUrl = `${PRODUCT_WISHLIST_LISTING}?${queryParams}`;
    const response = await getMethod(productUrl);
    return response;
  } catch (error) {
    console.error("Error in fetching wishlist products:", error);
    return null;
  }
};

export const deleteWishlistProduct = async (data) => {
  try {
    const response = await postMethod(DELETE_WISHLIST_PRODUCT, data);
    return response;
  } catch (error) {
    // console.error("Getting error in signup api", error);
  }
};

//API: add product cart
export const addProductCart = async (data) => {
  try {
    const response = await postMethod(PRODUCT_ADD_CART, data);
    return response;
  } catch (error) {}
};

export const productCartList = async (data) => {
  try {
    const response = await getMethod(PRODUCT_CART_LIST, data);
    return response;
  } catch (error) {}
};

//API: get report title list
export const getReportTitle = async () => {
  try {
    const response = await getMethod(REPORT_TITLE);
    return response;
  } catch (error) {
    console.error("Getting error in statistics api", error);
  }
};

// App API: get province list
export const getProvinceData = async () => {
  try {
    const response = await getMethod(PROVINCE_LIST);
    return response;
  } catch (error) {}
};

// App API: get muncipality list
export const getMunicipalityData = async (params) => {
  try {
    const url = `${MUNICIPALITY_LIST}?province_ids=${params.province_ids}`;
    const response = await getMethod(url);
    return response;
  } catch (error) {}
};

//API: report api
export const postProductOffer = async (data) => {
  try {
    const response = await postMethod(MAKE_OFFER, data);
    return response;
  } catch (error) {
    // console.error("Getting error in signup api", error);
  }
};

//API: add product cart
export const removeProductCart = async (cartID) => {
  try {
    const endpoint = `v2/cart/${cartID}`;
    const response = await deleteMethod(endpoint);
    return response;
  } catch (error) {
    console.error("Error in removeProductCart:", error);
  }
};

export const productCartCount = async (data) => {
  try {
    const response = await getMethod(PRODUCT_CART_COUNT, data);
    return response;
  } catch (error) {}
};

//API: report api
export const postReportProduct = async (data) => {
  try {
    const response = await postMethod(REPORT_PRODUCT, data);
    return response;
  } catch (error) {
    // console.error("Getting error in signup api", error);
  }
};

//API: add product cart
export const postQueAns = async (data) => {
  try {
    const response = await postMethod(QUESTION_ANSWER, data);
    return response;
  } catch (error) {}
};

//API: Update province
export const updateLocation = async (data) => {
  try {
    const response = await postMethod(UPDATE_PROVINCE, data);
    return response;
  } catch (error) {
    // console.error("Getting error in signup api", error);
  }
};

//API: user forget password
// export const updateCartItem = async (data) => {
//   try {
//     const response = await putMethod(UPDATE_CART_ITEM, data);
//     return response;
//   } catch (error) {
//     // console.error("Getting error in signup api", error);
//   }
// };

export const updateCartItem = async (cartID, data) => {
  try {
    const endpoint = `v2/cart/alter/${cartID}`;
    const response = await putMethod(endpoint, data);
    return response;
  } catch (error) {
    // console.error("Error in removeProductCart:", error);
  }
};
//API: Add province
export const addProvince = async (data) => {
  try {
    const response = await postMethod(ADD_PROVINCE, data);
    return response;
  } catch (error) {
    // console.error("Getting error in signup api", error);
  }
};

//API: apply refferal code
export const applyReferralCode = async (data) => {
  try {
    const response = await postMethod(REFERRAL_CODE, data);
    return response;
  } catch (error) {
    // console.error("Getting error in signup api", error);
  }
};

export const getOfferList = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString();
    const productUrl = `${OFFER_LIST}?${queryParams}`;
    const response = await getMethod(productUrl);
    return response;
  } catch (error) {
    console.error("Error in fetching supermarket products:", error);
    return null;
  }
};

export const getNewOrder = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString();
    const newOrderUrl = `${NEW_ORDER}?${queryParams}`;
    const response = await getMethod(newOrderUrl);
    return response;
  } catch (error) {
    console.error("Error in fetching supermarket products:", error);
    return null;
  }
};

export const getOfferDetail = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString();
    const productUrl = `${OFFER_DETAIL}?${queryParams}`;

    const response = await getMethod(productUrl);
    return response;
  } catch (error) {
    console.error("Error in fetching supermarket products:", error);
    return null;
  }
};

export const acceptNewOrder = async (data, orderID) => {
  try {
    const url = `${ACCEPT_NEW_ORDER}/${orderID}`;
    const response = await patchMethod(url, data);
    return response;
  } catch (error) {
    console.error("Error in acceptNewOrder API", error);
  }
};

//API: checkout api
export const postCheckout = async (data) => {
  try {
    const response = await postMethod(CHECKOUT_PRODUCT, data);
    return response;
  } catch (error) {
    // console.error("Getting error in signup api", error);
  }
};

//API: coupon-list api
export const getCouponList = async (data) => {
  try {
    const response = await getMethod(COUPON_LIST, data);
    return response;
  } catch (error) {}
};

//API: check-coupon api
export const postCheckCoupon = async (data) => {
  try {
    const response = await postMethod(CHECK_COUPON, data);
    return response;
  } catch (error) {
    // console.error("Getting error in signup api", error);
  }
};

//API: add-referral api
export const addReferral = async (data) => {
  try {
    const response = await postMethod(ADD_REFERRAL, data);
    return response;
  } catch (error) {
    // console.error("Getting error in signup api", error);
  }
};

export const getSellerAddress = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString();
    const productUrl = `${SELLER_ADDRESS}?${queryParams}`;

    const response = await getMethod(productUrl);
    return response;
  } catch (error) {
    console.error("Error in fetching supermarket products:", error);
    return null;
  }
};

export const postUserAddress = async (data) => {
  try {
    const response = await postMethod(USER_ADDRESS, data);
    return response;
  } catch (error) {
    // console.error("Getting error in signup api", error);
  }
};

// user address list
export const getUserAddressKey = async () => {
  try {
    const response = await getMethod(USER_ADDRESS_STATUS);
    return response;
  } catch (error) {
    console.error("Getting error in statistics api", error);
  }
};

export const checkoutContinue = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString();
    const productUrl = `${CART_CONFIRMATION}?${queryParams}`;
    const response = await getMethod(productUrl);
    return response;
  } catch (error) {
    console.error("Error in fetching supermarket products:", error);
    return null;
  }
};

// Payment Type api
export const getPaymentType = async () => {
  try {
    const response = await getMethod(PAYMENT_TYPE);
    return response;
  } catch (error) {
    console.error("Getting error in statistics api", error);
  }
};

// Payment Card List api
export const getCardList = async () => {
  try {
    const response = await getMethod(CARD_LIST);
    return response;
  } catch (error) {
    console.error("Getting error in statistics api", error);
  }
};

export const postCardPayment = async (data) => {
  try {
    const response = await postMethod(BMS_PAY, data);
    return response;
  } catch (error) {
    // console.error("Getting error in signup api", error);
  }
};

export const changePassword = async (data) => {
  try {
    const response = await postMethod(CHANGE_PASSWORD, data);
    return response;
  } catch (error) {}
};

export const leaveFeedback = async (data) => {
  try {
    const response = await postMethod(FEEDBACK, data);
    return response;
  } catch (error) {}
};

export const deleteUser = async () => {
  try {
    const response = await deleteMethod(USER_DELETE);
    return response;
  } catch (error) {}
};

export const getUserDetails = async (data) => {
  try {
    const response = await getMethod(USER_DETAILS);
    return response;
  } catch (error) {}
};

export const updateProfile = async (data) => {
  try {
    const response = await putMethod(UPDATE_PROFILE, data);
    return response;
  } catch (error) {}
};

export const updateAvtarImage = async (data) => {
  try {
    const response = await postMethod(UPDATE_AVTAR, data);
    return response;
  } catch (error) {}
};

export const switchAccount = async (params) => {
  try {
    const url = `${SWITCH_ACCOUNT}?user_type=${params.userType}`;
    const response = await getMethod(url);
    return response;
  } catch (error) {}
};

export const getAddressDetails = async (data) => {
  try {
    const response = await getMethod(USER_ADDRESS, data);
    return response;
  } catch (error) {}
};

export const deleteAddress = async (addressId) => {
  try {
    const url = `${USER_ADDRESS}/${addressId}`;
    const response = await deleteMethod(url);
    return response;
  } catch (error) {}
};

export const updateAddress = async (addressId, data) => {
  try {
    const url = `${USER_ADDRESS}/${addressId}`;
    const response = await putMethod(url, data);
    return response;
  } catch (error) {}
};
export const postTripoPayment = async (data) => {
  try {
    const response = await postMethod(TRIPO_PAYMENT_LINK, data);
    return response;
  } catch (error) {
    // console.error("Getting error in signup api", error);
  }
};

export const switchProfileForm = async (data) => {
  try {
    const response = await postMethod(SWITCH_FORM, data);
    return response;
  } catch (error) {}
};

// Fetch Warranty List Api
export const fetchWarranty = async () => {
  try {
    const response = await getMethod(WARRANTY);
    return response;
  } catch (error) {}
};

export const postNewPayment = async (data) => {
  try {
    const response = await postMethod(NEW_PAYMENT, data);
    return response;
  } catch (error) {
    // console.error("Getting error in signup api", error);
  }
};

// Policy content api
export const getPolicyContent = async () => {
  try {
    const response = await getMethod(POLICY_CONTENT);
    return response;
  } catch (error) {
    console.error("Getting error in statistics api", error);
  }
};

//API: Biyer order detail
export const fetchBuyerOrderDetail = async (id) => {
  try {
    const response = await getMethod(`${BUYER_ORDER_DETAIL}/${id}`);
    return response;
  } catch (error) {
    // console.error("Getting error in fetchVariant api", error);
  }
};
export const getMyOrder = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString();
    const newOrderUrl = `${MY_ORDER}?${queryParams}`;
    const response = await getMethod(newOrderUrl);
    return response;
  } catch (error) {
    console.error("Error in fetching supermarket products:", error);
    return null;
  }
};

export const getOrderDetailData = async (params = {}) => {
  try {
    const productUrl = `${NEW_ORDER_DETAIL}/${params}`;
    const response = await getMethod(productUrl);
    return response;
  } catch (error) {
    // console.error("Error in fetching supermarket products:", error);
    return null;
  }
};

export const orderStatusChanged = async (data, orderID) => {
  try {
    const url = `${ORDER_TRACK_STATUS}/${orderID}`;
    const response = await patchMethod(url, data);
    return response;
  } catch (error) {
    console.error("Error in acceptNewOrder API", error);
  }
};

export const addSignature = async (data) => {
  try {
    const response = await postMethod(ADD_ORDER_SIGNATURE, data);
    return response;
  } catch (error) {
    // console.error("Getting error postBusinessInfo", error);
  }
};

export const disputeInfo = async (data) => {
  try {
    const response = await postMethod(DISPUTE_INFO, data);
    return response;
  } catch (error) {
    // console.error("Getting error postBusinessInfo", error);
  }
};

export const updateDisputeInfo = async (data) => {
  try {
    const response = await postMethod(UPDATE_DISPUTE_INFO, data);
    return response;
  } catch (error) {}
};

export const getDisputeTitle = async () => {
  try {
    const response = await getMethod(DISPUTE_TILTLE);
    return response;
  } catch (error) {
    console.error("Getting error in statistics api", error);
  }
};

export const sellerInfo = async (params) => {
  try {
    const url = `${SELLER_DETAILS}?seller_id=${params.seller_id}`;
    const response = await getMethod(url);
    return response;
  } catch (error) {}
};

// Fetch admin commission Api
export const fetchAdminCommission = async () => {
  try {
    const response = await getMethod(ADMIN_COMMISSION);
    return response;
  } catch (error) {}
};

export const updateSellerProfile = async (data) => {
  try {
    const response = await postMethod(SELLER_UPDATE_PROFILE, data);
    return response;
  } catch (error) {}
};

export const updateSellerImage = async (data) => {
  try {
    const response = await postMethod(SELLER_UPDATE_AVTAR, data);
    return response;
  } catch (error) {}
};

export const addShippingCharge = async (data) => {
  try {
    const response = await postMethod(SHIPING_CHARGE_ADD, data);
    return response;
  } catch (error) {}
};

export const shippingChargeList = async (params) => {
  try {
    const url = `${SHIPING_CHARGE_LIST}?shipping_id=${params?.shippingId}&offset=${params?.offset}`;
    const response = await getMethod(url);
    return response;
  } catch (error) {}
};

export const updateShippingCharge = async (data) => {
  try {
    const response = await postMethod(SHIPING_CHARGE_UPDATE, data);
    return response;
  } catch (error) {}
};

export const deleteShippingCharge = async (data) => {
  try {
    const response = await postMethod(SHIPING_CHARGE_DELETE, data);
    return response;
  } catch (error) {}
  //buyer my order  list
};

export const getBuyerMyOrder = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString();
    const newOrderUrl = `${BUYER_MY_ORDER}?${queryParams}`;
    const response = await getMethod(newOrderUrl);
    return response;
  } catch (error) {
    console.error("Error in fetching supermarket products:", error);
    return null;
  }
};

export const cancelMyOrder = async (data) => {
  try {
    const response = await postMethod(CANCEL_MY_ORDER, data);
    return response;
  } catch (error) {
    // console.error("Getting error in signup api", error);
  }
};

export const postReview = async (data) => {
  try {
    const response = await postMethod(SEND_REVIEW, data);
    return response;
  } catch (error) {}
};

export const commissionList = async () => {
  try {
    const response = await getMethod(ADMIN_COMMISION);
    return response;
  } catch (error) {}
};

// Post Attachments Api
export const postAttachments = async (data) => {
  try {
    const response = await postMethod(PRODUCT_ATTACHMENTS, data);
    return response;
  } catch (error) {}
};

export const AddWarehouseAddress = async (data) => {
  try {
    const response = await postMethod(ADD_WAREHOUSE_ADDRESS, data);
    return response;
  } catch (error) {}
};

// Delete Attachments Api
export const deleteAttachments = async (data) => {
  try {
    const response = await postMethod(PRODUCT_DELETE_ATTACHMENTS, data);
    return response;
  } catch (error) {}
};

export const wareHouseAddressList = async (params) => {
  try {
    const url = `${WAREHOUSE_ADDRESS_LIST}?province=${params?.province}&municipalities=${params?.municipalities}&limit=${params?.limit}&offset=${params?.offset}`;
    const response = await getMethod(url);
    return response;
  } catch (error) {}
};

export const productComponent = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString();
    // const url = `${PRODUCT_COMPONENT}?product_id=${params?.shippingId}&variantValueid=${params?.offset}&varianID=${params?.offset}&product_variant_id=${params?.offset}&user_id=${params?.offset}`;
    // const url = `${PRODUCT_COMPONENT}?${queryParams}`
    const url = `${PRODUCT_COMPONENT}?${decodeURIComponent(
      queryParams.toString()
    )}`;

    const response = await getMethod(url);
    return response;
  } catch (error) {}
};

// Post Feature Attachments Api
export const postAttachmentsFeature = async (data) => {
  try {
    const response = await postMethod(FEATURE_PRODUCT_ATTACHMENTS, data);
    return response;
  } catch (error) {}
};

export const deleteWarehouseAddress = async (id) => {
  try {
    const url = `${WAREHOUSE_DELETE}/${id}`;
    const response = await deleteMethod(url);
    return response;
  } catch (error) {}
};

export const updateWarehouseAddress = async (data) => {
  try {
    const response = await putMethod(WAREHOUSE_ADDRESS_UPDATE, data);
    return response;
  } catch (error) {}
};

export const updateProfileStatus = async (data) => {
  try {
    const response = await postMethod(PROFILE_STATUS_CHANGE, data);
    return response;
  } catch (error) {}
};

// Delete Feature Attachments Api
export const deleteAttachmentsFeature = async (data) => {
  try {
    const response = await postMethod(FEATURE_PRODUCT_DELETE_ATTACHMENTS, data);
    return response;
  } catch (error) {}
};

// Add Product Api
export const addProduct = async (data) => {
  try {
    const response = await postMethod(PRODUCT, data);
    return response;
  } catch (error) {}
};

// recent delete product api
export const recentDeletedProductList = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString();
    const newOrderUrl = `${DELETED_PRODUCT}?${queryParams}`;
    const response = await getMethod(newOrderUrl);
    return response;
  } catch (error) {
    return null;
  }
};

export const restoreDeletedProduct = async (data, id) => {
  try {
    const url = `${RESTRE_DELETE_PRODUCT}/${id}`;
    const response = await patchMethod(url, data);
    return response;
  } catch (error) {}
};

export const myProductList = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString();
    const newOrderUrl = `${MY_PRODUCT_LIST}?${queryParams}`;
    const response = await getMethod(newOrderUrl);
    return response;
  } catch (error) {
    return null;
  }
};

export const deleteMyProduct = async (id) => {
  try {
    const url = `${PERMANENT_DELETE_PRODUCT}/${id}`;
    const response = await deleteMethod(url);
    return response;
  } catch (error) {}
};

export const promoteList = async () => {
  try {
    const response = await getMethod(PROMOTE_LIST);
    return response;
  } catch (error) {}
};

export const walletPaymentList = async () => {
  try {
    const response = await getMethod(WALLET);
    return response;
  } catch (error) {}
};
export const notificationListData = async () => {
  try {
    const response = await getMethod(NOTIFICATION_LIST);
    return response;
  } catch (error) {
    console.error("Getting error in statistics api", error);
  }
};

export const readNotification = async (data) => {
  try {
    const response = await postMethod(NOTIFICATION_READ, data);
    return response;
  } catch (error) {}
};

export const rejectedOrder = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString();
    const rejectOrderUrl = `${REJECTED_ORDER}?${queryParams}`;
    const response = await getMethod(rejectOrderUrl);
    return response;
  } catch (error) {
    console.error("Error in fetching supermarket products:", error);
    return null;
  }
};

export const acceptOffer = async (data) => {
  try {
    const response = await postMethod(OFFER_ACCEPT_ACTION, data);
    return response;
  } catch (error) {}
};

export const returnOrder = async (data) => {
  try {
    const response = await postMethod(PRODUCT_RETURN, data);
    return response;
  } catch (error) {}
};

export const sellerStatusChnaged = async (data, id) => {
  try {
    const url = `${READY_TO_PICKUP}/${id}`;
    const response = await patchMethod(url, data);
    return response;
  } catch (error) {}
};

export const promoteProduct = async (data) => {
  try {
    const response = await postMethod(PROMOTE_PRODUCT, data);
    return response;
  } catch (error) {}
};

// get seller list
export const getStoreSellerList = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString();
    const newOrderUrl = `${SELLER_LIST}?${queryParams}`;
    const response = await getMethod(newOrderUrl);
    return response;
  } catch (error) {}
};

export const wareHouseAddress = async (data) => {
  try {
    const response = await postMethod(WAREHOUSE_ADDRESS, data);
    return response;
  } catch (error) {}
};

export const walletRequestList = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString();
    const walletListUrl = `${WALLET_LIST}?${queryParams}`;
    const response = await getMethod(walletListUrl);
    return response;
  } catch (error) {
    console.error("Error in fetching supermarket products:", error);
    return null;
  }
};

export const walletWithdrawDetails = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString();
    const walletDetailUrl = `${WITHDRAW_DETAIL}?${queryParams}`;
    const response = await getMethod(walletDetailUrl);
    return response;
  } catch (error) {
    console.error("Error in fetching detail:", error);
    return null;
  }
};

export const walletAmountData = async () => {
  try {
    const response = await getMethod(WALLET_AMOUNT);
    return response;
  } catch (error) {
    console.error("Getting error in statistics api", error);
  }
};

// seller list
export const getAllSellerList = async (data, id) => {
  try {
    const productUrl = `${SELLER_LIST}/${id}`;
    const response = await getMethod(productUrl, data);
    return response;
  } catch (error) {
    return null;
  }
};
export const AmountRequestDelete = async (data) => {
  try {
    const response = await postMethod(WALLET_AMOUNT_REQUEST_DELETE, data);
    return response;
  } catch (error) {}
};

export const addWalletRequest = async (data) => {
  try {
    const response = await postMethod(ADD_WALLET_WITHDRAW, data);
    return response;
  } catch (error) {}
};

export const walletProvienceList = async () => {
  try {
    const response = await getMethod(WALLET_PROVIENCE);
    return response;
  } catch (error) {
    console.error("Getting error in statistics api", error);
  }
};
// global discount api
export const getGlobalDiscount = async () => {
  try {
    const response = await getMethod(GLOBAL_DISCOUNT);
    return response;
  } catch (error) {}
};

// template api
export const getTemplate = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString();
    const productUrl = `${TEMPLATE}?${queryParams}`;

    const response = await getMethod(productUrl);
    return response;
  } catch (error) {
    console.error("Error in fetching supermarket products:", error);
    return null;
  }
};

// Transit Time api
export const getTransitTime = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString();
    const productUrl = `${TRANSIT_TIME}?${queryParams}`;

    const response = await getMethod(productUrl);
    return response;
  } catch (error) {
    console.error("Error in fetching supermarket products:", error);
    return null;
  }
};

export const editTemplate = async (data) => {
  try {
    const response = await postMethod(EDIT_TEMPLATE, data);
    return response;
  } catch (error) {}
};

// update Product Api
export const updateProduct = async (data) => {
  try {
    const response = await postMethod(UPDATE_PRODUCT, data);
    return response;
  } catch (error) {}
};

export const getTemplateStatus = async () => {
  try {
    const response = await getMethod(TEMPLATE_SETTING);
    return response;
  } catch (error) {}
};

export const updateStatus = async (data) => {
  try {
    const response = await putMethod(UPDATE_INTERNATIONAL, data);
    return response;
  } catch (error) {}
};

export const getRefferalCode = async (params) => {
  try {
    const url = `${GET_REFFERAL}?user_id=${params.user_id}&subtotal=${params.subtotal}`;
    const response = await getMethod(url);
    return response;
  } catch (error) {}
};

export const updateLanguage = async (data) => {
  try {
    const response = await postMethod(CHANGE_LANGUAGE, data);
    return response;
  } catch (error) {}
};

export const getTransitList = async (data) => {
  try {
    const response = await getMethod(TRANSIT_TIME_LIST, data);
    return response;
  } catch (error) {}
};

export const getCustomer = async () => {
  try {
    const response = await putMethod(CREATE_CUSTOMER);
    return response;
  } catch (error) {}
};

export const fetchAddCart = async (data) => {
  try {
    const response = await postMethod(ADD_CARD, data);
    return response;
  } catch (error) {
    // console.error("Getting error in signup api", error);
  }
};

export const fetchCartPay = async (data) => {
  try {
    const response = await postMethod(CARD_PAY, data);
    return response;
  } catch (error) {}
};

export const deletePaymentCard = async (id) => {
  try {
    const url = `${CARD_DELETE}/${id}`;
    const response = await deleteMethod(url);
    return response;
  } catch (error) {}
};

export const postDeductAmount = async (data) => {
  try {
    const response = await postMethod(DEDUCT_AMOUNT, data);
    return response;
  } catch (error) {
    // console.error("Getting error in signup api", error);
  }
};

export const getPaymentSave = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams(params).toString();
    const productUrl = `${PAYMENT_SAVE}?${queryParams}`;
    const response = await getMethod(productUrl);
    return response;
  } catch (error) {
    // console.error("Error in fetching supermarket products:", error);
    return null;
  }
};
