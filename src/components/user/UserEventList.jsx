import React from "react";
import { Container, create } from "react-modal-promise";

import { useAuth, useData } from "../../contexts/AppContext";
import { useEventActions } from "../../hooks/useEventActions";
import { useModalState } from "../../hooks/useModalState";
import UserEventCard from "./UserEventCard";
import ParticipantsModal from "../events/ParticipantsModal";
import DeleteEventModal from "../events/DeleteEventModal";
import EditEventModal from "../events/EditEventModal";
import JoinCreateConfirmationModal from "../events/JoinCreateConfirmationModal";
import "./UserEventList.css";

const UserEventList = ({ renderEvents }) => {
  const { user } = useAuth();
  const { events: eventData, users: allUsers } = useData();

  const { findScheduleConflict, handleLeaveEvent, handleDeleteEvent, handleEditEvent } =
    useEventActions({
      user,
      allUsers,
      eventData,
    });

  const {
    showDeleteEventModal,
    setShowDeleteEventModal,
    showEditEventModal,
    setShowEditEventModal,
    showParticipantsModal,
    setShowParticipantsModal,
    eventToDelete,
    eventToEdit,
    eventToShowParticipants,
    onShowParticipants,
    onDelete,
    onEdit,
  } = useModalState();

  const confirmationModal = create(JoinCreateConfirmationModal);

  if (!eventData || !renderEvents) {
    return (
      <div>
        <p>Unable to display profile...</p>
      </div>
    );
  }

  return (
    <div className="user-profile-events-container">
      <Container />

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
        findScheduleConflict={findScheduleConflict}
        createConfirmationModal={confirmationModal}
      />

      <ParticipantsModal
        show={showParticipantsModal}
        handleClose={() => setShowParticipantsModal(false)}
        data={eventToShowParticipants}
        allUsers={allUsers}
      />

      {renderEvents.map((eventId) => (
        <UserEventCard
          key={eventId}
          event={eventData[eventId]}
          allUsers={allUsers}
          user={user}
          onShowParticipants={onShowParticipants}
          onDelete={onDelete}
          onEdit={onEdit}
          onLeave={handleLeaveEvent}
        />
      ))}
    </div>
  );
};

export default UserEventList;
