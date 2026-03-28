import { dbSet, dbUpdate, dbPush } from "../utils/firebase";

/** Generates a unique Firebase key for a new message. */
export const generateMessageKey = () => dbPush("messages");

/** Creates a new message and adds it to the creator's unread list. */
export const createEventMessage = (updatedUserUnread, newMessage, mid, uid) => {
  dbSet("messages/" + mid, newMessage);
  dbUpdate(`users/${uid}`, updatedUserUnread);
};

/** Sends a cancellation notification to all participants of a deleted event. */
export const notifyEventDeletion = (newMessage, updatedParticipantsMessages, participants, mid) => {
  dbSet("messages/" + mid, newMessage);

  participants.forEach((participant, i) => {
    dbUpdate(`users/${participant}`, updatedParticipantsMessages[i]);
  });
};

/** Sends a notification to the event owner and participant when someone joins or leaves. */
export const sendJoinLeaveNotification = (
  newMessage,
  ownerUnreadMessages,
  userUnreadMessages,
  mid,
  oid,
  uid,
) => {
  try {
    dbSet("messages/" + mid, newMessage);
    dbUpdate(`users/${oid}`, ownerUnreadMessages);
    dbUpdate(`users/${uid}`, userUnreadMessages);
  } catch (_error) {
    // message creation failed
  }
};

/** Updates a user's read and unread message lists. */
export const updateMessageReadStatus = (newMessageData, uid) => {
  dbUpdate(`users/${uid}`, newMessageData);
};
