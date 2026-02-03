import moment from "moment";
import { format } from "date-fns";

export const formatCategoryNameForDisplay = (name) => {
  return name.replace(/-/g, " "); // Replace hyphens with spaces, keep original case
};

export const formatCategoryName = (name) => {
  return name.replace(/\s+/g, "-"); // Replace spaces with hyphens, keep original case
};

export const manageUndefined = (data) => {
  return data ? data : "";
};

export const formatCategoryNameAdd = (name) => {
  return name
    .normalize("NFD") // Decompose accented characters
    .replace(/[\u0300-\u036f]/g, "") // Remove accents
    .replace(/\s+/g, "-"); // Replace spaces with hyphens
};

// Function to format the mobile number by removing the dial code
export const formatMobileNumber = (address) => {
  const { phone_dial_code, mobile_number } = address;
  const cleanedDialCode = phone_dial_code.startsWith("+")
    ? phone_dial_code.slice(1)
    : phone_dial_code;
  if (mobile_number.startsWith(cleanedDialCode)) {
    return mobile_number.slice(cleanedDialCode.length);
  } else {
    return mobile_number;
  }
};
export const formatCurrencyWithPlus = (currencySymbol, value) => {
  const formattedValue = manageUndefined(value);
  if (formattedValue) {
    const formattedAmount =
      parseFloat(formattedValue) >= 0
        ? `+${currencySymbol}${formattedValue}`
        : `${currencySymbol}${formattedValue}`;
    return formattedAmount;
  }
  return "";
};

export const formatCurrencyWithMinus = (currencySymbol, value) => {
  const formattedValue = manageUndefined(value);
  return formattedValue ? `- ${currencySymbol}${formattedValue}` : "";
};

export const formatPercentage = (value) => {
  const formattedValue = manageUndefined(value);
  if (formattedValue) {
    return `${formattedValue}%`;
  }
  return "";
};

export const formatPhoneNumber = (dialCode, mobileNumber) => {
  if (dialCode && mobileNumber) {
    return `${dialCode}-${mobileNumber}`;
  }
  return `${dialCode || ""}${mobileNumber || ""}`;
};

export const formatOrderNumber = (number) => {
  return `#${number ? number : ""}`;
};

export const formatDate = (dateString) => {
  if (!dateString) return ""; // Handle null or undefined values
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

export const formatDateDigit = (dateString) => {
  if (!dateString) return ""; // Handle null or undefined values
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  }).format(date);
};

export const formatTimestampDate = (timestamp) => {
  const now = moment();
  const messageDate = moment(timestamp);

  // Check if the message is from today
  if (now.isSame(messageDate, "day")) {
    return "Today";
  }

  // Check if the message is from yesterday
  if (now.subtract(1, "days").isSame(messageDate, "day")) {
    return "Yesterday";
  }

  // Otherwise, return the date in MMM Do YY format
  return messageDate.format("DD MMM YYYY");
};

export const formatTimestamp = (timestamp) => {
  const messageDate = moment(timestamp);
  return messageDate.format("h:mm A");
};

export const formatDateToday = (dateStr) => {
  const date = new Date(dateStr);
  const now = new Date();

  // Check if the date is today
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  // Check if the date is yesterday
  const isYesterday =
    date.getDate() === now.getDate() - 1 &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  // Format the date
  if (isToday) {
    return (
      "Today " +
      date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true, // Ensure 12-hour format
      })
    );
  } else if (isYesterday) {
    return (
      "Yesterday " +
      date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true, // Ensure 12-hour format
      })
    );
  } else {
    return date.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true, // Ensure 12-hour format
    });
  }
};

export const formatDateToSpanish = (dateString, currentLanguage) => {
  if (!dateString || currentLanguage !== "es") return dateString; // Return original date if not Spanish

  // Parse the date string into a Date object
  const date = new Date(dateString);

  // Use Intl.DateTimeFormat to format the date in Spanish
  const options = { year: "numeric", month: "long", day: "numeric" };
  return new Intl.DateTimeFormat("es-ES", options).format(date);
};

export const formatDateInText = (inputString, currentLanguage) => {
  if (!inputString || currentLanguage !== "es") return inputString; // Return original string if not Spanish

  // Split the string into text and date-time parts
  const parts = inputString.split(", ");
  const textPart = parts[0]; // Text before the comma
  const datePart = parts[1]; // Date-time after the comma

  if (!datePart) return inputString; // If no date part, return original string

  // Parse the date
  const date = new Date(datePart);

  // Check if the time is midnight
  const isMidnight = date.getHours() === 0 && date.getMinutes() === 0;

  // Format the date without the time if it's midnight
  const options = {
    year: "numeric",
    month: "long",
    day: "numeric",
    ...(isMidnight ? {} : { hour: "numeric", minute: "numeric", hour12: true }),
  };

  const formattedDate = new Intl.DateTimeFormat("es-ES", options).format(date);

  // Reassemble the string with the formatted date
  return `${textPart}, ${formattedDate}`;
};

// function for handling + with dial code
export const formatDialCode = (dialCode) => {
  if (!dialCode) return "+";
  return dialCode.startsWith("+") ? dialCode : `+${dialCode}`;
};

//function Convert UTC date to local time
export const convertToLocalTime = (utcDate) => {
  if (!utcDate) return "";
  return moment.utc(utcDate).local().format("DD MMM YYYY - hh:mm A");
};

export const convertToLocalTimeAndFormat = (utcDate, currentLanguage) => {
  if (!utcDate) return "";
  const localDate = moment.utc(utcDate).local();
  if (currentLanguage === "es") {
    return localDate.format("DD [de] MMMM [de] YYYY - hh:mm A");
  }
  return localDate.format("DD MMM YYYY - hh:mm A");
};

export const convertToLocalTimeDetail = (utcDate, currentLanguage) => {
  if (!utcDate) return "";
  const dateFormat = "DD MMM YYYY - hh:mm A";
  const localDate = moment.utc(utcDate, dateFormat).local();
  if (!localDate.isValid()) {
    return "Invalid date";
  }
  if (currentLanguage === "es") {
    moment.locale("es");
    return localDate.format("DD [de] MMMM [de] YYYY - hh:mm A");
  }
  return localDate.format("DD MMM YYYY - hh:mm A");
};

export const formatDateDigitDispute = (timestamp) => {
  if (!timestamp) return "";

  const date = new Date(timestamp);
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true, // Ensures AM/PM format
  });
};

// Function to format timestamp
export const formatTimestampDispute = (timestamp) => {
  if (!timestamp) return "";

  const date = new Date(timestamp);
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// function ro convert string in lowercase
export const toLowerCaseSafe = (value) =>
  typeof value === "string" ? value.toLowerCase() : value;

export const formateOfferDate = (dateString) => {
  if (!dateString) return "N/A";
  try {
    const [datePart, timePart] = dateString.split(" - ");
    const [day, month, year] = datePart.split(" ");
    const formattedDateString = `${month} ${day}, ${year}`;
    const date = new Date(formattedDateString);
    if (isNaN(date.getTime())) return "Invalid Date";
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date);
  } catch (error) {
    return "Invalid Date";
  }
};

export const formatDateTime = (timestamp) => {
  if (!timestamp) return "";

  const date = new Date(timestamp);
  const today = new Date();

  const isToday =
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear();

  return isToday
    ? format(date, "h:mma") // Example: 4:30pm
    : format(date, "dd/MM/yyyy"); // Example: 05/03/2025
};
