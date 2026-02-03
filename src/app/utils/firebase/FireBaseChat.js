import {
  getDatabase,
  ref,
  onValue,
  push,
  set,
  get,
  update,
  remove,
  query,
  limitToLast,
  orderByChild,
  startAt,
  endAt,
  onChildAdded,
} from "firebase/database";
import { database } from "./firebase";

// function for sending messages
export const sendMessage = async (
  chatData,
  downloadURL = "",
  blockCurrentStatus
) => {
  if (blockCurrentStatus === 2) {
    console.error(
      "You have been blocked by this user. You can't send messages."
    );
    return;
  }
  if (blockCurrentStatus === 3) {
    console.error(
      "Both of you have blocked each other. You can't send messages."
    );
    return;
  }

  if (
    parseInt(chatData?.orderId) == 0 ||
    parseInt(chatData?.buyerId) == 0 ||
    parseInt(chatData?.orderId) == 0
  )
    return false;

  const chatNode = `${chatData.sellerId}-${chatData.buyerId}-${chatData.orderId}`;
  // const imageUrl = downloadURL ? downloadURL : "";
  // const image = downloadURL ? 1 : 0;
  // const message = downloadURL ? "" : chatData.message;

  const imageUrl = chatData.imageUrl || "";
  const image = chatData.image || 0;
  const message = imageUrl ? "" : chatData.message;
  const chatMessage = {
    buyer_id: chatData.buyerId,
    image: image,
    image_url: imageUrl,
    last_sender_id: chatData.loggedInUserId,
    message: message,
    msg_read_tick: 0,
    order_id: chatData.orderId,
    seller_id: chatData.sellerId,
    timestamp: Date.now(),
  };

  // Check if the order exists before sending the message
  const orderDeleteRef = ref(database, `order_delete/${chatData.orderId}`);
  get(orderDeleteRef).then(async (snapshot) => {
    if (!snapshot.exists()) {
      const chatRef = ref(database, `chat/order_chat/${chatNode}/messages`);
      push(chatRef, chatMessage)
        .then(async () => {
          // let chatNode = `${orderData.seller_id}-${orderData.buyer_id}-${orderData.history_id}`;

          let deleteChatData = {
            seller_id: chatData?.sellerId,
            buyer_id: chatData?.buyerId,
            history_id: chatData?.orderId,
          };
          if (parseInt(deleteChatData?.seller_id) > 0) {
            let deleteForeverOrderData = await getOrderTrashChatData(
              deleteChatData,
              "delete_forever"
            );

            if (!deleteForeverOrderData) {
              const deleteForeverRef = ref(
                database,
                `chat/order_chat/${chatNode}/delete_forever/${chatData?.sellerId}`
              );
              await set(deleteForeverRef, { timestamp: 0 });
              const deleteForeverRefBuyer = ref(
                database,
                `chat/order_chat/${chatNode}/delete_forever/${chatData?.buyerId}`
              );
              await set(deleteForeverRefBuyer, { timestamp: 0 });
            }
          }

          const recipientId =
            chatData?.loggedInUserId === chatData?.sellerId
              ? chatData?.buyerId
              : chatData?.sellerId;
          const senderId = chatData.loggedInUserId;
          const recipientChatHistoryRef = ref(
            database,
            `chat_history/${recipientId}/${chatNode}-O`
          );
          const senderChatHistoryRef = ref(
            database,
            `chat_history/${senderId}/${chatNode}-O`
          );
          // Fetch and update unread count for the recipient
          const snapshot = await get(recipientChatHistoryRef);
          let newUnreadCount = 1;
          if (snapshot.exists()) {
            const recipientChatData = snapshot.val();
            newUnreadCount = (recipientChatData.unread_count || 0) + 1;
          }
          // Update chat history with unread count for recipient only
          const chatHistoryDataReceiver = {
            buyer_id: chatData.buyerId,
            chat_type: "order",
            history_id: chatData.orderId,
            image: image,
            image_url: imageUrl,
            last_message: message,
            offer: 0,
            order_number: chatData.orderNumber,
            seller_id: chatData.sellerId,
            timestamp: Date.now(),
            typing: 0,
            unread_count: newUnreadCount,
            user_id: chatData.loggedInUserId,
          };

          //  Update receiver's chat history
          await set(recipientChatHistoryRef, chatHistoryDataReceiver);
          // Now update the sender's chat history
          const chatHistoryDataSender = {
            ...chatHistoryDataReceiver,
            unread_count: 0,
          };
          await set(senderChatHistoryRef, chatHistoryDataSender);
        })
        .catch((error) => console.error("Error sending message:", error));
    }
  });
};

