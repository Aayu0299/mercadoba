import { database, ref, set, update, push, onValue } from "./firebase";

// Function to add user data after signup
export const userAdd = async (userId, userData) => {
  await set(ref(database, `users/${userId}`), userData);
};

// Function to update user data
export const userUpdate = async (userId, userData) => {
  await update(ref(database, `users/${userId}`), userData);
};

// Function to dispute create by seller
export const disputeCreateBySeller = async (buyerId, chatData) => {
  let chat_node = `${chatData?.dispute_order_id}-${chatData?.dispute_by}-${buyerId}`;
  await set(ref(database, `chat/dispute_chat/${chat_node}/detail`), chatData);
};

// Function to dispute create by seller
export const disputeCreateByBuyer = async (senderId, chatData) => {
  let chat_node = `${chatData?.dispute_order_id}-${senderId}-${chatData?.dispute_by}`;
  await set(ref(database, `chat/dispute_chat/${chat_node}/detail`), chatData);
};

// Function to dispute chat
export const disputChat = async (chat_node, chatMessage) => {
  try {
    const messageRef = ref(database, `chat/dispute_chat/${chat_node}/messages`);

    await push(messageRef, chatMessage);
  } catch (error) {
    console.error("Error adding dispute message:", error);
  }
};

export const getDisputeChatHistory = (chatNode, callback) => {
  const chatRef = ref(database, `chat/dispute_chat/${chatNode}/messages`);
  onValue(chatRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = Object.values(snapshot.val());
      callback(data);
    } else {
      callback([]);
    }
  });
};

export const disputeUpdate = async (nodeData, chatData) => {
  const chatNode = `${nodeData?.orderID}-${nodeData?.seller_id}-${nodeData.ordered_by_user_id}`;
  const chatDetailRef = ref(database, `chat/dispute_chat/${chatNode}/detail`);

  await update(chatDetailRef, {
    closed: 1,
    closed_timestamp: Date.now(),
    favour_of: chatData?.favour_of,
    favour_of_user_type: chatData?.favour_of_user_type,
    resolved_by: chatData?.resloved_by,
    resolved_of_user_type: chatData?.resloved_of_user_type,
  });
};
