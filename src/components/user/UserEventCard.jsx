import React, { useMemo } from "react";
import { Button, Card, Row } from "react-bootstrap";

import { getEventDateRange } from "../../utils";
import { TIMEZONE, MAX_PARTICIPANT_AVATARS } from "../../constants";
import ellipsis from "../../assets/ellipsis.jpg";
import "./UserEventCard.css";

const UserEventCard = ({
  event,
  allUsers,
  user,
  onShowParticipants,
  onDelete,
  onEdit,
  onLeave,
}) => {
  const isOwner = user && event.owner === user.uid;
  const canLeave = event.participants.includes(user.uid) && !isOwner;

  const [startDate] = useMemo(() => (event ? getEventDateRange(event) : [null, null]), [event]);

  const participantsToShow = useMemo(() => {
    if (!event || !allUsers) {
      return [];
    }
    return event.participants.slice(0, MAX_PARTICIPANT_AVATARS).map((id) => ({
      photoURL: allUsers[id].photoURL,
      displayName: allUsers[id].displayName,
    }));
  }, [event, allUsers]);

  return (
    <Card className="user-card">
      <div className="card-header">
        <Card.Title className="user-event-card-title">{event.name}</Card.Title>
        <div className="date-location-container">
          <p>
            {" "}
            {startDate &&
              startDate.toLocaleString("en-US", {
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "numeric",
                hour12: true,
                timeZone: TIMEZONE,
              }) +
                " - " +
                event.location}
          </p>
        </div>
        <hr className="solid" />
        <div className="user-event-description-container">
          <p className="user-event-card-description">{event.desc}</p>
        </div>
        <div className="user-event-participants-container">
          <Row>
            <h3 className="user-event-participant-title">Participants:</h3>
            <p
              className="user-event-participant-list-container"
              onClick={() => onShowParticipants(event)}
            >
              {participantsToShow.map((participant, index) => (
                <img
                  className="user-event-participant-profile-image"
                  src={participant.photoURL}
                  alt={participant.displayName}
                  title={participant.displayName}
                  key={index}
                />
              ))}
              {event.participants.length > MAX_PARTICIPANT_AVATARS && (
                <img className="user-event-participant-profile-image" src={ellipsis} title="more" />
              )}
            </p>
          </Row>
        </div>
      </div>
      <div className="card-footer">
        {isOwner && (
          <Button
            onClick={() => onEdit(event)}
            variant="warning"
            size="lg"
            className="event-card-button edit-event-button profile-button"
          >
            Edit Event
          </Button>
        )}

        {isOwner && (
          <Button
            onClick={() => onDelete(event)}
            variant="danger"
            size="lg"
            className="event-card-button delete-event-button profile-button"
          >
            Delete Event
          </Button>
        )}

        {canLeave && (
          <Button
            size="lg"
            className="event-card-button leave-event-button profile-button"
            onClick={() => onLeave(event)}
          >
            Leave Event
          </Button>
        )}
      </div>
    </Card>
  );
};

export default UserEventCard;