// trash history
export const TrashChatHistory = (userData, setContactList, setReset) => {
  const messagesRef = ref(database, `chat_history/${userData?.userID}`);

  const unsubscribeMessages = onValue(messagesRef, async (snapshot) => {
    const data = snapshot.val();
    let resultArray = []; // Final array
    if (data) {
      const contactPromises = Object.keys(data)?.map(async (key) => {
        let oppositeUserId =
          userData?.userID == data[key]?.buyer_id
            ? data[key]?.seller_id
            : data[key]?.buyer_id;
        let oppsiteUserInfo = await getUserData(oppositeUserId);
        let deleteOrderData = await getOrderTrashChatData(data[key], "delete");
        let deleteForeverOrderData = await getOrderTrashChatData(
          data[key],
          "delete_forever"
        );

        if (deleteOrderData && Object.keys(deleteOrderData).length > 0) {
          const deleteOrderTimestamp =
            deleteOrderData[userData?.userID]?.timestamp;
          const deleteForeverTimestamp =
            deleteForeverOrderData?.[userData?.userID]?.timestamp;

          if (
            deleteOrderTimestamp !== undefined &&
            deleteForeverTimestamp !== undefined
          ) {
            if (deleteOrderTimestamp > deleteForeverTimestamp) {
              resultArray.push({
                chat_type: "order",
                last_message: data[key]?.last_message,
                user_id: userData?.userID,
                full_name: oppsiteUserInfo?.full_name,
                avatar: oppsiteUserInfo?.avatar,
                buyer_id: data[key]?.buyer_id,
                seller_id: data[key]?.seller_id,
                order_number: data[key]?.order_number,
                history_id: data[key]?.history_id,
                image: data[key]?.image,
                image_url: data[key]?.image_url,
                unread_count: data[key]?.unread_count,
                typing: data[key]?.typing,
                offer: data[key]?.offer,
                timestamp: data[key]?.timestamp,
                online: oppsiteUserInfo?.online,
                is_deleted: oppsiteUserInfo?.is_deleted,
              });
            }
          }
        }
      });

      const contactList = await Promise.all(contactPromises);
      setContactList(resultArray);
      setReset(false);
    } else {
      setContactList([]);
      setReset(false);
    }
  });

  return () => {
    unsubscribeMessages();
  };
};

// function for handling chat history
export const ChatHistory = (userData, setContactList) => {
  const messagesRef = ref(database, `chat_history/${userData?.userID}`);
  const unsubscribeMessages = onValue(messagesRef, async (snapshot) => {
    const data = snapshot.val();
    if (data) {
      const contactPromises = Object.keys(data)?.map(async (key) => {
        let oppositeUserId =
          userData?.userID == data[key]?.buyer_id
            ? data[key]?.seller_id
            : data[key]?.buyer_id;
        let oppsiteUserInfo = await getUserData(oppositeUserId);

        return {
          chat_type: "order",
          last_message: data[key].last_message,
          user_id: userData?.userID,
          full_name: oppsiteUserInfo?.full_name,
          avatar: oppsiteUserInfo?.avatar,
          buyer_id: data[key].buyer_id,
          seller_id: data[key].seller_id,
          order_number: data[key].order_number,
          history_id: data[key].history_id,
          image: data[key].image,
          image_url: data[key].image_url,
          unread_count: data[key].unread_count,
          typing: data[key].typing,
          offer: data[key].offer,
          timestamp: data[key].timestamp,
          online: oppsiteUserInfo?.online,
          is_deleted: oppsiteUserInfo?.is_deleted,
        };
      });
      const contactList = await Promise.all(contactPromises);
      setContactList(contactList);
    } else {
      setContactList([]);
    }
  });

  return () => {
    unsubscribeMessages();
  };
};

