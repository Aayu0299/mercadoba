"use client";
import { useLoader } from "@/app/contexts/LoaderContext";
import { updateCartCount } from "@/app/redux/slices/authSlice";
import { getPaymentSave } from "@/app/services/APIClient";
import { ROUTES } from "@/app/utils/Constant";
import { STATUS_CODES } from "@/app/utils/statusCode";
import Toster from "@/app/utils/Toaster";
import { useRouter } from "@/i18n/routing";
import { getCookie } from "cookies-next";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import EmptyAlert from "./modal/EmptyAlert";

export default function SavePayment() {
  const searchParams = useSearchParams();
  const hasCalledAPI = useRef(false);

  const isAuthenticated = getCookie("isAuthenticated");

  const paymentId = searchParams.get("payment_id");

  const [isModalOpen, setIsModalOpen] = useState(false);

  const router = useRouter();
  const t = useTranslations();
  const dispatch = useDispatch();
  const { setLoading } = useLoader();

  const PaymentDataSave = useCallback(async (paymentId) => {
    setLoading(true);

    try {
      const response = await getPaymentSave({ payment_link_id: paymentId });

      if (response?.flag == 0) {
        setIsModalOpen(true);
        setLoading(false);
      }

      if (response.status_code == STATUS_CODES.SUCCESS) {
        router.push(ROUTES.PRODUCT_CONFIRMATION);
        dispatch(updateCartCount());
        localStorage.setItem(
          "orderConfirmation",
          JSON.stringify(response.data.order_detail)
        );
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (paymentId && !hasCalledAPI.current) {
      hasCalledAPI.current = true;
      PaymentDataSave(paymentId);
    }
  }, [paymentId, PaymentDataSave]);

  return (
    <>
      <div className="commonPadding commonTopSpace my-24"></div>;
      <EmptyAlert
        isModalOpen={isModalOpen}
        setIsModalOpen={setIsModalOpen}
        onSucess={() => {}}
        messageKey="PAYMENT_ALERT_TXT"
      />
    </>
  );
}
