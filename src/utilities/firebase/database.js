import { child, onValue, push, ref, remove, set, update } from "firebase/database";
import { useEffect, useState } from "react";
import { database } from "./config";

// Realtime listener hook
export const useDbData = (path) => {
  const [data, setData] = useState();
  const [error, setError] = useState(null);

  useEffect(
    () =>
      onValue(
        ref(database, path),
        (snapshot) => setData(snapshot.val()),
        (error) => setError(error),
      ),
    [path],
  );

  return [data, error];
};

// Users
export const addNewUser = (newUser, uid) => {
  set(ref(database, "users/" + uid), newUser);
};

export const deleteEventFromUsers = async (listOfUserIds, listOfNewEvents) => {
  let isDeleteSuccessful = true;

  for (const uid of listOfUserIds) {
    const i = listOfUserIds.indexOf(uid);
    const userEventsRef = child(ref(database), `users/${uid}`);

    try {
      await update(userEventsRef, listOfNewEvents[i]);
    } catch (error) {
      isDeleteSuccessful = false;
    }
  }

  return isDeleteSuccessful;
};

// Events
export const getNewEventKey = () => {
  return push(child(ref(database), "events")).key;
};

export const addNewEvent = (newEvent, eid, updatedUserEvents, uid) => {
  set(ref(database, "events/" + eid), newEvent);
  const userEventsRef = child(ref(database), `users/${uid}`);
  update(userEventsRef, updatedUserEvents);
};

export const deleteEvent = async (eid) => {
  let isSuccessful = false;
  try {
    await remove(ref(database, "events/" + eid));
    isSuccessful = true;
  } catch (_error) {
    // deletion failed
  }
  return isSuccessful;
};

export const joinEvent = async (updatedParticipants, updatedUserEvents, ueid, uid) => {
  const participantsRef = child(ref(database), `events/${ueid}`);
  const userEventsRef = child(ref(database), `users/${uid}`);

  let isJoinSuccessful = false;
  try {
    await update(participantsRef, updatedParticipants);
    await update(userEventsRef, updatedUserEvents);
    isJoinSuccessful = true;
  } catch (_error) {
    // join failed
  }
  return isJoinSuccessful;
};

export const updateEvent = async (newEvent, eid) => {
  const eventRef = child(ref(database), `events/${eid}`);
  let isUpdateSuccessful = false;

  try {
    await update(eventRef, newEvent);
    isUpdateSuccessful = true;
  } catch (_error) {
    // update failed
  }
  return isUpdateSuccessful;
};

// Messages
export const getNewMessageKey = () => {
  return push(child(ref(database), "messages")).key;
};

export const createEventMessage = (newUserMessage, newMessage, mid, uid) => {
  set(ref(database, "messages/" + mid), newMessage);
  const userUnreadMessagesRef = child(ref(database), `users/${uid}`);
  update(userUnreadMessagesRef, newUserMessage);
};

export const deleteEventMessage = (newMessage, updatedParticipantsMessages, participants, mid) => {
  set(ref(database, "messages/" + mid), newMessage);

  for (let participant of participants) {
    let i = participants.indexOf(participant);
    const userUnreadMessagesRef = child(ref(database), `users/${participant}`);
    update(userUnreadMessagesRef, updatedParticipantsMessages[i]);
  }
};

export const joinLeaveEventMessage = (
  newMessage,
  ownerUnreadMessages,
  userUnreadMessages,
  mid,
  oid,
  uid,
) => {
  try {
    set(ref(database, "messages/" + mid), newMessage);
    const ownerUnreadMessagesRef = child(ref(database), `users/${oid}`);
    update(ownerUnreadMessagesRef, ownerUnreadMessages);
    const userUnreadMessagesRef = child(ref(database), `users/${uid}`);
    update(userUnreadMessagesRef, userUnreadMessages);
  } catch (_error) {
    // message creation failed
  }
};

export const updateReadAndUnreadMessages = (newMessageData, uid) => {
  const userRef = child(ref(database), `users/${uid}`);
  update(userRef, newMessageData);
};
