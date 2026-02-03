"use client";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { images } from "../commonComponents/Images";
import { icons } from "../commonComponents/Icons";
import Image from "next/image";
import { STATUS_CODES } from "@/app/utils/statusCode";
import { useLoader } from "@/app/contexts/LoaderContext";
import {
  fetchBuyerOrderDetail,
  getOrderDetailData,
} from "@/app/services/APIClient";
import {
  ChatHistory,
  getOrderChatList,
  sendMessage,
  getOrderChatMessage,
  updateMessage,
  updateChatHistory,
  getBlockStatus,
  blockUser,
  unblockUser,
  deleteChat,
} from "@/app/utils/firebase/FireBaseChat";
import {
  formatDateTime,
  formatOrderNumber,
  formatTimestamp,
  formatTimestampDate,
  toLowerCaseSafe,
} from "../commonComponents/formateName";
import Swal from "sweetalert2";
import BlockUnblockChatModal from "./modal/BlockUnblockChatModal";
import { useTranslations } from "next-intl";
import DeleteChatModal from "./modal/DeleteChatModal";
import { useSelector } from "react-redux";
import { RiCheckDoubleFill } from "react-icons/ri";
import { FaCheckDouble } from "react-icons/fa6";
import {
  get,
  getDatabase,
  onChildChanged,
  ref,
  update,
} from "firebase/database";
import {
  ref as storageRef,
  uploadBytes,
  getDownloadURL,
} from "firebase/storage";
import { storage } from "@/app/utils/firebase/firebase";

