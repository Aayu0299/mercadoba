"use client";

import { useTranslations } from "next-intl";
import { images } from "../../commonComponents/Images";
import {
  formatOrderNumber,
  formatTimestamp,
  formatDateTime,
  formatTimestampDate,
} from "../../commonComponents/formateName";
import { icons } from "../../commonComponents/Icons";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  getDeleteOrderChatList,
  TrashChatHistory,
  updateRestoreAndDeleteForever,
} from "@/app/utils/firebase/FireBaseChat";
import { useSelector } from "react-redux";
import DeleteChatModal from "../modal/DeleteChatModal";
import RestoreChatModal from "./RestoreChatModal";

export default function TrashChat() {
  const t = useTranslations();

  const selectedContactRef = useRef(null);

  const userInfo = useSelector((state) => state.auth.userInfo);
  const [contactList, setContactList] = useState([]);
  const [messageList, setMessageList] = useState([]);
  const [activeHistoryChat, setActiveHistoryChat] = useState({});
  const [isSet, setReset] = useState(false);
  const [chatDeleteModalOpen, setChatDeleteModalOpen] = useState(false);

  const [selectedContact, setSelectedContact] = useState("");
  const [isChatOpen, setIsChatOpen] = useState(false);

  const [openModal, setOpenModal] = useState(false);

  const userId = userInfo?.user_detail?.userID;

  const handleBackClick = () => {
    setIsChatOpen(false);
    setSelectedContact(null);
  };

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsChatOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const unsubscribe = TrashChatHistory(
      userInfo?.user_detail,
      setContactList,
      setReset
    );
    return () => {
      unsubscribe();
    };
  }, [userInfo]);

  useEffect(() => {
    if (Object.keys(activeHistoryChat).length > 0) {
      setMessageList([]);
      const unsubscribechat = getDeleteOrderChatList(
        activeHistoryChat,
        null,
        setMessageList
      );
      return () => {
        if (typeof unsubscribechat === "function") {
          unsubscribechat();
        }
      };
    }
  }, [activeHistoryChat]);

  useEffect(() => {
    if (isSet) {
      if (Object.keys(activeHistoryChat).length > 0) {
        setMessageList([]);
        const unsubscribechat = getDeleteOrderChatList(
          activeHistoryChat,
          null,
          setMessageList
        );
        return () => {
          if (typeof unsubscribechat === "function") {
            unsubscribechat();
          }
        };
      }
    }
  }, [isSet, activeHistoryChat]);

  useEffect(() => {
    if (isSet) {
      const unsubscribe = TrashChatHistory(
        userInfo?.user_detail,
        setContactList,
        setReset
      );
      return () => {
        unsubscribe();
      };
    }
  }, [isSet, userInfo?.user_detail]);

  const handleContactClick = async (contact) => {
    // setMessageList([]);
    setSelectedContact(contact);
    selectedContactRef.current = contact;
    setIsChatOpen(true);
    setActiveHistoryChat(contact);
  };

  const handleRestoreClick = async () => {
    updateRestoreAndDeleteForever(
      activeHistoryChat,
      "restore",
      setReset,
      setActiveHistoryChat
    );
    setOpenModal(false);
    setIsChatOpen(false);
    setSelectedContact(null);
  };

  const handleDeleteForeverClick = async () => {
    updateRestoreAndDeleteForever(
      activeHistoryChat,
      "delete_forever",
      setReset,
      setActiveHistoryChat
    );
    setChatDeleteModalOpen(false);
    setIsChatOpen(false);
    setSelectedContact(null);
  };

  const sortedMessagesList = useMemo(() => {
    const messagesArray = Object.values(messageList).sort(
      (a, b) => a.timestamp - b.timestamp
    );
    const groupedMessages = messagesArray.reduce((acc, message) => {
      const dateKey = formatTimestampDate(
        new Date(message.timestamp),
        "dd MMM yyyy"
      ); // Example: "08 Mar 2025"
      if (!acc[dateKey]) acc[dateKey] = [];
      acc[dateKey].push(message);
      return acc;
    }, {});
    return groupedMessages;
    //  return contactList.sort((a, b) => b.timestamp - a.timestamp);
  }, [messageList]);

  // Assuming messageList is an array of contacts with the latest timestamp
  const sortedContactList = useMemo(() => {
    return contactList.sort((a, b) => b.timestamp - a.timestamp);
  }, [contactList]);

  return (
    <div className="commonPadding bg-darkGrey pt-[60px] lg:pt-[30px] mt-[-10px]">
      <div className="grid grid-cols-12 gap-4 pb-2">
        {/* contact list */}
        <div
          className={`col-span-12 md:col-span-4 rounded-[15px] overflow-hidden shadow-[0_0_15px_#0000001a] bg-white ${
            isChatOpen ? "hidden md:block" : ""
          }`}
        >
          <div className="px-4 py-[10px] h-[60px] flex items-center">
            <h2 className="text-xl font-semibold text-blackTxt">
              {t("TRASH_CHATS")}
            </h2>
          </div>
          <div className="h-[700px] overflow-y-auto">
            {sortedContactList?.length === 0 ? (
              <div className="flex flex-col justify-center items-center">
                <Image src={images.NoChat} alt="No Chat Contacts" />
                <h2 className="mt-6 text-[18px] font-medium text-[#c9c9c9] px-[20px]">
                  {t("NO_CHAT_RECORD_FOUND")}
                </h2>
              </div>
            ) : (
              sortedContactList &&
              sortedContactList?.length > 0 &&
              sortedContactList?.map((contact, index) => (
                <div
                  key={index}
                  className="px-4 py-[10px] relative overflow-hidden li-ripple border-b border-[#f7f7f7] cursor-pointer flex items-center space-x-3 hover:bg-greyLightShade"
                  onClick={() => handleContactClick(contact)}
                >
                  <div className="flex items-center justify-center">
                    <div className="relative w-[50px] h-[50px]">
                      <Image
                        width={100}
                        height={100}
                        src={contact?.avatar ? contact?.avatar : images.userImg}
                        alt="Avatar"
                        className="w-[50px] h-[50px] rounded-[50%] border border-[#d9d9d9]"
                      />
                      {parseInt(contact?.is_deleted) !== 1 &&
                        contact?.online == "Online" && (
                          <span className="absolute top-[2px] right-[2px] h-[10px] w-[10px] bg-green border-2 border-green rounded-full"></span>
                        )}
                    </div>
                  </div>

                  <div className="flex flex-col w-full">
                    <div className="flex justify-between items-center w-full">
                      <h2 className="text-left text-ellipsis overflow-hidden font-bold text-[15px]">
                        {contact?.full_name}
                      </h2>
                      <span className="text-right text-[13px] text-lightBlack ml-[5px]">
                        {formatDateTime(contact?.timestamp)}
                      </span>
                    </div>
                    <div className="mt-1 relative">
                      <p className="text-[12px] text-lightBlack overflow-hidden text-ellipsis line-clamp-1 mb-0">
                        {formatOrderNumber(contact?.order_number)}
                      </p>

                      {contact?.unread_count > 0 &&
                        contact?.history_id !==
                          activeHistoryChat?.history_id && (
                          <span className="absolute top-0 right-0 bg-darkpink text-white text-[12px] font-medium h-[19px] leading-[19px] min-w-[9px] rounded-[12px] px-[7px] text-center">
                            {contact?.unread_count}
                          </span>
                        )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Chat Section */}
        <div
          className={`col-span-12 md:col-span-8 ${
            isChatOpen ? "" : "hidden md:block"
          }`}
        >
          {selectedContact ? (
            <div className="flex flex-col items-start rounded-[15px] overflow-hidden shadow-[0_0_15px_#0000001a] border border-[#e8e8e8]">
              {/* Top Section */}
              <div className="px-[15px] py-[10px] flex justify-between items-center w-full h-[73px] rounded-md relative bg-white">
                <div className="flex justify-center items-center">
                  <icons.IoArrowBackOutline
                    size={22}
                    className="md:hidden text-lightGrayShade mr-1"
                    onClick={handleBackClick}
                  />
                  <div className="relative w-[40px] h-[40px]">
                    <Image
                      src={
                        activeHistoryChat?.avatar
                          ? activeHistoryChat?.avatar
                          : images.userImg
                      }
                      width={100}
                      height={100}
                      alt="Avatar"
                      className="w-full h-full rounded-full"
                    />

                    {parseInt(activeHistoryChat?.is_deleted) !== 1 &&
                      activeHistoryChat?.online == "Online" && (
                        <span className="absolute top-[2px] right-[2px] h-[10px] w-[10px] bg-green border-2 border-green rounded-full"></span>
                      )}
                  </div>
                  <div className="ml-4 flex flex-col">
                    <h2 className="text-base font-bold text-blackTxt">
                      {activeHistoryChat?.full_name
                        ? activeHistoryChat?.full_name
                        : ""}
                    </h2>
                    <p className="text-xs font-normal text-lightBlack">
                      {activeHistoryChat?.order_number
                        ? activeHistoryChat?.order_number
                        : ""}
                    </p>
                  </div>
                </div>
              </div>

              {/* Message Section */}
              <div
                className="bg-darkGrey overflow-y-auto w-full mb-4"
                style={{ height: "calc(100% - 220px)", scrollbarWidth: "thin" }}
              >
                <div className="py-[15px] h-[556px] w-full">
                  <div className="relative h-auto">
                    <Image
                      src={images?.chatBg}
                      alt="Chat Background"
                      layout="fill"
                      objectFit="cover"
                      className="!h-auto"
                    />
                    {Object.entries(sortedMessagesList)?.map(([date, msgs]) => {
                      return (
                        <div key={date} className="mb-6">
                          <p className="w-full text-center mb-4">
                            <span className="text-purplishShade bg-[#c2c4ec] rounded px-[25px] py-[2px]">
                              {date}
                            </span>
                          </p>
                          {msgs?.map((msg, index) => {
                            const isSender = msg.last_sender_id === userId;
                            return (
                              <div
                                key={index}
                                className={`flex px-5 mb-5 ${
                                  isSender ? "justify-end" : "justify-start"
                                }`}
                              >
                                <div
                                  className={`max-w-[60%] min-w-[105px] p-[5px]
                          
                          ${
                            isSender
                              ? "z-[9] bg-white text-[#111] rounded-tl-[25px] rounded-br-[0] rounded-tr-[25px] rounded-bl-[25px] shadow-[0_0_15px_#5e5c9a1a]"
                              : "z-[9] bg-[#565e6d] text-white rounded-tl-none rounded-br-[25px] rounded-tr-[25px] rounded-bl-[25px] shadow-[0_0_15px_#5e5c9a1a]"
                          }
                        `}
                                >
                                  <p className="text-[14px] p-[5px] pb-0">
                                    {msg.message}
                                  </p>
                                  <span className="flex items-center justify-end text-[12px] text-[#d0d0d0]">
                                    {formatTimestamp(msg.timestamp)}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Send Message Input */}
              <div className="min-h-[60px] p-[10px] mb-3 flex justify-center items-center w-full bg-[#f5f1ee]">
                <button
                  onClick={() => setChatDeleteModalOpen(true)}
                  className="text-[15px] font-semibold text-white bg-red-600 rounded-[25px] px-4 py-2 m-1 transform hover:scale-95 hover:[transition:all_ease-in-out_.3s] "
                >
                  {t("DELETE_FOREVER")}
                </button>
                <button
                  onClick={() => setOpenModal(true)}
                  className="text-[15px] font-semibold text-white bg-darkBlue rounded-[25px] px-4 py-2 m-1 transform hover:scale-95 hover:[transition:all_ease-in-out_.3s] "
                >
                  {t("CHAT_RESTORE")}
                </button>
              </div>
            </div>
          ) : (
            <>
              {sortedContactList?.length === 0 ? (
                <div className="flex flex-col justify-center items-center">
                  <Image src={images.NoChat} alt="No Chat Selected" />
                  <h2 className="mt-8 text-[24px] font-medium text-[#c9c9c9]">
                    {t("NO_CHAT_RECORD_FOUND")}
                  </h2>
                </div>
              ) : (
                <div className="flex flex-col justify-center items-center">
                  <Image src={images.NoChat} alt="No Chat Selected" />
                  <h2 className="mt-8 text-[24px] font-medium text-[#c9c9c9]">
                    {t("PLEASE_SELECT_CHAT_HISTORY")}
                  </h2>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <DeleteChatModal
        chatDeleteModalOpen={chatDeleteModalOpen}
        closeDeleteChatModal={() => setChatDeleteModalOpen(false)}
        handleDeleteChat={handleDeleteForeverClick}
      />

      <RestoreChatModal
        openModal={openModal}
        closeBlockModal={() => setOpenModal(false)}
        handleConfirm={handleRestoreClick}
      />
    </div>
  );
}
