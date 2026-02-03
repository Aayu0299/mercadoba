"use client";

import React, { useCallback, useEffect, useState } from "react";
import { icons } from "../../commonComponents/Icons";
import { useTranslations } from "next-intl";
import { useLoader } from "@/app/contexts/LoaderContext";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { disputeInfo, getDisputeTitle } from "@/app/services/APIClient";
import { MEDIA_TYPE } from "@/app/utils/Constant";
import {
  disputChat,
  disputeCreateByBuyer,
  disputeCreateBySeller,
} from "@/app/utils/firebase/FirebaseServices";

const DisputeModal = ({
  disputeModalOpen,
  closeDisputeModal,
  details,
  getOrderDetail,
  orderId,
}) => {
  const t = useTranslations();
  const { setLoading } = useLoader();
  const [description, setDescription] = useState("");
  const [media, setMedia] = useState(null);
  const [errors, setErrors] = useState({});
  const [disputeTitle, setDisputeTitle] = useState([]);
  const [selectedTitle, setSelectedTitle] = useState("");

  const generateVideoThumbnail = (videoFile) => {
    return new Promise((resolve) => {
      const video = document.createElement("video");
      video.src = URL.createObjectURL(videoFile);
      video.crossOrigin = "anonymous";
      video.currentTime = 1; // Capture thumbnail at 1 second

      video.onloadeddata = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 320; // Set thumbnail width
        canvas.height = 180; // Set thumbnail height

        const ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob((blob) => {
          resolve(blob);
        }, "image/png");
      };

      video.onerror = () => {
        resolve(null); // If video can't be loaded, return null
      };
    });
  };
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setMedia(file);
  };

  const validateInputs = () => {
    const newErrors = {};
    if (!description.trim()) {
      newErrors.description = t("DESCRIPTION_REQUIRED");
    } else if (description.trim().length < 5) {
      newErrors.description = t("DESCRIPTION_MIN_LENGTH");
    }
    return newErrors;
  };

  const handleDisputeInfo = async () => {
    const newErrors = validateInputs();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      return;
    }
    const postData = new FormData();
    postData.append("dispute_for", details?.orderID);
    postData.append("title", selectedTitle);
    postData.append("description", description);

    let mediaType = 0;
    if (media) {
      if (media.type.startsWith("image")) {
        mediaType = MEDIA_TYPE.IMAGE;
        postData.append("dispute_media", media);
      } else if (media.type.startsWith("video")) {
        mediaType = MEDIA_TYPE.VIDEO;
        postData.append("dispute_media", media);

        // Generate and append video thumbnail
        const videoThumbnail = await generateVideoThumbnail(media);
        if (videoThumbnail) {
          postData.append("video_thumb", videoThumbnail, "videoThumb.png");
        }
      }
    }
    postData.append("media_type", mediaType);
    try {
      setLoading(true);
      const response = await disputeInfo(postData);
      if (response?.status_code == STATUS_CODES.SUCCESS) {
        getOrderDetail(orderId);
        closeDisputeModal();
        const disputeData = response?.data?.dispute_detail;
        const chatData = {
          admin_id: disputeData?.adminID,
          closed: 0,
          closed_timestamp: 0,
          description: disputeData?.description,
          dispute_by: disputeData?.dispute_by,
          dispute_by_user_type: disputeData?.dispute_by_user_type,
          dispute_order_id: details?.orderID,
          favour_of: "",
          favour_of_user_type: "",
          resloved_by: "",
          resloved_of_user_type: "",
          image_url: disputeData?.image,
          reason: disputeData?.dispute_title,
          timestamp: Date.now(),
          video_thumb_url: disputeData?.video_thumb,
          video_url: disputeData?.video,
        };

        if (disputeData?.dispute_by_user_type === "seller") {
          const buyerId = details?.ordered_by_user_id;
          await disputeCreateBySeller(buyerId, chatData);

          // Create a dispute message
          let chat_node = `${chatData?.dispute_order_id}-${chatData?.dispute_by}-${buyerId}`;
          let chatMessage = {
            buyer_id: buyerId,
            image: 0,
            image_url: "",
            last_sender_id: chatData?.dispute_by,
            message: "Dispute created by seller",
            msg_read_tick: 0,
            order_id: chatData?.dispute_order_id,
            seller_id: chatData?.dispute_by,
            timestamp: Date.now(),
          };

          await disputChat(chat_node, chatMessage);
        } else {
          // orderDetail.seller_id
          const senderId = details?.seller_id;
          await disputeCreateByBuyer(senderId, chatData);

          // Create a dispute message
          let chat_node = `${chatData?.dispute_order_id}-${senderId}-${chatData?.dispute_by}`;
          let chatMessage = {
            buyer_id: chatData?.dispute_by,
            image: 0,
            image_url: "",
            last_sender_id: chatData?.dispute_by,
            message: "Dispute created by buyer",
            msg_read_tick: 0,
            order_id: chatData?.dispute_order_id,
            seller_id: senderId,
            timestamp: Date.now(),
          };

          await disputChat(chat_node, chatMessage);
        }
      }
      setLoading(false);
    } catch (error) {
      console.error("Error submitting question:", error);
      setLoading(false);
    }
  };

  const handleDescriptionChange = (e) => {
    const value = e.target.value;
    setDescription(value);
    if (value.trim().length >= 5) {
      setErrors((prev) => ({ ...prev, description: "" }));
    }
  };

  const handleTitleChange = (e) => {
    setSelectedTitle(e.target.value);
    setErrors((prev) => ({ ...prev, title: "" }));
  };

  useEffect(() => {
    const getDisputeTitleList = async () => {
      try {
        setLoading(true);
        const response = await getDisputeTitle();
        if (response.status_code === STATUS_CODES.SUCCESS) {
          const titles = response?.data?.dispute_title || [];
          setDisputeTitle(titles);
          if (titles.length > 0) {
            setSelectedTitle(titles[0].title);
          }
        }
      } catch (error) {
        console.error("Failed to fetch dispute titles:", error);
      } finally {
        setLoading(false);
      }
    };

    getDisputeTitleList();
  }, [setLoading]);

  return (
    <div>
      {disputeModalOpen && (
        <div className="fixed inset-0 flex justify-center items-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-4 rounded-lg shadow-lg w-96">
            <div className="text-center text-[20px] font-semibold mb-4 text-blackTxt">
              {t("DISPUTE")}
            </div>
            <div className="mt-4 border-b border-greyLightShade"></div>
            <p className="mt-4 mb-6 text-[15px] text-lightBlack text-center">
              {t("DISPUTE_PARA")}
            </p>

            <div className="mb-4 relative">
              <label
                htmlFor="title"
                className="block text-[14px] font-medium text-lightBlack"
              >
                {t("TITLE")} <span className="text-red-500">*</span>
              </label>

              <select
                id="title"
                name="title"
                value={selectedTitle}
                onChange={handleTitleChange}
                className="mt-1 block w-full font-medium p-3 pr-10 border border-gray-300 rounded-md text-sm text-blackTxt bg-transparent appearance-none"
              >
                {disputeTitle &&
                  disputeTitle?.map((item) => (
                    <option
                      key={item.disputeTitleID}
                      value={item.title}
                      className="text-[14px] text-blackTxt"
                    >
                      {item.title}
                    </option>
                  ))}
              </select>

              <icons.MdArrowDropDown className="absolute right-3 top-[65%] transform -translate-y-1/2 text-lightGray text-[30px] pointer-events-none" />
            </div>

            <div className="mb-4">
              <label
                htmlFor="description"
                className="block text-[14px] font-medium text-lightBlack"
              >
                {t("DESCRIPTION")}
              </label>
              <textarea
                id="description"
                name="description"
                value={description}
                onChange={handleDescriptionChange}
                rows="4"
                placeholder={t("ENTER_DESCRIPTION")}
                className={`mt-1 block w-full p-2 border ${
                  errors.description ? "border-red-500" : "border-gray-300"
                } rounded-md text-[14px] font-medium text-blackTxt`}
              ></textarea>
              {errors.description && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.description}
                </p>
              )}
            </div>

            <div className="mb-4">
              <label
                htmlFor="upload"
                className="block text-[14px] font-medium text-lightBlack"
              >
                {t("UPLOAD_IMAGE_VIDEO")}
              </label>
              <input
                type="file"
                id="upload"
                name="upload"
                onChange={handleFileChange}
                accept="image/*, video/*" // Accept both images and videos
                className="mt-1 block w-full p-2 border text-blackTxt text-[14px] font-medium border-gray-300 rounded-md"
              />
            </div>

            <div className="flex justify-end mt-6">
              <button
                type="button"
                onClick={closeDisputeModal}
                className="px-4 py-2 text-white text-[15px] font-semibold bg-greyBackGround rounded-[25px]"
              >
                {t("CLOSE")}
              </button>
              <button
                onClick={handleDisputeInfo}
                className="px-4 py-2 text-white text-[15px] font-semibold bg-darkBlue rounded-[25px] ml-4"
              >
                {t("SUBMIT")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DisputeModal;
