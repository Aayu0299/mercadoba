import { ROUTES } from "@/app/utils/Constant";
import { icons } from "./Icons";

export const footerLinks = (t) => [
  { id: 1, link: ROUTES.RETURN_POLICY, label: t("RETURN_POLICY") },
  { id: 2, link: ROUTES.PRIVACY_POLICY, label: t("PRIVACY") },
  { id: 3, link: ROUTES.TERMS_CONDITION, label: t("TERMS") },
];

export const guestHeaderData = (t) => [
  {
    id: 1,
    text: t("HOME"),
    link: ROUTES.HOME,
  },
  // {
  //   id: 2,
  //   text: t("CATEGORY"),
  //   link: "#",
  // },
  {
    id: 3,
    text: t("SUPERMARKET"),
    link: ROUTES.SUPERMARKET,
  },
  {
    id: 4,
    text: t("COMBO"),
    link: ROUTES.COMBO,
  },
  {
    id: 5,
    text: t("SHOP"),
    link: ROUTES.SHOP,
  },
  {
    id: 6,
    text: t("STORE"),
    link: ROUTES.STORE,
  },
  {
    id: 7,
    text: t("SELL"),
    link: ROUTES.SELL,
  },
];

export const sellData = (t) => [
  {
    id: 1,
    icon: <icons.IoMdDesktop className="w-7 h-7 text-darkBlue mb-5" />,
    title: t("EASY_USE"),
    desc: t("OUR_INTUITIVE"),
  },
  {
    id: 2,
    icon: <icons.FaBuilding className="w-7 h-7 text-darkBlue mb-5" />,
    title: t("WIDE_RANGE"),
    desc: t("CONNECT_WITH_CLIENTS"),
  },
  {
    id: 3,
    icon: <icons.FaTruck className="w-7 h-7 text-darkBlue mb-5" />,
    title: t("EFFECTIVE"),
    desc: t("BOOST_YOUR_SALES"),
  },
  {
    id: 4,
    icon: <icons.FaThLarge className="w-7 h-7 text-darkBlue mb-5" />,
    title: t("SECURITY_TRUST"),
    desc: t("OUR_APPLICATION"),
  },
  {
    id: 5,
    icon: <icons.FaUser className="w-7 h-7 text-darkBlue mb-5" />,
    title: t("DEDICATED"),
    desc: t("YOU_WILL_HAVE_A_DEDICATED"),
  },
  {
    id: 6,
    icon: <icons.FaArchive className="w-7 h-7 text-darkBlue mb-5" />,
    title: t("PRODUCT"),
    desc: t("FROM_HANDMADE"),
  },
  {
    id: 7,
    icon: <icons.FaBook className="w-7 h-7 text-darkBlue mb-5" />,
    title: t("EXPERIENCIA"),
    desc: t("WE_OFFER_A_UNIQUE"),
  },
  {
    id: 8,
    icon: <icons.FaGraduationCap className="w-7 h-7 text-darkBlue mb-5" />,
    title: t("ESTADISTICAS"),
    desc: t("ACCESS_REAL_TIME"),
  },
];

export const sellerHeaderData = (t) => [
  {
    id: 1,
    text: t("NEW_ORDER"),
    link: ROUTES.SELLER_NEW_ORDER,
  },
  {
    id: 2,
    text: t("MY_ORDER"),
    link: ROUTES.SELLER_MY_ORDER,
  },
  {
    id: 3,
    text: t("MY_PRODUCT"),
    link: ROUTES.SELLER_MY_PRODUCTS,
  },
  {
    id: 4,
    text: t("OFFER"),
    link: ROUTES.SELLER_PRODUCT_OFFER,
  },
  {
    id: 5,
    text: t("CHAT"),
    link: ROUTES.CHAT,
  },
];

