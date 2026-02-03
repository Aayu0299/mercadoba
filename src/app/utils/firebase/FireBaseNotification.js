"use client";

import React, { useState, useEffect } from "react";
import { requestNotificationPermission } from "./firebase";
import { useDispatch } from "react-redux";
import Image from "next/image";
import { images } from "@/app/[locale]/components/commonComponents/Images";
import { useRouter } from "@/i18n/routing";
import { ROUTES } from "../Constant";

const FireBaseNotification = () => {
  const router = useRouter();
  const [notification, setNotification] = useState({
    title: "",
    body: "",
    type: "",
    referenceId: "",
  });

  const [showA, setShowA] = useState(false);

  const toggleShowA = () => {
    setShowA(true);
    setTimeout(() => setShowA(false), 6000);
  };

  const handleNotificationClick = () => {
    if (notification.type == "product_approved") {
      router.push(`/seller/my-product-detail/${notification?.referenceId}`);
    } else if (notification.type == "Order Placed") {
      router.push(`/seller/new-order-detail/${notification?.referenceId}`);
    } else if (
      notification.type == "Order Seller Received" ||
      notification.type == "Order Return In Process" ||
      notification.type == "Order Return Request" ||
      notification.type == "Order Delivered" ||
      notification.type == "Order Inzone" ||
      notification.type == "Order Packed" ||
      notification.type == "Order Shipped" ||
      notification.type == "Order Accepted" ||
      notification.type == "Order Refund Initiated" ||
      notification.type == "Order Picked up Buyer" ||
      notification.type == "Refund" ||
      notification.type == "Order Refunded" ||
      notification.type == "Cancel Order" ||
      notification.type == "Order Rejected" ||
      notification.type == "Order Ready to Pickup"
    ) {
      router.push(`/my-order-detail/${notification?.referenceId}`);
    } else if (
      notification.type == "Dispute Created" ||
      notification.type == "Dispute Closed"
    ) {
      router.push(`/my-order-detail/${notification?.referenceId}`);
    } else if (
      notification.type == "Offer Counter" ||
      notification.type == "Offer accepted" ||
      notification.type == "Offer rejected"
    ) {
      router.push(`/product-offers-details/1/1/${notification.referenceId}`);
    } else if (notification.type === "Make an Offer") {
      router.push(
        `/seller/product-offer-detail/1/1/${notification.referenceId}`
      );
    } else if (notification.type === "License Disapproved") {
      router.push(`/seller/seller-account`);
    } else if (notification.type === "Seller Review") {
      router.push(`/seller/my-order-detail/${notification?.referenceId}`);
    } else if (
      notification.type === "withdraw_request_accepted" ||
      notification.type == "withdraw_request_rejected"
    ) {
      router.push(`/seller/wallet-detail//${notification?.referenceId}`);
    } else if (notification.type === "Commision") {
      router.push(`/seller/seller-account`);
    } else {
      console.error("Unknown notification user type.");
    }
  };

  const ToastDisplay = () => {
    if (!showA) return null;

    return (
      <div className="FirebaseToaster">
        <div className="toastHeader" onClick={handleNotificationClick}>
          <div className="flex space-x-3">
            <Image
              src={images.notify}
              className="rounded-full w-[42px] h-[50px]"
              alt="notification-img"
            />
            <div>
              <h4
                className="text-sm font-medium"
                style={{ wordBreak: "break-all" }}
              >
                {notification?.title}
              </h4>
              {/* <p
                className="cursor-pointer text-sm"
                onClick={handleNotificationClick}
              >
                {notification?.link}
              </p> */}
              <p className="mt-2 text-sm" style={{ wordBreak: "break-all" }}>
                {notification?.body}
              </p>
            </div>
          </div>
          <span className="cursor-pointer" onClick={() => setShowA(false)}>
            <svg
              width="11"
              height="11"
              viewBox="0 0 11 11"
              fill="none"
              xmlns="https://www.w3.org/2000/svg"
            >
              <path
                d="M9.3861 11L11 9.3861L7.09266 5.51062L11 1.6139L9.3861 0L5.48938 3.89672L1.6139 0L0 1.6139L3.87548 5.51062L0 9.3861L1.6139 11L5.48938 7.09266L9.3861 11Z"
                fill="black"
              />
            </svg>
          </span>
        </div>
      </div>
    );
  };

  useEffect(() => {
    requestNotificationPermission();

    const handleMessage = (event) => {
      if (!event.data) return;

      const { notification, data } = event.data;

      setNotification({
        title: data?.title || notification.title,
        body: data?.body || notification.body,
        type: data?.type,
        referenceId: data?.reference_id,
      });

      toggleShowA(true);
    };

    // navigator.serviceWorker.addEventListener("message", handleMessage);

    // return () => {
    //   navigator.serviceWorker.removeEventListener("message", handleMessage);
    // };
  }, []);

  return <>{ToastDisplay()}</>;
};

export default FireBaseNotification;
