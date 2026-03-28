import React, { useMemo, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { faCalendarPlus } from "@fortawesome/free-regular-svg-icons";
import { Container, create } from "react-modal-promise";
import "react-toastify/dist/ReactToastify.css";

import { useAuth, useData } from "../../contexts/AppContext";
import { useEventActions } from "../../hooks/useEventActions";
import {
  addNewEvent,
  createEventMessage,
  getNewEventKey,
  getNewMessageKey,
} from "../../utilities/firebase";
import { DEFAULT_COVER, MAX_EVENTS_PER_USER } from "../../constants";

import EventCard from "./EventCard";
import EventModal from "./EventModal";
import AddEventModal from "./AddEventModal";
import DeleteEventModal from "./DeleteEventModal";
import EditEventModal from "./EditEventModal";
import ParticipantsModal from "./ParticipantsModal";
import JoinCreateConfirmationModal from "./JoinCreateConfirmationModal";
import no_events from "../../assets/no_event.png";
import "./EventList.css";

const EventList = () => {
  const { user } = useAuth();
  const { events: eventData, users: allUsers } = useData();

  const { checkConflict, handleJoinEvent, handleLeaveEvent, handleDeleteEvent, handleEditEvent } =
    useEventActions({ user, allUsers, eventData });

  const [searchFilter, setSearchFilter] = useState("");
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [showSeeMoreModal, setShowSeeMoreModal] = useState(false);
  const [showDeleteEventModal, setShowDeleteEventModal] = useState(false);
  const [showEditEventModal, setShowEditEventModal] = useState(false);
  const [showParticipantsModal, setShowParticipantsModal] = useState(false);
  const [modalDataSeeMore, setModalDataSeeMore] = useState(null);
  const [eventToShowParticipants, setEventToShowParticipants] = useState(null);
  const [eventToDelete, setEventToDelete] = useState(null);
  const [eventToEdit, setEventToEdit] = useState(null);

  const confirmationModal = create(JoinCreateConfirmationModal);

  const events = useMemo(() => {
    if (!eventData) return [];
    const allEvents = Object.values(eventData);
    if (!searchFilter.trim()) return allEvents;
    const searchTerms = searchFilter.split(" ").map((word) => word.toLowerCase());
    return allEvents.filter((event) => {
      const eventName = event.name.toLowerCase();
      return searchTerms.some((term) => eventName.includes(term));
    });
  }, [eventData, searchFilter]);

  const handleAddEventSubmit = async (newEventData, newMessageData) => {
    const userEvents = allUsers[user.uid]?.events || [];
    if (userEvents.length >= MAX_EVENTS_PER_USER) {
      toast.error(
        `You've reached the maximum of ${MAX_EVENTS_PER_USER} events. Please delete an existing event to create a new one.`,
        { position: toast.POSITION.TOP_RIGHT },
      );
      return;
    }

    newEventData.imgSrc = DEFAULT_COVER;
    newEventData.owner = user.uid;

    const newEventKey = getNewEventKey();
    const newMessageKey = getNewMessageKey();

    newEventData.id = newEventKey;
    newEventData.participants.push(user.uid);
    newMessageData.id = newMessageKey;

    const updatedUserEvents = {
      events: allUsers[user.uid].events
        ? [...allUsers[user.uid].events, newEventKey]
        : [newEventKey],
    };

    const updatedUserMessage = {
      unreadMessages: [...allUsers[user.uid].unreadMessages, newMessageKey],
    };

    try {
      addNewEvent(newEventData, newEventKey, updatedUserEvents, user.uid);
      createEventMessage(updatedUserMessage, newMessageData, newMessageKey, user.uid);
      toast.success("Successfully created event!", { position: toast.POSITION.TOP_RIGHT });
    } catch {
      toast.error("Hmm...Something went wrong. Please try again or contact the dev team.", {
        position: toast.POSITION.TOP_RIGHT,
      });
    }
  };

  const onJoin = (data) => handleJoinEvent(data, confirmationModal);

  const onDelete = (data) => {
    setEventToDelete(data);
    setShowDeleteEventModal(true);
  };

  const onEdit = (data) => {
    setEventToEdit(data);
    setShowEditEventModal(true);
  };

  const onShowDetails = (data) => {
    setModalDataSeeMore(data);
    setShowSeeMoreModal(true);
  };

  const onShowParticipants = (data) => {
    setEventToShowParticipants(data);
    setShowParticipantsModal(true);
  };

  if (!eventData || !user || !allUsers) {
    return (
      <div className="event-list">
        <ToastContainer autoClose={2000} />
        <div className="event-list-tool-bar">
          <div className="search-bar-wrapper">
            <FontAwesomeIcon icon={faMagnifyingGlass} className="activity-search-bar-search-icon" />
            <input
              type="search"
              placeholder="Search for an activity"
              className="form-control activity-search-bar"
              aria-label="Search"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
            />
          </div>
          <div className="add-event-icon" data-cy="add-event-icon">
            <FontAwesomeIcon
              icon={faCalendarPlus}
              size="lg"
              title="Add event"
              onClick={() => setShowAddEventModal(true)}
            />
          </div>
        </div>
        <div className="no-event-container">
          <img className="no-event-img" src={no_events} alt="no_event" />
          <p className="empty-page-message-event-list">Loading events...</p>
        </div>
        <AddEventModal
          show={showAddEventModal}
          handleClose={() => setShowAddEventModal(false)}
          handleSubmit={handleAddEventSubmit}
          user={user}
          checkConflict={checkConflict}
          createConfirmationModal={confirmationModal}
        />
      </div>
    );
  }

  return (
    <div className="event-list">
      <ToastContainer autoClose={2000} />
      <div className="event-list-tool-bar">
        <div className="search-bar-wrapper">
          <FontAwesomeIcon icon={faMagnifyingGlass} className="activity-search-bar-search-icon" />
          <input
            type="search"
            placeholder="Search for an activity"
            className="form-control activity-search-bar"
            aria-label="Search"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
          />
        </div>
        <div className="add-event-icon" data-cy="add-event-icon">
          <FontAwesomeIcon
            icon={faCalendarPlus}
            size="lg"
            title="Add event"
            onClick={() => setShowAddEventModal(true)}
          />
        </div>
      </div>

      <EventModal
        show={showSeeMoreModal}
        handleJoin={onJoin}
        handleClose={() => setShowSeeMoreModal(false)}
        data={modalDataSeeMore}
        allUsers={allUsers}
      />

      <AddEventModal
        show={showAddEventModal}
        handleClose={() => setShowAddEventModal(false)}
        handleSubmit={handleAddEventSubmit}
        user={user}
        checkConflict={checkConflict}
        createConfirmationModal={confirmationModal}
      />

      <DeleteEventModal
        show={showDeleteEventModal}
        handleClose={() => setShowDeleteEventModal(false)}
        handleDelete={() => {
          handleDeleteEvent(eventToDelete);
          setShowDeleteEventModal(false);
        }}
      />

      <EditEventModal
        show={showEditEventModal}
        handleClose={() => setShowEditEventModal(false)}
        handleSubmit={handleEditEvent}
        data={eventToEdit}
        user={user}
        allEvents={eventData}
        checkConflict={checkConflict}
        createConfirmationModal={confirmationModal}
      />

      <ParticipantsModal
        show={showParticipantsModal}
        handleClose={() => setShowParticipantsModal(false)}
        data={eventToShowParticipants}
        allUsers={allUsers}
      />

      <Container />

      {events.length === 0 ? (
        <div className="no-event-container">
          <img className="no-event-img" src={no_events} alt="no_event" />
          <p className="empty-page-message-event-list">No events to display...</p>
        </div>
      ) : (
        <div className="event-card-grid">
          {events.map((e) => (
            <EventCard
              key={e.id}
              cardData={e}
              user={user}
              allUsers={allUsers}
              onShowDetails={onShowDetails}
              onJoin={onJoin}
              onLeave={handleLeaveEvent}
              onDelete={onDelete}
              onEdit={onEdit}
              onShowParticipants={onShowParticipants}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default EventList;