// function for handling orderchatlist
export const getOrderChatList = async (
  chatData,
  lastTimestamp,
  onNewMessage,
  onInitialMessages
) => {
  if (!chatData?.seller_id || !chatData?.buyer_id || !chatData?.history_id) {
    return () => {};
  }

  const chatNode = `${chatData.seller_id}-${chatData.buyer_id}-${chatData.history_id}`;
  const messagesRef = ref(database, `chat/order_chat/${chatNode}/messages`);

  // Check if chat was deleted
  const orderDeleteRef = ref(database, `order_delete/${chatData.history_id}`);
  const orderDeleteSnapshot = await get(orderDeleteRef);
  if (orderDeleteSnapshot.exists()) {
    onInitialMessages([]);
    return () => {};
  }

  // Check user's delete timestamp
  const userOrderDeleteRef = ref(
    database,
    `chat/order_chat/${chatNode}/delete/${chatData.user_id}`
  );
  const userOrderDeleteSnapshot = await get(userOrderDeleteRef);
  const userTimeStamp = userOrderDeleteSnapshot.exists()
    ? userOrderDeleteSnapshot.val()?.timestamp
    : null;

  // Reset unread count
  const myChatHistoryRef = ref(
    database,
    `chat_history/${chatData.user_id}/${chatNode}-O`
  );
  const myHistoryChatSnapshot = await get(myChatHistoryRef);
  if (myHistoryChatSnapshot.exists()) {
    await update(myChatHistoryRef, { unread_count: 0 });
  }

  // Create query
  const messagesQuery = userTimeStamp
    ? query(messagesRef, orderByChild("timestamp"), startAt(userTimeStamp))
    : messagesRef;

  // Load initial messages
  if (!userTimeStamp) {
    const initialSnapshot = await get(messagesQuery);
    const messages = [];
    if (initialSnapshot.exists()) {
      initialSnapshot.forEach((childSnapshot) => {
        messages.push({ ...childSnapshot.val(), messageId: childSnapshot.key });
      });
    }
    onInitialMessages(messages);
  }

  // Set up listener for new messages
  const handleNewMessage = (snapshot) => {
    if (snapshot.exists()) {
      onNewMessage({ ...snapshot.val(), messageId: snapshot.key });
    }
  };

  const unsubscribe = onChildAdded(messagesQuery, handleNewMessage, (error) => {
    console.error("Error fetching messages:", error);
  });

  return unsubscribe;
};

