import { useCallback } from "react";
import { toast } from "react-toastify";
import {
  deleteEvent,
  deleteEventFromUsers,
  deleteEventMessage,
  deleteFile,
  getNewMessageKey,
  joinEvent,
  joinLeaveEventMessage,
  updateEvent,
} from "../utilities/firebase";
import { calculateDateObjects } from "../utilities/dateTime";
import { DEFAULT_COVER } from "../constants";

export const useEventActions = ({ user, allUsers, eventData }) => {
  const checkConflict = useCallback(
    (data) => {
      let isConflict = false;
      const [targetEventStartDate, targetEventEndDate] = calculateDateObjects(data);
      let conflictingEventName;

      if (allUsers?.[user.uid]?.events) {
        for (const eventId of allUsers[user.uid].events) {
          if (eventId === data.id) continue;
          const currEventObject = eventData?.[eventId];
          if (!currEventObject) continue;

          const [currEventStartDate, currEventEndDate] = calculateDateObjects(currEventObject);

          if (
            targetEventStartDate <= currEventEndDate &&
            targetEventEndDate >= currEventStartDate
          ) {
            isConflict = true;
            conflictingEventName = currEventObject.name;
            break;
          }
        }
      }
      return [isConflict, conflictingEventName];
    },
    [user, allUsers, eventData],
  );

  const handleJoinEvent = useCallback(
    async (data, confirmationModal) => {
      if (data.participants.length >= data.maxCap) {
        toast.error("Sorry the event is full!", { position: toast.POSITION.TOP_RIGHT });
        return;
      }

      let shouldJoin = true;
      const [isConflict, conflictingEventName] = checkConflict(data);

      if (isConflict) {
        shouldJoin = await confirmationModal({
          isShow: true,
          conflictingEventName,
          actionItem: "join",
        });
      }

      if (!shouldJoin) return;

      const ueid = data.id;
      const updatedParticipants = { participants: [...data.participants, user.uid] };
      const updatedUserEvents = {
        events: allUsers[user.uid].events ? [...allUsers[user.uid].events, ueid] : [ueid],
      };

      const newMessageKey = getNewMessageKey();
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

      const joinResult = await joinEvent(updatedParticipants, updatedUserEvents, ueid, user.uid);

      joinLeaveEventMessage(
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
    [user, allUsers, checkConflict],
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

      const leaveResult = await joinEvent(updatedParticipants, updatedUserEvents, ueid, user.uid);

      const newMessageKey = getNewMessageKey();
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

      joinLeaveEventMessage(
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

      await deleteEventFromUsers(eventToDelete.participants, newParticipantsEvent);
      const deleteResult = await deleteEvent(eventToDelete.id);

      if (eventToDelete.imgSrc && eventToDelete.imgSrc !== DEFAULT_COVER) {
        await deleteFile(eventToDelete.imgSrc);
      }

      const newMessageKey = getNewMessageKey();
      const newMessage = {
        content: `We're sorry to inform you the event '${eventToDelete.name}' that you're a part of has been cancelled. Please keep an eye out for new available events, or you can create one yourself!`,
        title: `Event "${eventToDelete.name}" Cancelled`,
        id: newMessageKey,
        timeStamp: new Date().toUTCString(),
      };

      const updatedParticipantsMessages = eventToDelete.participants.map((participant) => ({
        unreadMessages: [...allUsers[participant].unreadMessages, newMessageKey],
      }));

      deleteEventMessage(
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
    checkConflict,
    handleJoinEvent,
    handleLeaveEvent,
    handleDeleteEvent,
    handleEditEvent,
  };
};
