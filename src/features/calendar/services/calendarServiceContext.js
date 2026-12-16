import { createContext, useContext } from "react";

// Holds the calendar service implementation injected in App.jsx (mock today, real API later)
export const CalendarServiceContext = createContext(null);

export function useCalendarService() {
  const service = useContext(CalendarServiceContext);
  if (!service) {
    throw new Error("useCalendarService must be used inside <CalendarServiceContext>.");
  }
  return service;
}
