"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import { formatDateToday } from "../../commonComponents/formateName";
import { readNotification } from "@/app/services/APIClient";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useLoader } from "@/app/contexts/LoaderContext";
import { useDispatch, useSelector } from "react-redux";
import {
  setNotificationCount,
  setNotificationList,
} from "@/app/redux/slices/authSlice";
import { useRouter } from "@/i18n/routing";
import { ROUTES, USER_TYPE } from "@/app/utils/Constant";
import { images } from "../../commonComponents/Images";

const NotificationList = ({
  notificationModal,
  closeNotificationModal,
  isSidebarOpen,
}) => {
  const { setLoading } = useLoader();
  const t = useTranslations();
  const modalRef = useRef(null);
  const dispatch = useDispatch();
  const notificationList = useSelector((state) => state.auth.notificationList);
  const authData = useSelector((state) => state?.auth);
  const roll = authData?.userInfo?.user_detail?.user_type;

  const { notificationCount } = useSelector((state) => state.auth);
  const router = useRouter();
  const [readNotifications, setReadNotifications] = useState({});

  // Close modal when clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        closeNotificationModal();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [closeNotificationModal]);

  // function for read notification
  const handleNotificationRead = async (notificationID) => {
    const postData = new FormData();
    postData.append("notification_id", notificationID);
    try {
      setLoading(true);
      const response = await readNotification(postData);
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        setReadNotifications((prev) => ({
          ...prev,
          [notificationID]: true,
        }));
        const updatedNotifications = notificationList?.map((item) => {
          return item.notificationID === notificationID
            ? { ...item, is_read: "1" }
            : item;
        });
        dispatch(setNotificationList(updatedNotifications));
        dispatch(setNotificationCount(notificationCount - 1));
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error("Error marking notification as read:", error);
    }
  };

  const handleNotificationClick = (item) => {
    if (item.notification_type == "product_approved") {
      router.push(`/seller/my-product-detail/${item.reference_id}`);
      closeNotificationModal();
    } else if (item.notification_type == "Order Placed") {
      router.push(`/seller/new-order-detail/${item.reference_id}`);
      closeNotificationModal();
    } else if (
      item.notification_type == "Order Seller Received" ||
      item.notification_type == "Order Return In Process" ||
      item.notification_type == "Order Return Request" ||
      item.notification_type == "Order Delivered" ||
      item.notification_type == "Order Inzone" ||
      item.notification_type == "Order Packed" ||
      item.notification_type == "Order Shipped" ||
      item.notification_type == "Order Accepted" ||
      item.notification_type == "Order Refund Initiated" ||
      item.notification_type == "Order Picked up Buyer" ||
      item.notification_type == "Refund" ||
      item.notification_type == "Order Refunded" ||
      item.notification_type == "Cancel Order" ||
      item.notification_type == "Order Rejected" ||
      item.notification_type == "Order Ready to Pickup"
    ) {
      router.push(`/my-order-detail/${item.reference_id}`);
      closeNotificationModal();
    } else if (
      item.notification_type == "Dispute Created" ||
      item.notification_type == "Dispute Closed"
    ) {
      router.push(`/my-order-detail/${item.reference_id}`);
      closeNotificationModal();
    } else if (
      item.notification_type === "Offer Counter" ||
      item.notification_type === "Offer accepted" ||
      item.notification_type === "Offer rejected"
    ) {
      router.push(`/product-offers-details/1/1/${item.reference_id}`);
      closeNotificationModal();
    } else if (item.notification_type === "Make an Offer") {
      router.push(`/seller/product-offer-detail/1/1/${item.reference_id}`);
      closeNotificationModal();
    } else if (item.notification_type === "License Disapproved") {
      router.push(`/seller/seller-account`);
      closeNotificationModal();
    } else if (item.notification_type === "Seller Review") {
      // router.push(`/seller-review/${item.notification_for}`);
      router.push(`/seller/my-order-detail/${item?.reference_id}`);
      closeNotificationModal();
    } else if (
      item.notification_type === "withdraw_request_accepted" ||
      item.notification_type == "withdraw_request_rejected"
    ) {
      router.push(`/seller/wallet-detail//${item.reference_id}`);
      closeNotificationModal();
    } else if (item.notification_type === "Commision") {
      router.push(`/seller/seller-account`);
      closeNotificationModal();
    } else if (
      item.notification_for_user_type === "seller" &&
      item.reference_type === "User"
    ) {
      router.push(ROUTES.SELLER_ACCOUNT);
      closeNotificationModal();
    } else if (item.notification_for_user_type === "seller") {
      router.push(`/seller/my-order-detail/${item.reference_id}`);
      closeNotificationModal();
    } else {
      console.error("Unknown notification user type.");
    }
  };

  return (
    <div>
      {notificationModal && (
        <div className="relative" ref={modalRef}>
          {notificationList?.length > 0 ? (
            <div
              className={`absolute ${
                isSidebarOpen
                  ? "-left-40 w-[300px]"
                  : roll === USER_TYPE.BUYER
                  ? "right-28 w-[400px]"
                  : "right-16 w-[400px]"
              } top-11 z-50 bg-white rounded-lg  mt-2 shadow-[0px_1px_8px_0px_#ddd]`}
            >
              <div
                className={`absolute top-[-8px] w-0 h-0 border-l-[8px] border-r-[8px] border-b-[8px] border-l-transparent border-r-transparent border-b-white ${
                  isSidebarOpen
                    ? roll === USER_TYPE.BUYER
                      ? "left-[20px]"
                      : "left-[70px]"
                    : "right-3"
                }`}
              ></div>

              <div
                className="h-[350px] overflow-y-scroll"
                style={{
                  scrollbarWidth: "thin",
                  scrollbarColor: "#b2b2b2 #f1f1f1",
                }}
              >
                {notificationList?.map((item, index) => (
                  <div
                    key={index}
                    className={`flex items-center p-3 border-b border-greyLightShade last:border-none cursor-pointer ${
                      readNotifications[item.notificationID] ||
                      item.is_read === "1"
                        ? "bg-white"
                        : "bg-[#f1f1f1]"
                    }`}
                    onClick={() => {
                      if (
                        !readNotifications[item.notificationID] &&
                        item.is_read !== "1"
                      ) {
                        handleNotificationRead(item.notificationID);
                      }
                      handleNotificationClick(item);
                    }}
                  >
                    <div className="flex w-full">
                      <div className="w-[50px] h-[50px] flex-shrink-0 mr-1">
                        <Image
                          src={
                            item?.product_image
                              ? item?.product_image
                              : images.user
                          }
                          alt="product"
                          width={50}
                          height={50}
                          className="w-[50px] h-[50px] rounded-[50px] border border-[#e8e8e8] object-cover"
                        />
                      </div>

                      <div
                        className={`ml-1.5 flex-1 p-[5px] rounded-[5px] ${
                          readNotifications[item.notificationID] ||
                          item.is_read === "1"
                            ? "bg-white"
                            : "bg-[#edecece6]"
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <h4 className="font-semibold text-blackTextColor text-base">
                            {item.notification_title}
                          </h4>
                          <span className="text-right text-[13px] font-normal text-lightGray">
                            {formatDateToday(item.converted_time)}
                          </span>
                        </div>
                        <p
                          className="text-[13px] font-normal text-lightBlack line-clamp-2 mt-1"
                          style={{ wordBreak: "break-all" }}
                        >
                          {item.notification_message}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div
              className={`absolute ${
                isSidebarOpen
                  ? roll === USER_TYPE.BUYER
                    ? "-left-44 w-[300px]"
                    : "-left-28 w-[300px]"
                  : roll === USER_TYPE.BUYER
                  ? "right-24 w-[360px] before:right-[10%]"
                  : "right-12 w-[360px] before:right-[10%]"
              } top-[40px] z-50 bg-white rounded-lg mt-2 shadow-[0px_1px_8px_0px_#ddd] p-4 
  before:content-[''] before:absolute before:top-[-8px] before:transform before:translate-x-[50%] 
  before:border-r-[10px] before:border-b-[10px] before:border-l-[10px] 
  before:border-r-transparent before:border-b-white before:border-l-transparent before:inline-block`}
            >
              <p className="text-lightshadeGrey text-center p-[90px]">
                {t("NO_NOTIFICATION_DATA")}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationList;
