import { TIMEZONE } from "../constants";

export const parseDateTimeString = (dateTimeString) => {
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const dateTimeObject = new Date(dateTimeString);
  const localeString = dateTimeObject.toLocaleString("en-US", {
    timeZone: TIMEZONE,
    hour12: false,
  });
  const [first, second] = localeString.split(",").map((item) => item.trim());
  const [rawMonth, rawDay, year] = first.split("/");
  const [rawHours, minutes, seconds] = second.split(":");

  const month = rawMonth.padStart(2, "0");
  const day = rawDay.padStart(2, "0");
  const hours = rawHours.padStart(2, "0");
  const weekday = weekdays[dateTimeObject.getDay()];

  return { month, day, year, hours, minutes, seconds, weekday };
};

/** Returns the [startDate, endDate] for an event based on its dateTimeString and duration. */
export const getEventDateRange = (data) => {
  const eventStartDate = new Date(data.dateTimeString);
  const eventDuration = data.duration;
  const eventEndDate = new Date(eventStartDate);

  const eventDurationHour = Math.floor(eventDuration);
  const eventDurationMinutes = Math.round((eventDuration % 1) * 60);

  eventEndDate.setHours(eventStartDate.getHours() + eventDurationHour);
  eventEndDate.setMinutes(eventEndDate.getMinutes() + eventDurationMinutes);

  return [eventStartDate, eventEndDate];
};
