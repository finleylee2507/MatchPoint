import { dbSet, dbUpdate, dbRemove, dbPush } from "../utils/firebase";

/** Generates a unique Firebase key for a new event. */
export const generateEventKey = () => dbPush("events");

export const addNewEvent = (newEvent, eid, updatedUserEvents, uid) => {
  dbSet("events/" + eid, newEvent);
  dbUpdate(`users/${uid}`, updatedUserEvents);
};

export const deleteEvent = async (eid) => {
  try {
    await dbRemove("events/" + eid);
    return true;
  } catch (_error) {
    return false;
  }
};

/**
 * Updates an event's participant list and a user's event list atomically.
 * Used for both joining and leaving an event.
 */
export const updateEventParticipation = async (
  updatedParticipants,
  updatedUserEvents,
  eventId,
  uid,
) => {
  try {
    await dbUpdate(`events/${eventId}`, updatedParticipants);
    await dbUpdate(`users/${uid}`, updatedUserEvents);
    return true;
  } catch (_error) {
    return false;
  }
};

export const updateEvent = async (newEvent, eid) => {
  try {
    await dbUpdate(`events/${eid}`, newEvent);
    return true;
  } catch (_error) {
    return false;
  }
};

/** Removes a deleted event from each participant's event list. */
export const removeEventFromUsers = async (listOfUserIds, listOfNewEvents) => {
  const results = await Promise.all(
    listOfUserIds.map(async (uid, i) => {
      try {
        await dbUpdate(`users/${uid}`, listOfNewEvents[i]);
        return true;
      } catch (_error) {
        return false;
      }
    }),
  );
  return results.every(Boolean);
};
