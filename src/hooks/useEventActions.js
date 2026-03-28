import { useCallback } from "react";
import { toast } from "react-toastify";
import { deleteFile } from "../utils/firebase";
import {
  deleteEvent,
  removeEventFromUsers,
  updateEventParticipation,
  updateEvent,
} from "../services/eventService";
import {
  notifyEventDeletion,
  generateMessageKey,
  sendJoinLeaveNotification,
} from "../services/messageService";
import { getEventDateRange } from "../utils/dateTime";
import { DEFAULT_COVER } from "../constants";

export const useEventActions = ({ user, allUsers, eventData }) => {
  /** Checks if an event's time range overlaps with any of the user's existing events. */
  const findScheduleConflict = useCallback(
    (data) => {
      const [targetEventStartDate, targetEventEndDate] = getEventDateRange(data);

      const conflict = (allUsers?.[user.uid]?.events ?? [])
        .filter((eventId) => eventId !== data.id)
        .map((eventId) => eventData?.[eventId])
        .filter(Boolean)
        .find((event) => {
          const [start, end] = getEventDateRange(event);
          return targetEventStartDate <= end && targetEventEndDate >= start;
        });

      return [!!conflict, conflict?.name];
    },
    [user, allUsers, eventData],
  );

  const handleJoinEvent = useCallback(
    async (data, confirmationModal) => {
      if (data.participants.length >= data.maxCap) {
        toast.error("Sorry the event is full!", { position: toast.POSITION.TOP_RIGHT });
        return;
      }

      const [isConflict, conflictingEventName] = findScheduleConflict(data);

      if (isConflict) {
        const shouldJoin = await confirmationModal({
          isShow: true,
          conflictingEventName,
          actionItem: "join",
        });
        if (!shouldJoin) return;
      }

      const ueid = data.id;
      const updatedParticipants = { participants: [...data.participants, user.uid] };
      const updatedUserEvents = {
        events: allUsers[user.uid].events ? [...allUsers[user.uid].events, ueid] : [ueid],
      };

      const newMessageKey = generateMessageKey();
      const newJoinMessage = {
        title: `New Event Participant for "${data.name}"`,
        id: newMessageKey,
        content: `Hurrah! We got a new participant! ${allUsers[user.uid].displayName} just joined the event "${data.name}". Welcome to the event ${allUsers[user.uid].displayName}!`,
        timeStamp: new Date().toUTCString(),
      };

      const userUpdatedUnreadMessages = {
        unreadMessages: [...allUsers[user.uid].unreadMessages, newMessageKey],
      };
      const ownerUpdatedUnreadMessages = {
        unreadMessages: [...allUsers[data.owner].unreadMessages, newMessageKey],
      };

      const joinResult = await updateEventParticipation(
        updatedParticipants,
        updatedUserEvents,
        ueid,
        user.uid,
      );

      sendJoinLeaveNotification(
        newJoinMessage,
        ownerUpdatedUnreadMessages,
        userUpdatedUnreadMessages,
        newMessageKey,
        data.owner,
        user.uid,
      );

      if (!joinResult) {
        toast.error("Hmm...Something went wrong. Please try again or contact the dev team.", {
          position: toast.POSITION.TOP_RIGHT,
        });
        return;
      }

      toast.success("Successfully joined event!", { position: toast.POSITION.TOP_RIGHT });
    },
    [user, allUsers, findScheduleConflict],
  );

  const handleLeaveEvent = useCallback(
    async (data) => {
      const currParticipants = data.participants;
      const currUserEvents = allUsers[user.uid].events;
      const ueid = data.id;

      const updatedParticipants = {
        participants: currParticipants.filter((p) => p !== user.uid),
      };
      const updatedUserEvents = {
        events: currUserEvents.filter((id) => id !== ueid),
      };

      const leaveResult = await updateEventParticipation(
        updatedParticipants,
        updatedUserEvents,
        ueid,
        user.uid,
      );

      const newMessageKey = generateMessageKey();
      const newLeaveMessage = {
        title: `A Participant Left the Event "${data.name}"`,
        id: newMessageKey,
        content: `Oh no! ${allUsers[user.uid].displayName} just left the event "${data.name}". Goodbyes are always hard and we're so sad to see you go ${allUsers[user.uid].displayName} :(.`,
        timeStamp: new Date().toUTCString(),
      };

      const userUpdatedUnreadMessages = {
        unreadMessages: [...allUsers[user.uid].unreadMessages, newMessageKey],
      };
      const ownerUpdatedUnreadMessages = {
        unreadMessages: [...allUsers[data.owner].unreadMessages, newMessageKey],
      };

      sendJoinLeaveNotification(
        newLeaveMessage,
        ownerUpdatedUnreadMessages,
        userUpdatedUnreadMessages,
        newMessageKey,
        data.owner,
        user.uid,
      );

      if (leaveResult) {
        toast.success("Successfully left event!", { position: toast.POSITION.TOP_RIGHT });
      } else {
        toast.error("Hmm...Something went wrong. Please try again or contact the dev team.", {
          position: toast.POSITION.TOP_RIGHT,
        });
      }
    },
    [user, allUsers],
  );

  const handleDeleteEvent = useCallback(
    async (eventToDelete) => {
      const newParticipantsEvent = eventToDelete.participants.map((participantId) => {
        const userCurrentEvents = allUsers[participantId].events;
        const userNewEvents = userCurrentEvents.filter((id) => id !== eventToDelete.id);
        return { events: userNewEvents };
      });

      await removeEventFromUsers(eventToDelete.participants, newParticipantsEvent);
      const deleteResult = await deleteEvent(eventToDelete.id);

      if (eventToDelete.imgSrc && eventToDelete.imgSrc !== DEFAULT_COVER) {
        await deleteFile(eventToDelete.imgSrc);
      }

      const newMessageKey = generateMessageKey();
      const newMessage = {
        content: `We're sorry to inform you the event '${eventToDelete.name}' that you're a part of has been cancelled. Please keep an eye out for new available events, or you can create one yourself!`,
        title: `Event "${eventToDelete.name}" Cancelled`,
        id: newMessageKey,
        timeStamp: new Date().toUTCString(),
      };

      const updatedParticipantsMessages = eventToDelete.participants.map((participant) => ({
        unreadMessages: [...allUsers[participant].unreadMessages, newMessageKey],
      }));

      notifyEventDeletion(
        newMessage,
        updatedParticipantsMessages,
        eventToDelete.participants,
        newMessageKey,
      );

      if (deleteResult) {
        toast.success("Successfully deleted event!", { position: toast.POSITION.TOP_RIGHT });
      } else {
        toast.error("Hmm...Something went wrong. Please try again or contact the dev team.", {
          position: toast.POSITION.TOP_RIGHT,
        });
      }

      return deleteResult;
    },
    [allUsers],
  );

  const handleEditEvent = useCallback(async (newEventData) => {
    const editResult = await updateEvent(newEventData, newEventData.id);
    if (editResult) {
      toast.success("Successfully edited event!", { position: toast.POSITION.TOP_RIGHT });
    } else {
      toast.error("Hmm...Something went wrong. Please try again or contact the dev team.", {
        position: toast.POSITION.TOP_RIGHT,
      });
    }
    return editResult;
  }, []);

  return {
    findScheduleConflict,
    handleJoinEvent,
    handleLeaveEvent,
    handleDeleteEvent,
    handleEditEvent,
  };
};
