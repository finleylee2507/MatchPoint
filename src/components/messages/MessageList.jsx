import React, { useState } from "react";
import Tabs from "react-bootstrap/Tabs";
import Tab from "react-bootstrap/Tab";
import { toast, ToastContainer } from "react-toastify";

import { useAuth, useData } from "../../contexts/AppContext";
import Message from "./Message.jsx";
import MessageModal from "./MessageModal";
import no_events from "../../assets/no_event.png";
import "./MessageList.css";

const MessageList = () => {
  const { user } = useAuth();
  const { users: allUsers, messages: allMessages } = useData();

  const [showMessageModal, setShowMessageModal] = useState(false);
  const [currentMessageToDisplay, setCurrentMessageToDisplay] = useState(null);

  const displayDeletedMessage = () => {
    toast.success("Successfully deleted message!", {
      position: toast.POSITION.TOP_RIGHT,
    });
  };

  const userData = user && allUsers?.[user.uid];
  const isMessageDataLoaded =
    user &&
    allUsers &&
    allMessages &&
    userData &&
    (userData.unreadMessages || userData.readMessages);

  if (!isMessageDataLoaded) {
    return (
      <div className="message-list">
        <div className="loading-container">
          <img className="no-message-img" src={no_events} alt="Loading" />
          <p className="empty-page-message-message-list">Loading messages ...</p>
        </div>
      </div>
    );
  }

  const allUserMessages = [...(userData.unreadMessages || []), ...(userData.readMessages || [])];

  const unreadMessages = allUserMessages.filter((messageId) =>
    userData.unreadMessages?.includes(messageId),
  );

  const readMessages = allUserMessages.filter(
    (messageId) => !userData.unreadMessages?.includes(messageId),
  );

  return (
    <div className="inbox-wrapper">
      <ToastContainer autoClose={500} />
      <Tabs defaultActiveKey="unread" className="mb-3 message-list-tabs">
        <Tab className="message-list-tab" eventKey="unread" title="Unread">
          <div className="message-list">
            {unreadMessages.length > 0 ? (
              unreadMessages.map((messageId) => (
                <Message
                  key={messageId}
                  message={allMessages[messageId]}
                  allUsers={allUsers}
                  user={user}
                  setCurrentMessageToDisplay={setCurrentMessageToDisplay}
                  showModal={() => setShowMessageModal(true)}
                  isRead={false}
                  displayDeletedMesasge={displayDeletedMessage}
                />
              ))
            ) : (
              <div className="empty-message-container">
                <img className="no-message-img" src={no_events} alt="Loading" />
                <p>You don&apos;t have any unread messages...</p>
              </div>
            )}
          </div>
        </Tab>
        <Tab className="message-list-tab" eventKey="read" title="Read">
          <div className="message-list">
            {readMessages.length > 0 ? (
              readMessages.map((messageId) => (
                <Message
                  key={messageId}
                  message={allMessages[messageId]}
                  allUsers={allUsers}
                  user={user}
                  setCurrentMessageToDisplay={setCurrentMessageToDisplay}
                  showModal={() => setShowMessageModal(true)}
                  isRead={true}
                  displayDeletedMesasge={displayDeletedMessage}
                />
              ))
            ) : (
              <div className="empty-message-container">
                <img className="no-message-img" src={no_events} alt="Loading" />
                <p>You don&apos;t have any read messages...</p>
              </div>
            )}
          </div>
        </Tab>
      </Tabs>

      {currentMessageToDisplay && (
        <MessageModal
          handleClose={() => setShowMessageModal(false)}
          messageData={currentMessageToDisplay}
          show={showMessageModal}
        />
      )}
    </div>
  );
};

export default MessageList;
