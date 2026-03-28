import React, { useMemo } from "react";
import "./Message.css";
import { updateMessageReadStatus } from "../../services/messageService";
import { faTrashCan } from "@fortawesome/free-regular-svg-icons";
import { faCircle } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { parseDateTimeString } from "../../utils/dateTime";

const Message = ({
  message,
  allUsers,
  user,
  showModal,
  setCurrentMessageToDisplay,
  isRead,
  displayDeletedMesasge,
}) => {
  const dateTimeObject = useMemo(() => {
    if (!message || message.timeStamp === "undated") return null;
    return parseDateTimeString(message.timeStamp);
  }, [message]);

  if (!message || !allUsers || !user) {
    return null;
  }
  const handleMessageClick = () => {
    markAsRead();
    setCurrentMessageToDisplay(message);
    showModal();
  };
  const markAsRead = () => {
    if (message.id === "welcome") {
      return;
    }

    const hasNoReadMessages = !allUsers[user.uid].readMessages;

    if (hasNoReadMessages) {
      const updatedMessageData = {
        unreadMessages: allUsers[user.uid].unreadMessages.filter((id) => id !== message.id),
        readMessages: [message.id],
      };
      updateMessageReadStatus(updatedMessageData, user.uid);
    } else if (!allUsers[user.uid].readMessages.includes(message.id)) {
      const updatedMessageData = {
        unreadMessages: allUsers[user.uid].unreadMessages.filter((id) => id !== message.id),
        readMessages: [...allUsers[user.uid].readMessages, message.id],
      };
      updateMessageReadStatus(updatedMessageData, user.uid);
    }
  };

  const deleteMessage = (e) => {
    e.stopPropagation();

    const hasNoReadMessages = !allUsers[user.uid].readMessages;

    if (hasNoReadMessages) {
      const updatedMessageData = {
        unreadMessages: allUsers[user.uid].unreadMessages.filter((id) => id !== message.id),
        readMessages: [],
      };
      updateMessageReadStatus(updatedMessageData, user.uid);
      displayDeletedMesasge();
    } else {
      const updatedMessageData = {
        unreadMessages: allUsers[user.uid].unreadMessages.filter((id) => id !== message.id),
        readMessages: allUsers[user.uid].readMessages.filter((id) => id !== message.id),
      };
      updateMessageReadStatus(updatedMessageData, user.uid);
      displayDeletedMesasge();
    }
  };

  return (
    <div
      className={
        "message" + (isRead ? " read" : "") + (message.id === "welcome" ? " default" : " custom")
      }
      onClick={handleMessageClick}
    >
      <div className="message-upper-container">
        <FontAwesomeIcon icon={faCircle} className={"unread-dot" + (isRead ? " read" : "")} />

        <h2 className={"message-card-title" + (isRead ? " read" : "")}>{message.title}</h2>

        <div className="date-and-delete-container">
          {dateTimeObject && (
            <span className={"date-string" + (isRead ? " read" : "")}>
              {dateTimeObject.year != new Date().getFullYear()
                ? `${dateTimeObject.month}/${dateTimeObject.day}/${dateTimeObject.year}`
                : `${dateTimeObject.weekday} ${dateTimeObject.month}/${dateTimeObject.day}`}
            </span>
          )}

          {message.id !== "welcome" && (
            <FontAwesomeIcon
              icon={faTrashCan}
              className="delete-message-icon"
              size="lg"
              onClick={deleteMessage}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Message;