// function for handling orderchatlist
export const getDeleteOrderChatList = async (
  chatData,
  lastTimestamp = null,
  setMessageList
) => {
  if (!chatData?.seller_id || !chatData?.buyer_id || !chatData?.history_id) {
    return;
  }

  const chatNode = `${chatData.seller_id}-${chatData.buyer_id}-${chatData.history_id}`;
  const messagesRef = ref(database, `chat/order_chat/${chatNode}/messages`);
  let userDeleteTimeStamp = "";
  let userDeleteForeverTimeStamp = "";
  const userOrderDeleteRef = ref(
    database,
    `chat/order_chat/${chatNode}/delete/${chatData.user_id}`
  );

  const userOrderForeverDeleteRef = ref(
    database,
    `chat/order_chat/${chatNode}/delete_forever/${chatData.user_id}`
  );

  const userOrderDeleteSnapshot = await get(userOrderDeleteRef);
  // get user deleted timestamp
  if (userOrderDeleteSnapshot.exists()) {
    const data = userOrderDeleteSnapshot.val();
    userDeleteTimeStamp = data?.timestamp;
  }

  const userOrderForeverDeleteSnapshot = await get(userOrderForeverDeleteRef);
  // get user deleted timestamp
  if (userOrderForeverDeleteSnapshot.exists()) {
    const data = userOrderForeverDeleteSnapshot.val();
    userDeleteForeverTimeStamp = data?.timestamp;
  }

  let messagesQuery = messagesRef;
  if (userDeleteTimeStamp) {
    // if userTimeStamp exist then get above message from user delete timestamp
    messagesQuery = query(
      messagesRef,
      orderByChild("timestamp"),
      startAt(userDeleteForeverTimeStamp),
      endAt(userDeleteTimeStamp)
    );
  }

  //==== new function with onvalue=====
  const unsubscribeMesageList = onValue(
    messagesQuery,
    (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        const messageList = Object.keys(data)?.map((key) => ({
          ...data[key],
          messageId: key,
        }));

        setMessageList(messageList);
      } else {
        setMessageList([]);
      }
    },
    (error) => {
      console.error("Error fetching messages:", error);
    }
  );
  return unsubscribeMesageList;
};

// function for handling restore
export const updateRestoreAndDeleteForever = async (
  chatData,
  is_restore,
  setReset,
  setActiveHistoryChat
) => {
  if (!chatData?.seller_id || !chatData?.buyer_id || !chatData?.history_id) {
    return;
  }

  const chatNode = `${chatData.seller_id}-${chatData.buyer_id}-${chatData.history_id}`;
  let userDeleteTimeStamp = "";
  let userDeleteForeverTimeStamp = "";
  const userOrderDeleteRef = ref(
    database,
    `chat/order_chat/${chatNode}/delete/${chatData.user_id}`
  );

  const userOrderForeverDeleteRef = ref(
    database,
    `chat/order_chat/${chatNode}/delete_forever/${chatData.user_id}`
  );

  const userOrderDeleteSnapshot = await get(userOrderDeleteRef);
  // get user deleted timestamp
  if (userOrderDeleteSnapshot.exists()) {
    const data = userOrderDeleteSnapshot.val();
    userDeleteTimeStamp = data?.timestamp;
  }

  const userOrderForeverDeleteSnapshot = await get(userOrderForeverDeleteRef);
  // get user deleted timestamp
  if (userOrderForeverDeleteSnapshot.exists()) {
    const data = userOrderForeverDeleteSnapshot.val();
    userDeleteForeverTimeStamp = data?.timestamp;
  }

  if (is_restore == "restore") {
    if (userDeleteForeverTimeStamp == 0) {
      // Delete the node
      remove(userOrderDeleteRef)
        .then(() => {
          // console.log("Node deleted successfully");
        })
        .catch((error) => {
          console.error("Error deleting node:", error);
        });
    } else {
      await update(userOrderDeleteRef, {
        timestamp: userDeleteForeverTimeStamp,
      });
    }
  } else {
    await update(userOrderForeverDeleteRef, { timestamp: userDeleteTimeStamp });
  }
  setReset(true);
  setActiveHistoryChat({});
};

// function for update read tick when chat is active
export const updateMessage = (messagesRef, messageId, updatedField) => {
  const messageRef = ref(database, messagesRef);
  update(messageRef, updatedField)
    .then(() => {
      // console.log("Message updated successfully!");
    })
    .catch((error) => {
      console.error("Error updating message:", error);
    });
};

// function for update chathistory
export const updateChatHistory = async (chatData) => {
  const chatNode = `${chatData.seller_id}-${chatData.buyer_id}-${chatData.history_id}`;
  const myChatHistoryRef = ref(
    database,
    `chat_history/${chatData.user_id}/${chatNode}-O`
  );

  const myHistoryChatSnapshot = await get(myChatHistoryRef);
  if (myHistoryChatSnapshot.exists()) {
    const chatHistoryData = {
      unread_count: 0,
    };
    await update(myChatHistoryRef, chatHistoryData);
  }
};

