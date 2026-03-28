import React from "react";
import Tab from "react-bootstrap/Tab";
import Tabs from "react-bootstrap/Tabs";
import { ToastContainer } from "react-toastify";

import { useAuth, useData } from "../../contexts/AppContext";
import UserAvatar from "./UserAvatar";
import UserEventList from "./UserEventList";
import no_events from "../../assets/no_event.png";
import "./Profile.css";

const Profile = () => {
  const { user } = useAuth();
  const { events: allEvents, users: allUsers } = useData();

  if (!user || !allUsers || !allUsers[user.uid]) {
    return (
      <div>
        <p className="profile-loading-message">Loading...</p>
      </div>
    );
  }

  const userEvents = allUsers[user.uid].events || [];

  const upcomingEvents = userEvents.filter(
    (eventId) => allEvents?.[eventId] && new Date(allEvents[eventId].dateTimeString) > new Date(),
  );

  const pastEvents = userEvents.filter(
    (eventId) => allEvents?.[eventId] && new Date(allEvents[eventId].dateTimeString) <= new Date(),
  );

  return (
    <div className="user-profile-container">
      <div className="profile-top">
        <UserAvatar imgSrc={user.photoURL} />
        <p className="user-profile-title">{allUsers[user.uid].displayName}</p>
      </div>
      <Tabs defaultActiveKey="upcoming" className="mb-3 profile-tabs">
        <Tab className="profile-tab-upcoming" eventKey="upcoming" title="Upcoming">
          {upcomingEvents.length === 0 ? (
            <div>
              <ToastContainer autoClose={2000} />
              <img className="no-event-img" src={no_events} alt="no_event" />
              <p>
                You don&apos;t have any upcoming events. Please create one, or join one from the All
                Events tab!
              </p>
            </div>
          ) : (
            <div>
              <ToastContainer autoClose={2000} />
              <UserEventList renderEvents={upcomingEvents} />
            </div>
          )}
        </Tab>
        <Tab className="profile-tab-past" eventKey="past" title="Past">
          {pastEvents.length === 0 ? (
            <div>
              <ToastContainer autoClose={2000} />
              <img className="no-event-img" src={no_events} alt="no_event" />
              <p>You don&apos;t have any past events.</p>
            </div>
          ) : (
            <div>
              <ToastContainer autoClose={2000} />
              <UserEventList renderEvents={pastEvents} />
            </div>
          )}
        </Tab>
      </Tabs>
    </div>
  );
};

export default Profile;
