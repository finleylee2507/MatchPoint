import { useState } from "react";

export const useModalState = () => {
  const [showDeleteEventModal, setShowDeleteEventModal] = useState(false);
  const [showEditEventModal, setShowEditEventModal] = useState(false);
  const [showParticipantsModal, setShowParticipantsModal] = useState(false);
  const [eventToDelete, setEventToDelete] = useState(null);
  const [eventToEdit, setEventToEdit] = useState(null);
  const [eventToShowParticipants, setEventToShowParticipants] = useState(null);

  const onShowParticipants = (data) => {
    setEventToShowParticipants(data);
    setShowParticipantsModal(true);
  };

  const onDelete = (data) => {
    setEventToDelete(data);
    setShowDeleteEventModal(true);
  };

  const onEdit = (data) => {
    setEventToEdit(data);
    setShowEditEventModal(true);
  };

  return {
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
  };
};