// function for handling orderchatlist
export const getOrderChatMessage = async (
  chatData,
  messageList = [],
  setMessageList
) => {
  if (!chatData?.seller_id || !chatData?.buyer_id || !chatData?.history_id) {
    return;
  }
  const chatNode = `${chatData.seller_id}-${chatData.buyer_id}-${chatData.history_id}`;
  const messagesRef = ref(database, `chat/order_chat/${chatNode}/messages`);
  let userTimeStamp = "";
  const userOrderDeleteRef = ref(
    database,
    `chat/order_chat/${chatNode}/delete/${chatData.user_id}`
  );
  const userOrderDeleteSnapshot = await get(userOrderDeleteRef);

  if (userOrderDeleteSnapshot.exists()) {
    const data = userOrderDeleteSnapshot.val();
    userTimeStamp = data?.timestamp;
  }

  let messagesQuery = query(messagesRef, limitToLast(1));

  if (userTimeStamp) {
    messagesQuery = query(
      messagesRef,
      orderByChild("timestamp"),
      startAt(userTimeStamp + 1),
      limitToLast(1)
    );
  }

  const unsubscribe = onValue(messagesQuery, async (snapshot) => {
    const data = snapshot.val();
    if (data) {
      const newValue = Object.keys(data)?.map((key) => ({
        ...data[key],
        messageId: key,
      }));

      setMessageList((prev) => {
        const messages = [...prev];
        const index = messages.findIndex(
          (msg) => msg.messageId == newValue[0]?.messageId
        );
        if (index !== -1) {
          // Update existing message
          messages[index] = { ...messages[index], ...newValue[0] };
        } else {
          // Add new message if not found
          messages.push(newValue[0]);
        }

        return [...messages];
      });
    } else {
      setMessageList([]);
    }
  });
  return unsubscribe;
};

// function for set message read
export const markMessagesAsRead = async (chatData) => {
  if (!chatData) return;
  const chatNode = `${chatData.sellerId}-${chatData.buyerId}-${chatData.orderId}`;
  const chatRef = ref(database, `chat/order_chat/${chatNode}/messages`);

  try {
    const snapshot = await get(chatRef);
    if (snapshot.exists()) {
      const messages = snapshot.val();
      const updates = {};

      Object.keys(messages).forEach((messageId) => {
        if (
          messages[messageId].last_sender_id !== chatData.loggedInUserId &&
          messages[messageId].msg_read_tick === 0
        ) {
          updates[
            `/chat/order_chat/${chatNode}/messages/${messageId}/msg_read_tick`
          ] = 1;
        }
      });

      if (Object.keys(updates).length > 0) {
        await update(ref(database), updates);
      }
    }
  } catch (error) {
    console.error("Error updating msg_read_tick:", error);
  }
};

// function for handling unread count
export const resetOnlyUnreadCount = async (userData, chatId) => {
  try {
    if (!userData?.userID || !chatId) return;
    const chatRef = ref(database, `chat_history/${userData?.userID}/${chatId}`);
    const snapshot = await get(chatRef);
    if (snapshot.exists()) {
      const chat = snapshot.val();

      if (chat.unread_count > 0) {
        await update(chatRef, { unread_count: 0 });
      } else {
        // console.log(`No unread count update needed for chat ID: ${chatId}`);
      }
    }
  } catch (error) {
    console.error("Error resetting unread count: ", error);
  }
};

export const getUserData = async (userId) => {
  try {
    const userRef = ref(database, `users/${userId}`);
    const snapshot = await get(userRef);
    if (snapshot.exists()) {
      return snapshot.val();
    } else {
      return null;
    }
  } catch (error) {
    console.error("Error fetching user data:", error);
    return null;
  }
};

export const getOrderTrashChatData = async (orderData, isDelete = "delete") => {
  try {
    let chatNode = `${orderData.seller_id}-${orderData.buyer_id}-${orderData.history_id}`;
    const userRef = ref(database, `chat/order_chat/${chatNode}/${isDelete}`);
    const snapshot = await get(userRef);
    if (snapshot.exists()) {
      return snapshot.val();
    } else {
      return null;
    }
  } catch (error) {
    console.error("Error fetching order node data:", error);
    return null;
  }
};