export default function ChatPage({ slug }) {
  const userInfo = useSelector((state) => state.auth.userInfo);
  const userType = userInfo?.user_detail?.user_type;
  const userId = userInfo?.user_detail?.userID;
  const t = useTranslations();
  const orderID = slug?.[1] ?? null;
  const buyerId = slug?.[2] ?? null;
  const selectedContactRef = useRef(null);
  const messageContainerRef = useRef(null);
  const { setLoading } = useLoader();
  const [selectedContact, setSelectedContact] = useState("");
  const [isChatVisible, setIsChatVisible] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [detail, setDetail] = useState({});
  const [category, setCategory] = useState([]);
  const [downloadURL, setDownloadURL] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [messageList, setMessageList] = useState([]);
  const [contactList, setContactList] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const dropdownRef = useRef(null);
  const [openModal, setOpenModal] = useState(false);
  const [chatDeleteModalOpen, setChatDeleteModalOpen] = useState(false);
  const [activeHistoryChat, setActiveHistoryChat] = useState({});
  const [blockCurrentStatus, setBlockCurrentStatus] = useState(0);
  const [blockStatus, setBlockStatus] = useState("");
  const [action, setAction] = useState("");
  const database = getDatabase();
  const [selectedFile, setSelectedFile] = useState(null);
  const currentChatNodeRef = useRef(null);
  const loadedMessageIds = useRef(new Set()); // Track already loaded messages

  useEffect(() => {
    const chatData = {
      sellerId: activeHistoryChat?.seller_id || detail?.seller_id,
      buyerId: activeHistoryChat?.buyer_id || buyerId,
      userId: userId,
    };
    const unsubscribe = getBlockStatus(chatData, setBlockCurrentStatus);
    return () => {
      unsubscribe();
    };
  }, [activeHistoryChat, detail, buyerId, userId]);

  // handle the effect of unblock user action
  useEffect(() => {
    if (action == "unblock") {
      handleConfirmAction();
    }
  }, [action]);

  useEffect(() => {
    switch (blockCurrentStatus) {
      case 1:
        setBlockStatus(t("I_HAVE_BLOCKED_USER"));
        break;
      case 2:
        setBlockStatus(t("USER_HAS_BLOCKED_ME"));
        break;
      case 3:
        setBlockStatus(t("I_HAVE_BLOCKED_USER")); // If both blocked, show the same message as self-block
        break;
      default:
        setBlockStatus("");
        break;
    }
  }, [blockCurrentStatus, t]);

  const handleConfirmAction = async () => {
    const chatData = {
      sellerId: activeHistoryChat?.seller_id || detail?.seller_id,
      buyerId: activeHistoryChat?.buyer_id || buyerId,
      userId: userId,
    };
    const blockUserNode =
      Number(chatData.sellerId) > Number(chatData.buyerId)
        ? `${chatData.buyerId}-${chatData.sellerId}`
        : `${chatData.sellerId}-${chatData.buyerId}`;
    try {
      if (action === "block") {
        await blockUser({ ...chatData, blockedBy: userId });
        setBlockCurrentStatus(1);
      } else if (action === "unblock") {
        await unblockUser(chatData);
        // Fetch block status from Firebase
        const blockUsersRef = ref(database, `block_users/${blockUserNode}`);
        const snapshot = await get(blockUsersRef);

        if (snapshot.exists()) {
          const blockedBy = snapshot.val().blocked_by;

          if (blockedBy == "Both") {
            setBlockCurrentStatus(3); // Both users have blocked each other
          } else if (blockedBy == chatData.userId) {
            setBlockCurrentStatus(1); // Seller has blocked the buyer
          } else if (blockedBy != chatData.userId) {
            setBlockCurrentStatus(2); // Buyer has blocked the seller
          } else {
            setBlockCurrentStatus(0);
          }
        } else {
          setBlockCurrentStatus(0);
        }
      }

      setIsDropdownOpen(false);
      setOpenModal(false);
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const closeBlockModal = () => {
    setOpenModal(false);
  };

  const closeDeleteChatModal = () => {
    setChatDeleteModalOpen(false);
  };

  const handleBackClick = () => {
    setIsChatVisible(false);
    setSelectedContact(null);
  };

  const handleMessageChange = (e) => {
    setNewMessage(e.target.value);
  };

  useEffect(() => {
    const unsubscribe = ChatHistory(userInfo?.user_detail, setContactList);
    return () => {
      unsubscribe();
    };
  }, [userInfo]);

  // function for handling first time chat list data
  useEffect(() => {
    if (Object.keys(activeHistoryChat) == 0 && detail?.orderID > 0) {
      setActiveHistoryChat({
        chat_type: "order",
        user_id: userInfo?.user_detail?.userID,
        buyer_id: detail?.ordered_by_user_id,
        seller_id: detail?.seller_id,
        order_number: detail?.order_number,
        history_id: detail?.orderID,
      });
    }
  }, [detail?.orderID]);

  useEffect(() => {
    let unsubscribe = null;

    const setupChat = async () => {
      if (Object.keys(activeHistoryChat).length > 0) {
        const chatNode = `${activeHistoryChat.seller_id}-${activeHistoryChat.buyer_id}-${activeHistoryChat.history_id}`;
        currentChatNodeRef.current = chatNode;
        loadedMessageIds.current = new Set(); // Reset for new chat
        setMessageList([]);

        unsubscribe = await getOrderChatList(
          activeHistoryChat,
          null,
          (newMessage) => {
            if (
              currentChatNodeRef.current === chatNode &&
              !loadedMessageIds.current.has(newMessage.messageId)
            ) {
              loadedMessageIds.current.add(newMessage.messageId);
              setMessageList((prev) => [...prev, newMessage]);
            }
          },
          (initialMessages) => {
            if (currentChatNodeRef.current === chatNode) {
              initialMessages.forEach((msg) =>
                loadedMessageIds.current.add(msg.messageId)
              );
              setMessageList(initialMessages);
            }
          }
        );
      }
    };

    setupChat();

    return () => {
      if (unsubscribe && typeof unsubscribe === "function") {
        unsubscribe();
      }
      currentChatNodeRef.current = null;
    };
  }, [activeHistoryChat]);

  useEffect(() => {
    if (!activeHistoryChat?.history_id) return;

    const chatNode = `${activeHistoryChat.seller_id}-${activeHistoryChat.buyer_id}-${activeHistoryChat.history_id}`;
    const readStatusRef = ref(database, `chat/order_chat/${chatNode}/messages`);

    const unsubscribe = onChildChanged(readStatusRef, (snapshot) => {
      if (snapshot.exists() && snapshot.key) {
        const updatedMessage = snapshot.val();
        if (updatedMessage.msg_read_tick === 1) {
          setMessageList((prev) =>
            prev?.map((msg) =>
              msg.messageId === snapshot.key
                ? { ...msg, msg_read_tick: 1 }
                : msg
            )
          );
        }
      }
    });

    return () => unsubscribe();
  }, [activeHistoryChat]);

  // Handling the mark read functinality
  useEffect(() => {
    const updateData = async () => {
      const chatNode = `${activeHistoryChat.seller_id}-${activeHistoryChat.buyer_id}-${activeHistoryChat.history_id}`;
      const unreadMessageList = messageList?.filter((message) => {
        if (
          parseInt(activeHistoryChat?.history_id) > 0 &&
          message.last_sender_id !== activeHistoryChat.user_id &&
          message.msg_read_tick === 0 &&
          parseInt(activeHistoryChat?.history_id) == parseInt(message?.order_id)
        ) {
          return message;
        }
      });

      const updates = {};
      const payloads = await Promise.all(
        unreadMessageList?.map((message) => {
          if (
            parseInt(activeHistoryChat?.history_id) > 0 &&
            message.last_sender_id !== activeHistoryChat.user_id &&
            message.msg_read_tick === 0 &&
            parseInt(activeHistoryChat?.history_id) ==
              parseInt(message?.order_id)
          ) {
            updates[
              `/chat/order_chat/${chatNode}/messages/${message.messageId}/msg_read_tick`
            ] = 1;
          }
        })
      );
      if (Object.keys(updates).length > 0) {
        let msgReadTickRes = await update(ref(database), updates);
      }
      setTimeout(() => {
        updateChatHistory(activeHistoryChat);
      }, [1000]);
    };

    updateData();
  }, [messageList]);

  // Function to send message
  const handleSendMessage = useCallback(async () => {
    if (blockCurrentStatus === 2) {
      return;
    }
    if (blockCurrentStatus === 3) {
      return;
    }
    if (newMessage.trim() !== "" || selectedFile) {
      try {
        const messageData = {
          sellerId: activeHistoryChat?.seller_id
            ? activeHistoryChat?.seller_id
            : detail?.seller_id,
          orderId: activeHistoryChat?.history_id
            ? activeHistoryChat?.history_id
            : orderID,
          buyerId: activeHistoryChat?.buyer_id
            ? activeHistoryChat?.buyer_id
            : buyerId,
          senderId: activeHistoryChat?.seller_id
            ? activeHistoryChat?.seller_id
            : detail?.seller_id,
          orderNumber: activeHistoryChat?.order_number
            ? activeHistoryChat?.order_number
            : detail.order_number,
          loggedInUserId: userId,
          message: newMessage,
          timestamp: Date.now(),
        };

        // const downloadURL = "";
        let imageUrl = null;
        let image = 0;

        // Upload image if selected
        if (selectedFile) {
          // const imageRef = storageRef(
          //   storage,
          //   `chat_photos/${selectedFile.name}-${Date.now()}`
          // );
          // const snapshot = await uploadBytes(imageRef, selectedFile);
          // imageUrl = await getDownloadURL(snapshot.ref);
          // image = 1;
        }

        // await sendMessage(
        //   { ...messageData, message: newMessage },
        //   downloadURL,
        //   blockCurrentStatus
        // );

        await sendMessage(
          { ...messageData, message: newMessage, image, imageUrl },
          imageUrl,
          blockCurrentStatus
        );
        setNewMessage("");
        setSelectedFile(null);
      } catch (error) {
        console.error("Error sending message:", error);
      }
    }
  }, [newMessage, buyerId, detail, orderID, downloadURL]);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  // const handleFileChange = (event) => {
  //   const file = event.target.files[0];
  //   if (file) {
  //     const allowedExtensions = ["png", "jpeg", "jpg", "gif"];
  //     const fileExtension = file.name.split(".").pop().toLowerCase();
  //     if (!allowedExtensions.includes(fileExtension)) {
  //       Swal.fire({
  //         title: "Oops...",
  //         text: "invalid extension!",
  //         icon: "error",
  //         confirmButtonText: "OK",
  //         confirmButtonColor: "#3085d6",
  //         customClass: {
  //           popup: "small-swal",
  //           confirmButton: "ok-button",
  //         },
  //       });

  //       event.target.value = "";
  //       return;
  //     }
  //   }
  // };

  const handleContactClick = async (contact) => {
    const id = contact.history_id ? contact.history_id : orderID;
    // setMessageList([]);
    setSelectedContact(contact);
    selectedContactRef.current = contact;
    setIsChatVisible(true);
    if (id) {
      if (userInfo?.user_detail?.user_type === "seller") {
        getOrderDetail(id);
      } else if (userInfo?.user_detail?.user_type === "buyer") {
        getBuyerOrderDetail(id);
      }
      setActiveHistoryChat(contact);
    }
  };

  // function for get new order detail for seller
  const getOrderDetail = useCallback(
    async (orderID) => {
      try {
        setLoading(true);
        const response = await getOrderDetailData(orderID);

        if (response.status_code == STATUS_CODES.SUCCESS) {
          const sellerOrderDetail = response?.data?.order_detail;

          const productCategory = sellerOrderDetail?.product || [];
          setDetail(sellerOrderDetail);
          setCategory(productCategory);
          setSelectedContact({
            full_name: sellerOrderDetail?.full_name,
            number: sellerOrderDetail?.number,
            ...sellerOrderDetail,
          });
          setIsChatVisible(true); // for open chat
        } else if (response.status_code === STATUS_CODES.BAD_REQUEST) {
          Toster(response?.message, "error");
        }
      } catch (error) {
      } finally {
        setLoading(false);
      }
    },
    [setLoading]
  );

  useEffect(() => {
    if (orderID) {
      if (userInfo?.user_detail?.user_type == "seller") {
        getOrderDetail(orderID);
      }
    }
  }, [orderID, userInfo, getOrderDetail]);

  //======== buyer side order detail api===
  const getBuyerOrderDetail = useCallback(
    async (orderID) => {
      try {
        setLoading(true);
        const response = await fetchBuyerOrderDetail(orderID);
        if (response.status_code == STATUS_CODES.SUCCESS) {
          const orderDetail = response?.data?.order_detail;

          const productCategory = orderDetail?.product || [];
          setDetail(orderDetail);
          setCategory(productCategory);
          setSelectedContact({
            full_name: orderDetail?.full_name,
            number: orderDetail?.number,
            ...orderDetail,
          });
          setIsChatVisible(true); // for open chat
        } else if (response.status_code === STATUS_CODES.BAD_REQUEST) {
          Toster(response?.message, "error");
        }
      } catch (error) {
      } finally {
        setLoading(false);
      }
    },
    [setLoading]
  );

  useEffect(() => {
    if (orderID) {
      if (userInfo?.user_detail?.user_type == "buyer") {
        getBuyerOrderDetail(orderID);
      }
    }
  }, [orderID, userInfo, getBuyerOrderDetail]);

  // Assuming messageList is an array of contacts with the latest timestamp
  const sortedMessageList = useMemo(() => {
    return contactList.sort((a, b) => b.timestamp - a.timestamp);
  }, [contactList]);

  // function for handling deleted chat
  const handleDeleteChat = async () => {
    const chatData = {
      sellerId: activeHistoryChat?.seller_id,
      buyerId: activeHistoryChat?.buyer_id,
      orderId: activeHistoryChat?.history_id,
      loggedInUserId: userId,
    };
    await deleteChat(
      chatData,
      setMessageList,
      setChatDeleteModalOpen,
      userType
    );
    // Remove only the last message from chat history
    setContactList((prevContacts) =>
      prevContacts?.map((contact) =>
        contact.history_id === chatData.orderId
          ? { ...contact, last_message: "" }
          : contact
      )
    );
    if (Object.keys(activeHistoryChat).length > 0) {
      setMessageList([]);
      const chatNode = `${activeHistoryChat.seller_id}-${activeHistoryChat.buyer_id}-${activeHistoryChat.history_id}`;
      currentChatNodeRef.current = chatNode;
      loadedMessageIds.current.clear();

      const unsubscribechat = getOrderChatList(
        activeHistoryChat,
        null,
        (newMessage) => {
          if (
            currentChatNodeRef.current === chatNode &&
            !loadedMessageIds.current.has(newMessage.messageId)
          ) {
            loadedMessageIds.current.add(newMessage.messageId);
            setMessageList((prev) =>
              Array.isArray(prev) ? [...prev, newMessage] : [newMessage]
            );
          }
        }
      );
      return () => {
        if (typeof unsubscribechat === "function") {
          unsubscribechat();
        }
      };
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    // Attach listener only when dropdown is open
    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownOpen]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsChatVisible(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const scrollToBottom = () => {
    if (messageContainerRef.current) {
      messageContainerRef.current.scrollTop =
        messageContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messageList]);

  // function to send message on enter
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  function getUserDetailIfNotSet(value = "full_name") {
    if (userType == "seller") {
      if (value == "full_name") {
        return detail?.full_name;
      }
      if (value == "userImage") {
        return detail?.buyer_image;
      }
    } else {
      if (value == "full_name") {
        return detail?.full_name;
      }
      if (value == "userImage") {
        return detail?.seller_image;
      }
    }
  }

  return (
    <div className="commonPadding bg-darkGrey pt-[70px] ">
      <div className="grid grid-cols-12 gap-4 pb-2">
        {/* Contact List */}
        <div
          className={`col-span-12 md:col-span-4 rounded-[15px] overflow-hidden shadow-[0_0_15px_#0000001a] bg-white ${
            isChatVisible ? "hidden md:block" : ""
          }`}
        >
          <div className="px-4 py-[10px] h-[60px] flex items-center">
            <h2 className="text-xl font-semibold text-blackTxt">
              {t("CHAT_HISTORY")}
            </h2>
          </div>

          <div
            className="h-[700px] overflow-y-auto"
            style={{ scrollbarWidth: "thin" }}
          >
            {sortedMessageList.length === 0 ? (
              <div className="flex flex-col justify-center items-center">
                <Image src={images.NoChat} alt="No Chat Contacts" />
                <h2 className="mt-6 text-[18px] font-medium text-[#c9c9c9] px-[20px]">
                  {t("NO_CHAT_RECORD_FOUND")}
                </h2>
              </div>
            ) : (
              sortedMessageList?.map((contact, index) => (
                <div
                  key={index}
                  className={`relative overflow-hidden li-ripple px-4 py-[10px] border-b border-[#f7f7f7] cursor-pointer flex hover:bg-[#f2f2f2] items-center space-x-3 ${
                    activeHistoryChat?.history_id === contact.history_id
                      ? "bg-[#e7e6e6]"
                      : "hover:bg-greyLightShade"
                  }`}
                  onClick={() => handleContactClick(contact)}
                >
                  <div className="flex items-center justify-center">
                    <div className="relative w-[50px] h-[50px]">
                      <Image
                        src={contact?.avatar ? contact?.avatar : images.userImg}
                        width={100}
                        height={100}
                        alt="Avatar"
                        className="w-full h-full rounded-full"
                      />

                      {parseInt(detail.is_deleted) !== 1 &&
                        activeHistoryChat?.is_deleted != 1 &&
                        contact?.online == "Online" && (
                          <span className="absolute top-[2px] right-[2px] h-[10px] w-[10px] bg-green border-2 border-green rounded-full"></span>
                        )}
                    </div>
                  </div>

                  <div className="flex flex-col w-full">
                    <div className="flex justify-between items-center w-full">
                      <h2 className="text-left text-ellipsis overflow-hidden font-bold text-[15px]">
                        {contact.full_name}
                      </h2>
                      <span className="text-right text-[13px] text-lightBlack ml-[5px]">
                        {formatDateTime(contact?.timestamp)}
                      </span>
                    </div>
                    <div className="mt-1 relative">
                      <p className="text-[12px] text-lightBlack overflow-hidden text-ellipsis line-clamp-1 mb-0">
                        {formatOrderNumber(contact.order_number)}
                      </p>

                      <p className="text-[12px] text-lightBlack overflow-hidden text-ellipsis  mb-0 line-clamp-2">
                        {contact.last_message}
                      </p>

                      {contact.unread_count > 0 &&
                        contact.history_id !== activeHistoryChat.history_id && (
                          <span className="absolute top-0 right-0 bg-darkpink text-white text-[12px] font-medium h-[19px] leading-[19px] min-w-[9px] rounded-[12px] px-[7px] text-center">
                            {contact.unread_count}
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
            isChatVisible ? "" : "hidden md:block"
          }`}
        >
          {selectedContact ? (
            <div className="flex flex-col items-start rounded-[15px] overflow-hidden shadow-[0_0_15px_#0000001a] border border-[#e8e8e8]">
              {/* top section */}
              <div className="px-[15px] py-[10px] flex justify-between items-center w-full h-[73px] rounded-md relative bg-white">
                <div className="flex justify-center items-center">
                  <icons.IoArrowBackOutline
                    size={22}
                    className="md:hidden text-[#828282] mr-1"
                    onClick={handleBackClick}
                  />

                  <div className="relative w-[40px] h-[40px]">
                    <Image
                      src={
                        activeHistoryChat?.avatar
                          ? activeHistoryChat?.avatar
                          : getUserDetailIfNotSet("userImage")
                      }
                      width={100}
                      height={100}
                      alt="Avatar"
                      className="w-full h-full rounded-full"
                    />

                    {parseInt(detail.is_deleted) !== 1 &&
                      activeHistoryChat?.is_deleted != 1 &&
                      activeHistoryChat?.online == "Online" && (
                        <span className="absolute top-[2px] right-[2px] h-[10px] w-[10px] bg-green border-2 border-green rounded-full"></span>
                      )}
                  </div>

                  <div className="ml-4 flex flex-col">
                    <h2 className="text-base font-bold text-blackTxt">
                      {activeHistoryChat?.full_name
                        ? activeHistoryChat?.full_name
                        : getUserDetailIfNotSet("full_name")}
                    </h2>
                    <p className="text-xs font-normal text-lightBlack">
                      {formatOrderNumber(activeHistoryChat.order_number)}
                    </p>
                  </div>
                </div>
                {/* Dropdown Button */}
                {parseInt(detail.is_deleted) !== 1 &&
                  activeHistoryChat?.is_deleted != 1 && (
                    <div className="relative">
                      <button
                        className="p-1 bg-[#0000000d] w-[35px] h-[35px] rounded-[50%]"
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      >
                        <icons.PiDotsThreeVerticalBold className="text-[28px] text-lightBlack" />
                      </button>
                      {isDropdownOpen && (
                        <div
                          className="absolute right-0 mt-2 w-40 bg-white shadow-[0_5px_8px_#00000033] rounded-md"
                          ref={dropdownRef}
                        >
                          <button
                            className="w-full flex items-center px-3 py-2 text-left text-[15px] font-normal text-lightBlack hover:bg-gray-100"
                            onClick={() => {
                              setAction(
                                blockCurrentStatus === 1 ||
                                  blockCurrentStatus === 3
                                  ? "unblock"
                                  : "block"
                              );
                              if (
                                blockCurrentStatus !== 1 &&
                                blockCurrentStatus !== 3
                              ) {
                                setOpenModal(true);
                              }
                            }}
                          >
                            <icons.MdBlockFlipped
                              size={19}
                              className="mr-[5px] text-arrowLight"
                            />
                            {blockCurrentStatus === 1 ||
                            blockCurrentStatus === 3
                              ? t("UNBLOCK_TEXT")
                              : t("BLOCK_TEXT")}
                          </button>

                          <button
                            className="w-full flex items-center px-3 py-2 text-left text-[15px] font-normal text-lightBlack hover:bg-gray-100"
                            onClick={() => {
                              setIsDropdownOpen(false);
                              setChatDeleteModalOpen(true);
                            }}
                          >
                            <icons.RiDeleteBin6Line
                              size={19}
                              className="mr-[5px] text-arrowLight"
                            />
                            {t("DELETE_CHAT")}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
              </div>

              {/* category */}
              <div className="flex justify-start items-start px-3 py-[10px] mt-1 w-full bg-white">
                <div className="mr-2">
                  {category?.length > 0 &&
                  category[0]?.feature_image_url &&
                  category[0]?.feature_image ? (
                    <Image
                      src={`${category[0]?.feature_image_url.replace(
                        /\/$/,
                        ""
                      )}/${category[0]?.feature_image}`}
                      alt="Avatar"
                      width={40}
                      height={40}
                      className="w-[54px] h-[47px] rounded-[4px] border border-[#d9d9d9] object-cover"
                    />
                  ) : null}
                </div>

                <div>
                  <p className="text-[15px] font-normal text-lightBlack">
                    {category[0]?.category_name}
                  </p>
                  <p className="text-[15px] font-normal text-lightBlack">
                    {category[0]?.name}
                  </p>
                </div>
              </div>

              {/* message section */}
              <div
                className="bg-darkGrey overflow-y-auto w-full mb-4"
                ref={messageContainerRef}
                style={{ height: "calc(100% - 220px)", scrollbarWidth: "thin" }}
              >
                <div className="py-[15px] h-[556px] w-full">
                  {messageList.length > 0 &&
                    messageList?.map((msg, index) => {
                      const isSender = msg.last_sender_id === userId;
                      const currentMessageDateLabel = formatTimestampDate(
                        msg.timestamp
                      );

                      const previousMessageDateLabel =
                        index > 0
                          ? formatTimestampDate(
                              messageList[index - 1].timestamp
                            )
                          : null;

                      return (
                        <div className="" key={index}>
                          {(index === 0 ||
                            currentMessageDateLabel !==
                              previousMessageDateLabel) && (
                            <p className="w-full text-center mb-4">
                              <span className="text-purplishShade bg-[#c2c4ec] rounded px-[25px] py-[2px]">
                                {currentMessageDateLabel}
                              </span>
                            </p>
                          )}

                          <div
                            className={`flex px-5 mb-5 ${
                              isSender ? "justify-end" : "justify-start"
                            }`}
                          >
                            <div
                              className={`max-w-[60%] min-w-[105px] p-[5px] break-words ${
                                isSender
                                  ? "bg-white text-[#111] rounded-lg rounded-br-none shadow-[0_0_15px_#5e5c9a1a]" // Sent by sender (right side)
                                  : "bg-[#565e6d] text-white rounded-lg rounded-tl-none shadow-[0_0_15px_#5e5c9a1a]" // Sent by receiver (left side)
                              }`}
                            >
                              <p className="text-[14px] p-[5px] pb-0 whitespace-pre-wrap break-words">
                                {msg.message}
                              </p>

                              <span className="flex items-center justify-end text-[12px] text-[#d0d0d0]">
                                {formatTimestamp(msg.timestamp)}

                                {isSender &&
                                  (msg.msg_read_tick === 1 ? (
                                    <RiCheckDoubleFill
                                      size={18}
                                      className="ml-1 text-[#595ca4] font-bold"
                                    />
                                  ) : (
                                    <FaCheckDouble className="ml-1 text-gray-400" />
                                  ))}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* send message input */}
              {parseInt(detail.is_deleted) !== 1 &&
                activeHistoryChat?.is_deleted != 1 &&
                !(
                  toLowerCaseSafe(userType) === "buyer" &&
                  toLowerCaseSafe(detail?.cancel_by) === "buyer"
                ) && (
                  <div className="min-h-[60px] p-[10px] mb-3 flex justify-center items-center w-full bg-[#f5f1ee]">
                    {blockCurrentStatus > 0 ? (
                      <p className="text-red-600">{blockStatus}</p>
                    ) : (
                      <div className="min-h-[60px] flex justify-center items-center w-full bg-[#f5f1ee]">
                        <textarea
                          className="w-full overflow-y-auto p-2.5 outline-none border-none shadow-none h-full text-[16px] max-h-[100px] rounded-[25px] scrollbar-thin scrollbar-thumb-gray-400 break-words"
                          placeholder={t("TYPE_MESSAGE")}
                          value={newMessage}
                          onChange={handleMessageChange}
                          onKeyDown={handleKeyDown}
                          style={{
                            whiteSpace: "pre-wrap",
                            wordBreak: "break-word",
                            minHeight: "50px",
                          }}
                        />

                        <div className="flex items-center space-x-2 relative">
                          <label className="cursor-pointer">
                            <icons.CgAttachment
                              size={28}
                              className="mx-[5px] text-lightGrayShade cursor-pointer"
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
                          className="bg-darkpink w-[40px] h-[40px] rounded-[50%] text-white p-[5px]"
                          onClick={handleSendMessage}
                        />
                      </div>
                    )}
                  </div>
                )}
            </div>
          ) : (
            <div className="flex flex-col justify-center items-center pt-[100px]">
              <Image src={images.NoChat} alt="No Chat Selected" />
              <h2 className="mt-8 text-[24px] font-medium text-[#c9c9c9]">
                {t("PLEASE_SELECT_CHAT_HISTORY")}
              </h2>
            </div>
          )}
        </div>
      </div>
      <BlockUnblockChatModal
        openModal={openModal}
        closeBlockModal={closeBlockModal}
        handleConfirm={handleConfirmAction}
      />
      <DeleteChatModal
        chatDeleteModalOpen={chatDeleteModalOpen}
        closeDeleteChatModal={closeDeleteChatModal}
        handleDeleteChat={handleDeleteChat}
      />
    </div>
  );
}
