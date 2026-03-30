import React, { useMemo } from "react";
import { Button, Card, Col, Row } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faAward,
  faCircleInfo,
  faLocationDot,
  faPeopleGroup,
  faUserPlus,
} from "@fortawesome/free-solid-svg-icons";

import { getEventDateRange } from "../../utils";
import { TIMEZONE, MAX_PARTICIPANT_AVATARS } from "../../constants";
import ellipsis from "../../assets/ellipsis.jpg";
import defaultCover from "../../assets/MatchPoint.png";
import "./EventCard.css";

const EventCard = ({
  cardData,
  user,
  allUsers,
  onShowDetails,
  onJoin,
  onLeave,
  onDelete,
  onEdit,
  onShowParticipants,
}) => {
  const { name, location, maxCap, imgSrc: rawImgSrc, participants, owner } = cardData;

  const isOwner = owner === user.uid;
  const isParticipant = participants.includes(user.uid);
  const canJoin = !isOwner && !isParticipant;
  const canLeave = isParticipant && !isOwner;

  const imgSrc = !rawImgSrc || rawImgSrc === "default" ? defaultCover : rawImgSrc;

  const [startDate, endDate] = useMemo(() => getEventDateRange(cardData), [cardData]);

  const participantsToShow = useMemo(() => {
    if (!cardData || !allUsers) {
      return [];
    }
    return cardData.participants.slice(0, MAX_PARTICIPANT_AVATARS).map((id) => ({
      photoURL: allUsers[id].photoURL,
      displayName: allUsers[id].displayName,
    }));
  }, [cardData, allUsers]);

  return (
    <Card className="card">
      <Col>
        <Row className="card-top">
          <Col md={3} className="circular-image-wrapper">
            <img className="event-image" src={imgSrc} alt="image of event" />
          </Col>
          <Col className="card-top-detail-container">
            <Card.Title className="title">{name}</Card.Title>
            <h2 className="date-time">
              {startDate &&
                startDate.toLocaleString("en-US", {
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "numeric",
                  hour12: false,
                  timeZone: TIMEZONE,
                })}{" "}
              —{" "}
              {endDate &&
                endDate.toLocaleString("en-US", {
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "numeric",
                  hour12: false,
                  timeZone: TIMEZONE,
                })}
            </h2>

            <div className="organizer-inline">
              {allUsers?.[owner]?.photoURL && (
                <img
                  className="owner-profile-image"
                  src={allUsers[owner].photoURL}
                  alt="organizer"
                />
              )}
              <div>
                <span className="organizer-label">Organized by</span>
                <span className="organizer-name">{allUsers[owner].displayName}</span>
              </div>
            </div>

            <div className="location">
              <FontAwesomeIcon className="icon-width" icon={faLocationDot} />
              <a
                href={`https://maps.google.com/?q=${location}`}
                className="subheader"
                target="_blank"
                rel="noopener noreferrer"
              >
                {" "}
                {location}
              </a>
            </div>

            <div className="see-more" data-testid="see-event-details">
              <FontAwesomeIcon className="icon-width" icon={faCircleInfo} />
              <a
                className="subheader"
                data-cy="see-event-details"
                onClick={() => onShowDetails(cardData)}
              >
                See Event Details
              </a>
            </div>
          </Col>
        </Row>

        <hr className="solid" />
        <Row className="card-middle">
          <Col>
            <h3 className="details-header">Event Size</h3>
            <div className="details">
              <div className="left">
                <FontAwesomeIcon className="icon-width" icon={faPeopleGroup} />
              </div>
              <div className="right">
                <h3 className="details-text">{maxCap}</h3>
              </div>
            </div>
          </Col>
          <Col>
            <h3 className="details-header">Spots Available</h3>
            <div className="details">
              <div className="left">
                <FontAwesomeIcon className="icon-width" icon={faUserPlus} />
              </div>
              <div className="right">
                <h3 className="details-text">{maxCap - participants.length}</h3>
              </div>
            </div>
          </Col>
          <Col>
            <h3 className="details-header">Experience Level</h3>
            <div className="details">
              <div className="left">
                <FontAwesomeIcon className="icon-width" icon={faAward} />
              </div>
              <div className="right">
                <h3 className="details-text">{cardData.skillLevel}</h3>
              </div>
            </div>
          </Col>
        </Row>
        <hr className="solid" />

        <div className="participant-list-section">
          <h3 className="participant-title">Participants:</h3>
          <div>
            <p className="participant-list-container" onClick={() => onShowParticipants(cardData)}>
              {participantsToShow.map((participant, index) => (
                <img
                  className="participant-profile-image"
                  src={participant.photoURL}
                  alt={participant.displayName}
                  title={participant.displayName}
                  key={index}
                />
              ))}
              {cardData.participants.length > MAX_PARTICIPANT_AVATARS && (
                <img className="participant-profile-image" src={ellipsis} title="more" />
              )}
            </p>
          </div>
        </div>

        <div className="card-footer">
          {canJoin && (
            <Button
              className="event-card-button join-event-button"
              data-testid="join-event"
              onClick={() => onJoin(cardData)}
              variant="primary"
              size="lg"
            >
              Join Event
            </Button>
          )}

          {isOwner && (
            <Button
              onClick={() => onEdit(cardData)}
              variant="warning"
              size="lg"
              className="event-card-button edit-event-button"
            >
              Edit Event
            </Button>
          )}

          {isOwner && (
            <div data-cy="delete-event-button">
              <Button
                onClick={() => onDelete(cardData)}
                variant="danger"
                size="lg"
                className="event-card-button delete-event-button"
              >
                Delete Event
              </Button>
            </div>
          )}

          {canLeave && (
            <Button
              size="lg"
              data-testid="leave-event"
              className="event-card-button leave-event-button"
              onClick={() => onLeave(cardData)}
            >
              Leave Event
            </Button>
          )}
        </div>
      </Col>
    </Card>
  );
};

export default EventCard;
