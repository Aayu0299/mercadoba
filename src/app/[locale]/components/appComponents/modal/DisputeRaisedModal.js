"use client";
import React, { useEffect, useState } from "react";
import { icons } from "../../commonComponents/Icons";
import { useTranslations } from "next-intl";
import {
  formatDate,
  formatDateDigitDispute,
  formatTimestampDate,
  formatTimestampDispute,
} from "../../commonComponents/formateName";
import { useSelector } from "react-redux";
import { onValue, ref } from "firebase/database";
import {
  disputChat,
  getDisputeChatHistory,
} from "@/app/utils/firebase/FirebaseServices";
import { database, storage } from "@/app/utils/firebase/firebase";
import Image from "next/image";
import { images } from "../../commonComponents/Images";
import {
  ref as storageRef,
  uploadBytes,
  getDownloadURL,
} from "firebase/storage";

const DisputeRaisedModal = ({
  disputeRaisedModal,
  closeDisputeRaisedModal,
  details,
}) => {
  const t = useTranslations();
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const userInfo = useSelector((state) => state.auth.userInfo);
  const userType = userInfo?.user_detail?.user_type || null;
  const [disputeData, setDisputeData] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  useEffect(() => {
    if (!details) return;

    let chat_node = `${details?.order_id}-${details?.seller_id}-${details?.ordered_by_user_id}`;

    const disputeRef = ref(database, `chat/dispute_chat/${chat_node}/detail`);
    const unsubscribe = onValue(disputeRef, (snapshot) => {
      setDisputeData(snapshot.exists() ? snapshot.val() : null);
    });

    return () => unsubscribe(); // Cleanup the listener when component unmounts or details change
  }, [details, userType]);

  useEffect(() => {
    if (details) {
      let chat_node = `${details?.order_id}-${details?.seller_id}-${details?.ordered_by_user_id}`;

      getDisputeChatHistory(chat_node, setMessages);
    }
  }, [details]);

  // Handle sending a new message
  const handleSendmsg = async () => {
    if (!message.trim() && !selectedFile) return;

    const buyerId = details?.ordered_by_user_id;
    const sellerId = details?.seller_id;

    let chat_node = `${details?.order_id}-${sellerId}-${buyerId}`;

    let imageUrl = null;
    let image = 0;

    // Upload image if selected
    if (selectedFile) {
      const imageRef = storageRef(
        storage,
        `chat_images/${selectedFile.name}-${Date.now()}`
      );
      const snapshot = await uploadBytes(imageRef, selectedFile);
      imageUrl = await getDownloadURL(snapshot.ref);
      image = 1;
    }
    let chatMessage = {
      buyer_id: buyerId,
      image: image,
      image_url: imageUrl,
      last_sender_id: userInfo?.user_detail?.userID,
      message: message,
      msg_read_tick: 0,
      order_id: details?.order_id,
      seller_id: sellerId,
      timestamp: Date.now(),
    };

    disputChat(chat_node, chatMessage);
    setMessage("");
  };

  return (
    <div>
      {disputeRaisedModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-end z-50">
          <div className="bg-white rounded-l-lg w-[400px] h-full shadow-lg flex flex-col">
            <div className="flex items-center justify-between border-b p-4">
              <h2 className="text-lg font-semibold">{t("DISPUTE")}</h2>
              <icons.ImCross
                onClick={closeDisputeRaisedModal}
                className="p-[12px] w-[36px] h-[36px] bg-[#e8e8e8] rounded-[50%] text-lightBlack cursor-pointer"
              />
            </div>

            <div className="relative h-full w-full overflow-y-auto m-4 py-[25px]">
              <Image
                src={images?.chatBg}
                alt="Chat Background"
                layout="fill"
                objectFit="cover"
              />
              <div className="p-4 flex-grow overflow-auto">
                <div className="w-full max-w-[220px] mx-auto relative">
                  {disputeData?.video_url ? (
                    <video
                      controls
                      className="w-full h-[140px] rounded-[15px] shadow-lg overflow-hidden"
                      poster={disputeData?.video_thumb} // Show a thumbnail before playing
                    >
                      <source src={disputeData.video_url} type="video/mp4" />
                      Your browser does not support the video tag.
                    </video>
                  ) : disputeData?.image_url ? (
                    <Image
                      src={disputeData.image_url}
                      alt="img"
                      width={1000}
                      height={1000}
                      className="w-full h-[140px] rounded-[15px] shadow-lg"
                    />
                  ) : null}
                </div>

                <h3 className="mt-[20px] text-center text-[18px] font-semibold text-blackShade">
                  {disputeData?.reason}
                </h3>
                <p className="text-[15px] text-lightBlack mt-[5px] mb-[20px] text-center">
                  {disputeData?.description}
                </p>

                <div className="mt-3 text-center mb-2">
                  <span className="text-[14px] font-medium mb-0 text-darkBlue text-center">
                    <strong>{t("CREATE_ON")} : </strong>
                    {formatTimestampDispute(disputeData?.timestamp)}
                  </span>
                </div>

                <div className=" mt-3 flex justify-center items-center">
                  <p className="text-center inline-block text-[15px] mb-4 font-normal leading-[26px] px-[25px] py-[2px] rounded-[5px] text-purplishShade bg-[#c2c4ec]">
                    {formatTimestampDate(disputeData?.timestamp)}
                  </p>
                </div>

                {messages &&
                  messages?.map((msg, index) => (
                    <div key={index}>
                      {msg?.last_sender_id === userInfo?.user_detail?.userID ? (
                        <div>
                          <div className="relative mb-[20px] pt-[4px] px-[10px] pb-[7px] max-w-[60%] [box-shadow:0_0_15px_0_rgb(94_92_154_/_10%)] text-[14px] ml-auto bg-white rounded-tl-[25px] rounded-br-[0] rounded-tr-[25px] rounded-bl-[25px]">
                            <p className="break-words p-[5px]">
                              {msg?.message}
                            </p>
                            <span className="text-lightGrayShade text-[12px] text-right block">
                              {formatDateDigitDispute(msg?.timestamp)}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <span className="mt-4 text-[1rem] font-normal leading-normal text-blackShade text-left">
                            {/* {userInfo?.user_detail?.full_name} */}
                            {msg?.last_sender_id !== "A"
                              ? userInfo?.user_detail?.full_name
                              : "Admin"}
                          </span>
                          <div className="relative mb-[20px] pt-[4px] px-[10px] pb-[7px] max-w-[60%] [box-shadow:0_0_15px_0_rgb(94_92_154_/_10%)] text-[14px] mr-auto bg-[#565e6d] text-white text-left rounded-tl-none rounded-br-[25px] rounded-tr-[25px] rounded-bl-[25px]">
                            <p className="break-words p-[5px]">
                              {msg?.message}
                            </p>
                            <span className="text-[#d0d0d0] text-[12px] text-right block">
                              {formatDateDigitDispute(msg?.timestamp)}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>

            {parseInt(details?.is_closed) == 1 ? (
              <div>
                <p className="text-[15px] mb-[40px] leading-[26px] text-lightBlack mt-[15px] text-center border-[1px] border-dashed border-lightPastelBlue bg-bgcolor p-[10px] rounded-[5px] font-normal">
                  {t("DISPUTE_CLOSED")}{" "}
                  {formatDate(details?.dispute_update_date)} {t("IN_FAVOR_OF")}{" "}
                  {details?.favour_of_user_type}
                </p>
              </div>
            ) : (
              <div className="p-3">
                <div className="min-h-[60px] p-[10px] flex justify-center items-center w-full bg-[#f5f1ee]">
                  <textarea
                    className="w-full overflow-hidden p-2.5 outline-none border-none shadow-none h-full text-[16px] max-h-[45px] rounded-[15px] scrollbar-none"
                    placeholder={t("TYPE_MESSAGE")}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault(); // Prevents new line in textarea
                        handleSendmsg(message);
                      }
                    }}
                  ></textarea>
                  <div className="flex items-center space-x-2 relative">
                    <label className="cursor-pointer">
                      <icons.CgAttachment
                        size={28}
                        className="mx-[5px] text-lightGrayShade w-[20px] cursor-pointer"
                      />
                      <input
                        type="file"
                        className="absolute inset-0  opacity-0"
                        accept="image/*"
                        onChange={handleFileChange}
                      />
                    </label>
                  </div>
                  <icons.TbSend2
                    size={28}
                    className="bg-darkpink w-[50px] h-[40px] rounded-[50%] text-white p-[5px]"
                    onClick={handleSendmsg}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DisputeRaisedModal;