export const buyerHeaderData = (t) => [
  {
    id: 1,
    text: t("HOME"),
    link: ROUTES.HOME,
  },
  // {
  //   id: 2,
  //   text: t("CATEGORY"),
  //   link: "#",
  // },
  {
    id: 3,
    text: t("SUPERMARKET"),
    link: ROUTES.SUPERMARKET,
  },
  {
    id: 4,
    text: t("COMBO"),
    link: ROUTES.COMBO,
  },
  {
    id: 5,
    text: t("SHOP"),
    link: ROUTES.SHOP,
  },
  {
    id: 6,
    text: t("STORE"),
    link: ROUTES.STORE,
  },
  {
    id: 7,
    text: t("OFFER"),
    link: ROUTES.OFFER,
  },
  {
    id: 8,
    text: t("SELL"),
    link: ROUTES.SELL,
  },
  {
    id: 9,
    text: t("CHAT"),
    link: ROUTES.CHAT,
  },
];

// Define the options for the radio buttons
export const discountOptionList = (t) => [
  { label: t("NONE"), value: "" },
  { label: `0-20% ${t("DIS_OFF")}`, value: "0-20" },
  { label: `20%-40% ${t("DIS_OFF")}`, value: "20-40" },
  { label: `40%-60%  ${t("DIS_OFF")}`, value: "40-60" },
  { label: `60%-80% ${t("DIS_OFF")}`, value: "60-80" },
];

// Define the options for arrival
export const arrivalOptionsList = (t) => [
  { label: t("ANY_ARRIVAL"), value: "" },
  { label: t("LAST_THIRTY"), value: "30" },
  { label: t("LAST_NINTY"), value: "90" },
];

// Define the options for ratings
export const ratingOptionList = (t) => [
  { label: t("ALL"), value: "", stars: null },
  { label: ` & ${t("UP")}`, value: "4", stars: "★★★★☆" },
  { label: ` & ${t("UP")}`, value: "3", stars: "★★★☆☆" },
  { label: ` & ${t("UP")}`, value: "2", stars: "★★☆☆☆" },
  { label: ` & ${t("UP")}`, value: "1", stars: "★☆☆☆☆" },
];

// Define the options for the checkDays
// export const receivedDaysOptions = (t) => [
//   { id: 1, label: `1 ${t("DAYS")}` },
//   { id: 2, label: `2 ${t("DAY")}` },
//   { id: 3, label: `3 ${t("DAY")}` },
//   { id: 4, label: `7 ${t("DAY")}` },
//   { id: 5, label: t("MORE_THEN") },
// ];

// Define the options for the sort product
export const sortProductOptions = (t) => [
  { id: 1, label: t("DEFAULT_SORT"), value: "" },
  { id: 2, label: t("POPULARITY"), value: "popular" },
  { id: 3, label: t("PRICE_LOW"), value: "price|asc" },
  { id: 4, label: t("PRICE_HIGH"), value: "price|desc" },
  { id: 5, label: t("NEW_PRODUCT"), value: "new" },
  { id: 5, label: t("OLD_PRODUCT"), value: "old" },
];

// Define the options for the sort product
export const conditionOptions = (t) => [
  { id: 1, label: t("BOTH"), value: "" },
  { id: 2, label: t("NEW"), value: "1" },
  { id: 3, label: t("USED"), value: "2" },
];

export const selectShippingOptions = (t) => [
  {
    id: 0,
    name: t("FREE_PRICE"),
  },
  {
    id: 1,
    name: t("FIXED_PRICE"),
  },
  {
    id: 2,
    name: t("LB_PRICE"),
  },
];

export const selectConditionOptions = (t) => [
  {
    id: 1,
    name: t("NEW"),
  },
  {
    id: 2,
    name: t("USED"),
  },
];

export const selectDeliveryOptions = (t) => [
  {
    id: 1,
    name: t("NATIONAL_TEMPLATE"),
  },
  {
    id: 2,
    name: t("INTERNATIONAL_TEMPLATE"),
  },
  {
    id: 3,
    name: t("ONLY_STORE"),
  },
];
