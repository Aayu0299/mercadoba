export const validationRules = {
  fullName: {
    required: "PLEASE_ENTER_FULLNAME",
    minLength: {
      value: 2,
      message: "FULLNAME_MIN_2_CHAR",
    },
    maxLength: {
      value: 50,
      message: "NAME_MAXLIMIT",
    },
    pattern: {
      value: /^[\p{L}\p{N}\s.,:;¿?¡!()'"\-@#$%^&*/\\[\]{}_+=<>|~`€£¥¢§±¡¿°]*$/u,
      message: "FULLNAME_ONLY_ALPHABETS_ALLOWED",
    },
  },

  mobileNumber: {
    required: "PLS_ENTER_MOBILE_NUMBER",
    minLength: {
      value: 5,
      message: "MOBILE_NUMBER_5_DIGIT",
    },
    maxLength: {
      value: 15,
      message: "MOBILE_NUMBER_15_DIGIT",
    },
    pattern: {
      value: /^[0-9]+$/,
      message: "ALLOW_ONLY_NUMBER",
    },
  },

  email: {
    required: "PLEASE_ENTER_EMAIL",
    pattern: {
      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
      message: "ENTER_VALID_EMAIL",
    },
  },

  loginPassword: {
    required: "PLEASE_ENTER_PASSWORD",
    minLength: {
      value: 6,
      message: "PASSWORD_6_CHAR",
    },
  },

  businessName: {
    required: "PLEASE_ENTER_BUSINESS",
    minLength: {
      value: 2,
      message: "BUSINESS_MIN_2_CHAR",
    },
  },

  zipCode: {
    required: "ENTER_ZIP_CODE",
    minLength: {
      value: 5,
      message: "ZIP_CODE_5_CHAR",
    },
  },

  city: {
    required: "PLEASE_ENTER_CITY",
  },

  fullAddress: {
    required: "PLEASE_ENTER_ADDRESS",
    minLength: {
      value: 2,
      message: "MIN_2_ADDRESS",
    },
  },

  cardholder: {
    required: "ENTER_CARD_HOLDER",
    minLength: {
      value: 2,
      message: "MIN_CARD_HOLDER",
    },
  },

  cardNo: {
    required: "ENTER_CARD_DETAIL",
    minLength: {
      value: 2,
      message: "MIN_CARD_DETAIL",
    },
    maxLength: {
      value: 14,
      message: "MIN_CARD_DETAIL",
    },
  },

  oldPassword: {
    required: "OLD_PASSWORD",
  },

  newPassword: {
    required: "NEW_PASSWORD",
    minLength: {
      value: 6,
      message: "PASSWORD_6_CHAR",
    },
  },

  confirmPassword: {
    required: "CONFIRM_PASSWORD",
    minLength: {
      value: 6,
      message: "PASSWORD_6_CHAR",
    },
    validate: (value, { watch }) =>
      value === watch("newPassword") || "PASSWORD_NOT_MATCH",
  },

  feedback: {
    required: "FEEDBACK_REQUIRED",
    minLength: {
      value: 5,
      message: "FEEDBACK_MIN",
    },
    maxLength: {
      value: 300,
      message: "FEEDBACK_MAX",
    },
  },

  productName: {
    required: "PLS_ENTER_PRODUCT_NAME",
    minLength: {
      value: 2,
      message: "PRODUCT_NAME_2_CHARACTER",
    },
    maxLength: {
      value: 100,
      message: "PRODUCT_NAME_MAX_100_CHARACTER",
    },
  },

  offerPrice: {
    required: "PLEASE_ENTER_OFFER_PRICE",
  },

  regularPrice: {
    required: "PLEASE_ENTER_REGULAR_PRICE",
  },

  sku: {
    required: "PLS_ENTER_SKU",
  },

  shippingAmount: {
    required: "PLS_ENTER_SHIPPING_AMOUNT",
  },

  returnDays: {
    required: "RETURNING_DAY_REQUIRED",
  },

  proDescription: {
    required: "DESCRIPTION_REQUIRED",
    minLength: {
      value: 5,
      message: "MINIMUM_5_CHAR_ALLOWED_DESCRIPTION",
    },
    maxLength: {
      value: 5000,
      message: "DESCRIPTION_SHOULD_NOT_MORE_5000",
    },
  },
  productQuantity: {
    required: "PLS_ENTER_QUANTITY",
  },
  recipientName: {
    required: "RECIPIENT_REQUIRED",
    pattern: {
      value: /^[\p{L}\p{N}\s.,:;¿?¡!()'"\-@#$%^&*/\\[\]{}_+=<>|~`€£¥¢§±¡¿°]*$/u,
      message: "RECIPIENT_NAME_ONLY_ALPHABETS",
    },
    maxLength: {
      value: 30,
      message: "RECIPIENT_MAXLENGTH",
    },
  },
  amount: {
    required: "PLEASE_ENTER_AMOUNT",
    min: {
      value: 1,
      message: "AMOUNT_GREATER",
    },
  },
  bankName: {
    required: "BANK_REQUIRED",
    pattern: {
      value: /^[\p{L}\p{N}\s.,:;¿?¡!()'"\-@#$%^&*/\\[\]{}_+=<>|~`€£¥¢§±¡¿°]*$/u,
      message: "BANK_NAME_ONLY_ALPHABETS",
    },
    maxLength: {
      value: 30,
      message: "BANK_MAXLENGTH",
    },
  },
  fullAddress: {
    required: "PLEASE_ENTER_ADDRESS",
    minLength: {
      value: 2,
      message: "MIN_2_ADDRESS",
    },
  },
  routingNumber: {
    required: "ROUTING_NO__REQUIRED",
    maxLength: {
      value: 10,
      message: "ROUTING_MAXLENGTH",
    },
    pattern: {
      value: /^[0-9]+$/,
      message: "ROUTING_ONLY_NUMBER",
    },
  },
  accountNumber: {
    required: "ACCOUNT_REQUIRED",
    pattern: {
      value: /^[0-9]+$/,
      message: "ACCOUNT_ONLY_NUMBER",
    },
  },

  ibanNumber: {
    required: "PLZ_ENTER_IBAN",
    maxLength: {
      value: 40,
      message: "IBAN_MAXLENGTH",
    },
  },
  firstName: {
    required: "FIRST_NAME_REQUIRED",
    maxLength: {
      value: 20,
      message: "FIRST_NAME_MAXLENGTH",
    },
    pattern: {
      value: /^[\p{L}\p{N}\s.,:;¿?¡!()'"\-@#$%^&*/\\[\]{}_+=<>|~`€£¥¢§±¡¿°]*$/u,
      message: "FIRST_NAME_ONLY_NUMBER",
    },
  },
  lastName: {
    required: "LAST_NAME_REQUIRED",
    maxLength: {
      value: 20,
      message: "LAST_NAME_MAXLENGTH",
    },
    pattern: {
      value: /^[\p{L}\p{N}\s.,:;¿?¡!()'"\-@#$%^&*/\\[\]{}_+=<>|~`€£¥¢§±¡¿°]*$/u,
      message: "LAST_NAME_ONLY_NUMBER",
    },
  },
  cardNumber: {
    required: "CARD_REQUIRED",
    minLength: {
      value: 16,
      message: "CARD_MAXLENGTH",
    },
  },

  description: {
    required: "DESCRIPTION_REQUIRED",
    minLength: {
      value: 5,
      message: "DESCRIPTION_MIN_LENGTH",
    },
  },

  identity: {
    required: "PLEASE_ENTER_IDENTITY",
    minLength: {
      value: 5,
      message: "IDENTITY_MIN_2_CHAR",
    },
    maxLength: {
      value: 50,
      message: "IDENTITY_MAX",
    },
    pattern: {
      value: /^[a-zA-Z0-9]+$/,
      message: "VALID_ID",
    },
  },
};