// Function to block a user
export const blockUser = async (chatData) => {
  const blockUserNode =
    Number(chatData.sellerId) > Number(chatData.buyerId)
      ? `${chatData.buyerId}-${chatData.sellerId}`
      : `${chatData.sellerId}-${chatData.buyerId}`;

  try {
    const blockUsersRef = ref(database, `block_users/${blockUserNode}`);

    const snapshot = await get(blockUsersRef);

    if (snapshot.exists()) {
      const currentBlockStatus = snapshot.val().blocked_by;

      if (currentBlockStatus === "Both") return; // Already mutually blocked

      if (
        parseInt(currentBlockStatus) > 0 &&
        parseInt(currentBlockStatus) != parseInt(chatData.userId)
      ) {
        await set(blockUsersRef, { blocked_by: "Both" });
      } else {
        await set(blockUsersRef, { blocked_by: chatData.blockedBy });
      }
    } else {
      await set(blockUsersRef, { blocked_by: chatData.blockedBy });
    }
  } catch (error) {
    console.error("Error blocking user:", error);
  }
};

// Function to unblock a user
export const unblockUser = async (chatData) => {
  const blockUserNode =
    Number(chatData.sellerId) > Number(chatData.buyerId)
      ? `${chatData.buyerId}-${chatData.sellerId}`
      : `${chatData.sellerId}-${chatData.buyerId}`;

  try {
    const blockUsersRef = ref(database, `block_users/${blockUserNode}`);
    const snapshot = await get(blockUsersRef);

    if (snapshot.exists()) {
      const blockedBy = snapshot.val().blocked_by;
      const oppositeUserId =
        chatData?.sellerId == chatData?.userId
          ? chatData?.buyerId
          : chatData?.sellerId;

      if (blockedBy === "Both") {
        const newBlockedBy = oppositeUserId;
        await set(blockUsersRef, { blocked_by: newBlockedBy });
      } else {
        await remove(blockUsersRef);
      }
    }
  } catch (error) {
    console.error("Error unblocking user:", error);
  }
};

// Function to get block status in real-time
export const getBlockStatus = (chatData, setBlockCurrentStatus) => {
  const blockUserNode =
    Number(chatData.sellerId) > Number(chatData.buyerId)
      ? `${chatData.buyerId}-${chatData.sellerId}`
      : `${chatData.sellerId}-${chatData.buyerId}`;

  const blockUsersRef = ref(database, `block_users/${blockUserNode}`);
  const unsubscribe = onValue(blockUsersRef, (snapshot) => {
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
  });

  return () => unsubscribe();
};

// function for delete ordr chat
export const deleteChat = async (
  chatData,
  setMessageList,
  setChatDeleteModalOpen,
  userType
) => {
  const db = getDatabase();
  const chatNode = `${chatData.sellerId}-${chatData.buyerId}-${chatData.orderId}`;

  const userId = chatData.loggedInUserId;
  const userChatHistoryRef = ref(db, `chat_history/${userId}/${chatNode}-O`);
  const messagesRef = ref(db, `chat/order_chat/${chatNode}/message`);
  const orderDeleteRef = ref(
    db,
    `chat/order_chat/${chatNode}/delete/${userId}`
  );

  try {
    const messagesSnapshot = await get(messagesRef);
    if (messagesSnapshot.exists()) {
      const messages = messagesSnapshot.val();
    }

    await update(userChatHistoryRef, { last_message: "" });

    await set(orderDeleteRef, { timestamp: Date.now() });

    // await set(orderDeleteGlobalRef, { order_id: chatData.orderId });

    setMessageList([]);
    setChatDeleteModalOpen(false);
  } catch (error) {
    console.error(`Error deleting ${userType} chat:`, error);
  }
};
