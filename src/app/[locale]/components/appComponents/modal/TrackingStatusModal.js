import React, { useState, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { addSignature, orderStatusChanged } from "@/app/services/APIClient";
import { useLoader } from "@/app/contexts/LoaderContext";
import { STATUS_CODES } from "@/app/utils/statusCode";
import {
  Stepper,
  Step,
  StepLabel,
  Typography,
  Box,
  StepConnector,
} from "@mui/material";
import { IoMdCheckmarkCircleOutline } from "react-icons/io";
import { FiStopCircle } from "react-icons/fi";
import { icons } from "../../commonComponents/Icons";
import Image from "next/image";
import { FaUpload } from "react-icons/fa";
import { styled } from "@mui/material/styles";
import { images } from "../../commonComponents/Images";
import { useSelector } from "react-redux";
import { formatDate } from "../../commonComponents/formateName";
import {
  DELIVERY_STATUS,
  ORDER_DELIVERY_STATUS,
  USER_TYPE,
} from "@/app/utils/Constant";
import Toster from "@/app/utils/Toaster";
import SignatureCanvas from "react-signature-canvas";

const TrackingStatusModal = ({
  isModalOpen,
  closeOrderModal,
  getOrderDetail,
  orderId,
  details,
}) => {
  const t = useTranslations();
  const { setLoading } = useLoader();
  const [deliveryPersonName, setDeliveryPersonName] = useState("");
  const [deliveryProof, setDeliveryProof] = useState(null);
  const [orderStatus, setOrderStatus] = useState(null);
  const [status, setStatus] = useState("");
  const trackingStatus = details?.tracking_status;
  const authData = useSelector((state) => state?.auth);
  const CurruntUserId = authData?.userInfo?.user_detail?.userID;
  const userType = authData?.userInfo?.user_detail?.user_type;
  const [isOpen, setIsOpen] = useState(false);
  const [signaturePreview, setSignaturePreview] = useState(null);
  const signaturePadRef = useRef(null);

  // function for clear draw signature
  const clearSignature = () => {
    if (signaturePadRef.current) {
      signaturePadRef.current.clear();
    }
  };

  // function for add signature
  const handleAddSignature = async () => {
    if (!signaturePadRef.current || signaturePadRef.current.isEmpty()) {
      Toster(t("ADD_SIGNATURE"), "error");
      return;
    }
    try {
      // Convert signature to a Blob (binary data)
      const signatureUrl = signaturePadRef.current.toDataURL();
      setSignaturePreview(signatureUrl);
      const response = await fetch(signatureUrl);
      const blob = await response.blob();

      // Create a File object from Blob
      const fileLikeObject = new File([blob], "signature.png", {
        type: blob.type,
        lastModified: Date.now(),
      });

      const postData = new FormData();
      postData.append("order_id", orderId);
      postData.append("status", DELIVERY_STATUS.DIGITAL_SIGNATURE);
      postData.append("signature", fileLikeObject);
      setLoading(true);

      const apiResponse = await addSignature(postData);
      if (apiResponse?.status_code === STATUS_CODES.SUCCESS) {
        getOrderDetail(orderId);
        closeOrderModal();
      }
      // Store binary image in state
      setBinarySignImg(fileLikeObject);
    } catch (error) {
      console.error("Error uploading signature:", error);
    } finally {
      setLoading(false);
    }
  };

  const [steps, setSteps] = useState([
    { label: t("ORDER_PLACED"), title: "", id: 0 },
    { label: t("APPROVED"), title: "", id: 1 },
    { label: t("PACKED"), title: "", id: 2 },
    { label: t("SHIPPED"), title: "", id: 3 },
    { label: t("ZONE"), title: "", id: 4 },
    { label: t("DELIVERED"), title: "", id: 5 },
  ]);

  // After return process
  useEffect(() => {
    const statusNumber = parseInt(details?.current_status_number);
    if (
      [
        ORDER_DELIVERY_STATUS.ORDER_RETURNED_INITIATED,
        ORDER_DELIVERY_STATUS.ORDER_RETURN_IN_PROCESS,
        ORDER_DELIVERY_STATUS.ORDER_PICKED_UP,
        ORDER_DELIVERY_STATUS.ORDER_RECIVED,
        ORDER_DELIVERY_STATUS.ORDER_REFUNDED,
      ].includes(statusNumber)
    ) {
      setSteps((prevSteps) => {
        const hasReturnProcess = prevSteps.some((step) => step.id === 7);
        if (!hasReturnProcess) {
          return [
            ...prevSteps,
            { label: t("RETURN_INTIATE"), title: "", id: 7 },
            { label: t("RETURN_PROCESS"), title: "", id: 8 },
            { label: t("PICKED_UP"), title: "", id: 9 },
            { label: t("RECIVED_BY_SELLER"), title: "", id: 10 },
            { label: t("RETURN_REFUND"), title: "", id: 11 },
          ];
        }

        return prevSteps;
      });
    }
  }, [details?.current_status_number, t]);

  useEffect(() => {
    if (trackingStatus && trackingStatus?.length > 0) {
      const latestStatus = trackingStatus[trackingStatus.length - 1];
      setOrderStatus(latestStatus.order_status);
    }
    setSteps((prevSteps) =>
      prevSteps?.map((step) => {
        const matchingStatus = trackingStatus?.find((status) => {
          return status.current_status_number == step.id;
        });

        if (matchingStatus) {
          return {
            ...step,
            title: matchingStatus.current_tracking_status_datetime,
          };
        }
        return step;
      })
    );
  }, [trackingStatus]);

  const getCurrentStep = (orderStatus) => {
    switch (orderStatus) {
      case "0":
        return 0;
      case "1":
        return 1;
      case "2":
        return 2;
      case "3":
        return 3;
      case "4":
        return 4;
      case "5":
        return 5;
      case "7":
        return 6;
      case "8":
        return 7;
      case "9":
        return 8;
      case "10":
        return 9;
      case "11":
        return 11;
      default:
        return 0;
    }
  };

  const currentStep = getCurrentStep(orderStatus);

  const handleStatusChange = async () => {
    let newStatus;
    let nextStatus;
    switch (currentStep) {
      case 0:
        newStatus = "1";
        nextStatus = t("APPROVED");
        break;
      case 1:
        newStatus = "2";
        nextStatus = t("PACKED");
        break;
      case 2:
        newStatus = "3";
        nextStatus = t("SHIPPED");
        break;
      case 3:
        newStatus = "4";
        nextStatus = t("ZONE");
        break;
      case 4:
        newStatus = "5";
        nextStatus = t("DELIVERED");
        break;
      case 5:
        newStatus = "7";
        nextStatus = t("RETURN_INTIATE");
        break;
      case 6:
        newStatus = "8";
        nextStatus = t("RETURN_PROCESS");
        break;
      case 7:
        newStatus = "9";
        nextStatus = t("PICKED_UP");
        break;
      case 8:
        newStatus = "10";
        nextStatus = t("RECIVED_BY_SELLER");
        break;
      case 9:
        newStatus = "11";
        nextStatus = t("RETURN_REFUND");
        break;
      default:
        console.error("Invalid step");
        return;
    }
    try {
      setLoading(true);
      const postData = { status: newStatus };
      const response = await orderStatusChanged(postData, orderId);
      if (response?.status_code === STATUS_CODES.SUCCESS) {
        getOrderDetail(orderId);
        closeOrderModal();
        const trackingData = response?.data?.tracking_status;
        if (trackingData && trackingData.length > 0) {
          setStatus(nextStatus);
        }
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error("Error changing order status:", error);
    }
  };

  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isModalOpen]);

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setDeliveryProof(file);
    }
  };

  const CustomStepConnector = styled(StepConnector)(({ theme }) => ({
    "& .MuiStepConnector-line": {
      borderColor: "#ccc",
      borderStyle: "dashed",
    },
    "&.Mui-active .MuiStepConnector-line, &.Mui-completed .MuiStepConnector-line":
      {
        borderColor: "#03a685",
        borderStyle: "solid",
      },
    "&.MuiStepConnector-line": {
      visibility: "visible",
    },
  }));

  const addSignatureDelivery = async () => {
    if (!deliveryPersonName.trim()) {
      Toster(t("PLEASE_ENTER_DELIVERY_PERSON_NAME"), "error");
      return;
    }
    if (!deliveryProof) {
      Toster(t("PLEASE_UPLOAD_DELIVERY_PROOF"), "error");
      return;
    }
    const postData = new FormData();
    postData.append("order_id", orderId);
    postData.append("status", DELIVERY_STATUS.DELIVERY_PROOF);
    postData.append("signature", deliveryProof);
    postData.append("delivery_person_name", deliveryPersonName);
    try {
      setLoading(true);
      const response = await addSignature(postData);
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        getOrderDetail(orderId);
        closeOrderModal();
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  return (
    <>
      {isModalOpen && (
        <div className="fixed inset-0 flex justify-center items-center bg-black bg-opacity-50 z-50">
          <div className="bg-white w-full max-w-[420px] max-h-[80vh] overflow-y-auto shadow-lg rounded-[15px] mx-auto">
            <div className="flex justify-between items-center border-b p-4">
              <h2 className="text-[20px] font-semibold text-blackTxt">
                {t("ORDER_TRACKING")}
              </h2>
              <button
                onClick={closeOrderModal}
                className="text-xl font-bold text-gray-600 hover:text-gray-800 bg-[#e8e8e8] rounded-[50%] p-[7px]"
              >
                <icons.RxCross2 />
              </button>
            </div>

            <div className="p-4">
              <Stepper
                activeStep={currentStep}
                orientation="vertical"
                connector={<CustomStepConnector />}
              >
                {steps?.map((step, index) => {
                  let isCompleted = index < currentStep;
                  let isActive = index === currentStep;

                  if (currentStep == 11 && trackingStatus.length == 2) {
                    if (index == 0 || index == 1) {
                      isCompleted = true;
                      isActive = true;
                    } else {
                      isCompleted = false;
                      isActive = false;
                    }
                  }

                  const isNextStep =
                    index === currentStep + 1 && status !== "zone";
                  let currentStatusForStep = null;
                  let nextStatusToShow = null;

                  const matchedStatus = trackingStatus?.find(
                    (statusItem) => statusItem.current_status === step.title
                  );
                  if (matchedStatus) {
                    currentStatusForStep = matchedStatus.current_status;

                    const nextStatusIndex =
                      trackingStatus.indexOf(matchedStatus) + 1;
                    if (nextStatusIndex < trackingStatus.length) {
                      nextStatusToShow =
                        trackingStatus[nextStatusIndex].current_status;
                    }
                  }
                  if (currentStep == 11 && trackingStatus.length == 2) {
                    if (index == 1) {
                      let reject = trackingStatus.filter((item) => {
                        return item.order_status == 11;
                      });
                      currentStatusForStep =
                        reject && reject[0]?.current_status;
                    }
                  }
                  return (
                    <Step
                      key={index}
                      completed={index < currentStep}
                      last={index === steps.length - 1 ? "true" : "false"}
                    >
                      <StepLabel
                        icon={
                          isCompleted || isActive ? (
                            <IoMdCheckmarkCircleOutline
                              size={35}
                              className="text-[#03a685]"
                            />
                          ) : (
                            <FiStopCircle
                              size={35}
                              className={"text-gray-400"}
                            />
                          )
                        }
                      >
                        <Box
                          display="flex"
                          flexDirection="row"
                          alignItems="center"
                          justifyContent="space-between"
                        >
                          <Box>
                            <Typography
                              variant="body1"
                              className={`${
                                isCompleted || isActive
                                  ? "text-[#03a685]"
                                  : "text-gray-700"
                              }`}
                            >
                              {step.label}
                            </Typography>
                            {(isActive || isCompleted) && (
                              <Typography
                                variant="caption"
                                className="text-gray-400"
                              >
                                {currentStatusForStep
                                  ? currentStatusForStep
                                  : step.title}
                              </Typography>
                            )}

                            {nextStatusToShow && index === currentStep + 1 && (
                              <Typography
                                variant="caption"
                                className="text-gray-400"
                              >
                                {nextStatusToShow}
                              </Typography>
                            )}
                          </Box>

                          {isNextStep &&
                            (currentStep < 4 || currentStep >= 6) &&
                            currentStep !== 7 &&
                            currentStep < 9 &&
                            userType !== USER_TYPE.BUYER &&
                            details.cancel_by == null &&
                            parseInt(details?.is_deleted_buyer) == 0 && (
                              <Box>
                                <button
                                  onClick={handleStatusChange}
                                  className="bg-darkBlue border border-darkBlue text-white text-base font-[12px] px-4 py-2 rounded-[15px] cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-300"
                                >
                                  {t("STATUS_CHANGED")}
                                </button>
                              </Box>
                            )}
                        </Box>
                      </StepLabel>
                      <div className="relative">
                        {isActive &&
                          currentStep === 4 &&
                          userType !== USER_TYPE.BUYER && (
                            <div
                              className="absolute top-[80px] left-0 w-full p-4 border-2 border-dashed border-gray-300 rounded-lg shadow-lg bg-white z-10"
                              style={{ marginTop: "20px" }}
                            >
                              <div className="mb-3">
                                <label
                                  htmlFor="delivery-person-name"
                                  className="block text-[20px] font-medium text-blackShade"
                                >
                                  {t("DELIVERY_PERSON_NAME")}
                                </label>
                                <input
                                  type="text"
                                  id="delivery-person-name"
                                  value={deliveryPersonName}
                                  onChange={(e) => {
                                    if (e.target.value.length <= 100) {
                                      setDeliveryPersonName(e.target.value);
                                    }
                                  }}
                                  maxLength={100}
                                  className="mt-1 block w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                                  placeholder="Enter delivery person's name"
                                />
                              </div>

                              <div>
                                <h3 className="text-lg font-medium text-blackShade">
                                  {t("DELIVERY_PROOF")}
                                </h3>

                                <div className="mt-3 w-[150px] h-[150px] border-2 border-gray-300 rounded-[10px] overflow-hidden flex items-center justify-center">
                                  {deliveryProof ? (
                                    <Image
                                      src={URL.createObjectURL(deliveryProof)}
                                      alt="Delivery Proof"
                                      width={150}
                                      height={150}
                                      className="w-[130px] h-[130px] object-cover"
                                    />
                                  ) : (
                                    <span className="text-gray-400 text-sm">
                                      <Image
                                        src={images.deliverdImage}
                                        alt="Delivery Proof"
                                        width={150}
                                        height={150}
                                        className="w-[130px] h-[130px] object-cover rounded-full"
                                      />
                                    </span>
                                  )}
                                </div>

                                <div className="mt-4 w-[150px] h-[70px]">
                                  <label
                                    htmlFor="upload-image"
                                    className="text-lightBlack font-semibold px-1 py-2 flex items-center justify-center cursor-pointer bg-gray-200 hover:bg-gray-300 border border-dashed border-gray-400 rounded-md w-full"
                                  >
                                    <FaUpload className="mr-2" />
                                    {t("UPLOAD_IMAGE")}
                                  </label>
                                  <input
                                    type="file"
                                    id="upload-image"
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                  />
                                </div>
                              </div>

                              <div className="text-center">
                                <button
                                  className="w-full py-3 px-3 text-white bg-darkBlue rounded-full font-medium hover:bg-darkBlue"
                                  onClick={addSignatureDelivery}
                                >
                                  {t("SUBMIT_BUTTON")}
                                </button>
                              </div>
                            </div>
                          )}
                      </div>
                      {details?.delivered_signature && step.id === 5 && (
                        <div
                          onClick={() => setIsOpen(true)}
                          className="cursor-pointer"
                        >
                          <Image
                            src={details?.delivered_signature}
                            alt="dispute image"
                            width={150}
                            height={150}
                            className="w-full max-w-[100px] h-[68px] object-cover ml-[40px]"
                          />
                        </div>
                      )}

                      {/* Preview Signature */}
                      {(details?.refund_signature || signaturePreview) &&
                        step.id === 9 && (
                          <div className="mt-4">
                            <Image
                              src={details.refund_signature || signaturePreview}
                              width={150}
                              height={150}
                              alt="Signature Preview"
                              className="w-full max-w-[100px] h-[68px] object-cover ml-[40px]"
                            />
                          </div>
                        )}
                    </Step>
                  );
                })}
                {currentStep == 7 && userType == USER_TYPE.BUYER && (
                  <div className="p-[15px] border-[1px] border-[solid] border-greyShade rounded-[10px] mt-[15px]">
                    <div className="flex justify-between items-center mb-2">
                      <h2 className="font-semibold text-lg">
                        {t("ADD_DIGITAL_SIGNATURE")}
                      </h2>
                      <button
                        className="text-red-500 font-semibold"
                        onClick={clearSignature}
                      >
                        {t("CLEAR")}
                      </button>
                    </div>

                    <p className="text-gray-600 text-sm mb-2">
                      {t("ADD_BUYER_SIGN")}
                    </p>
                    <div
                      style={{ border: "2px dotted #cccccc" }}
                      className=" rounded-[15px] cursor-crosshair w-full h-[235px]"
                    >
                      <SignatureCanvas
                        ref={signaturePadRef}
                        penColor="#000000"
                        canvasProps={{
                          height: 233,
                          width: 472,
                          className: "sigCanvas",
                        }}
                      />

                      <button
                        className="mb-5 mt-7 bg-darkBlue border border-darkBlue text-white text-base font-medium  px-4 py-2 rounded "
                        onClick={handleAddSignature}
                      >
                        {t("ADD_BUTTON")}
                      </button>
                    </div>
                  </div>
                )}

                {details?.is_dispute == "1" &&
                  CurruntUserId == details.dispute_by && (
                    <div
                      className="mt-5 p-2 rounded-[5px] text-left text-[15px] font-normal leading-[26px] text-lightBlack"
                      style={{ backgroundColor: "#ffd6d74d" }}
                    >
                      <p>
                        {t("DISPUTE_RAISED_BY")} {t("YOU")} {""} {t("ON")} {""}
                        {formatDate(details?.dispute_created_date)}
                      </p>
                    </div>
                  )}
                {details?.is_dispute == "1" &&
                  CurruntUserId != details.dispute_by && (
                    <div
                      className="mt-5 p-2 rounded-[5px] text-left text-[15px] font-normal leading-[26px] text-pich"
                      style={{ backgroundColor: "#ffd6d74d" }}
                    >
                      <p>
                        {t("DISPUTE_RAISED_BY")} {details.dispute_by_user_type}{" "}
                        ({details.full_name}) {""}
                        {t("ON")} {formatDate(details?.dispute_created_date)}
                      </p>
                    </div>
                  )}

                {details?.is_dispute == "1" &&
                  CurruntUserId == details.dispute_by &&
                  details.is_closed == 1 &&
                  details.resolve_by_type != "admin" && (
                    <div
                      className="mt-5 p-2 rounded-[5px] text-left text-[15px] font-normal leading-[26px] text-pich"
                      style={{ backgroundColor: "#ffd6d74d" }}
                    >
                      <p>
                        {t("DISPUTE_RESOLVE")} {t("YOU")} {""}
                        {t("IN_FAVOR_OF")} {""} {details?.favour_of_user_type}
                        {""} ({details.full_name}) {t("ON")}{" "}
                        {formatDate(details?.dispute_created_date)}
                      </p>
                    </div>
                  )}

                {details?.is_dispute == "1" &&
                  CurruntUserId != details.dispute_by &&
                  details.is_closed == 1 &&
                  details.resolve_by_type != "admin" && (
                    <div
                      className="mt-5 p-2 rounded-[5px] text-left text-[15px] font-normal leading-[26px] text-pich"
                      style={{ backgroundColor: "#ffd6d74d" }}
                    >
                      <p>
                        {t("DISPUTE_RESOLVE")} {details.resolve_by_type}
                        {""} ({details?.full_name}) {""}
                        {t("IN_FAVOR_OF")} {t("YOU")} {""}
                        {t("ON")} {formatDate(details?.dispute_created_date)}
                      </p>
                    </div>
                  )}

                {details?.is_dispute == "1" &&
                  CurruntUserId == details.favour_of &&
                  details.is_closed == 1 &&
                  details.resolve_by_type == "admin" && (
                    <div
                      className="mt-5 p-2 rounded-[5px] text-left text-[15px] font-normal leading-[26px] text-pich"
                      style={{ backgroundColor: "#ffd6d74d" }}
                    >
                      <p>
                        {t("DISPUTE_RESOLVE")} {details.resolve_by_type}
                        {""} {t("IN_FAVOR_OF")}
                        {""} {t("YOU")} {""}
                        {t("ON")} {formatDate(details?.dispute_created_date)}
                      </p>
                    </div>
                  )}

                {details?.is_dispute == "1" &&
                  CurruntUserId != details.favour_of &&
                  details.is_closed == 1 &&
                  details.resolve_by_type == "admin" && (
                    <div
                      className="mt-5 p-2 rounded-[5px] text-left text-[15px] font-normal leading-[26px] text-pich"
                      style={{ backgroundColor: "#ffd6d74d" }}
                    >
                      <p>
                        {t("DISPUTE_RESOLVE")} {details.resolve_by_type}
                        {""}
                        {t("IN_FAVOR_OF")} {details?.favour_of_user_type}
                        {""}({details?.full_name}) {""} {t("ON")}{" "}
                        {formatDate(details?.dispute_created_date)}
                      </p>
                    </div>
                  )}
              </Stepper>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="relative bg-white p-2 rounded-lg">
            {/* Close Button */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-2 right-2 bg-[#e8e8e8] text-lightBlack text-[28px] rounded-full w-[36px] h-[36px] flex items-center justify-center"
            >
              ×
            </button>

            {/* Full Image */}
            <Image
              src={details?.delivered_signature}
              alt="Full View"
              width={500}
              height={500}
              className="max-w-full max-h-screen rounded-lg"
            />
          </div>
        </div>
      )}
    </>
  );
};

export default TrackingStatusModal;
