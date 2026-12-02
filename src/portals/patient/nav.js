import { CalendarIcon, HomeIcon, SearchIcon, UserIcon } from "../../components/icons";

// Patient navigation — used by the desktop top nav and the mobile bottom nav.
// (No doctor links, ever.)
export const patientNav = [
  { to: "/patient/home", label: "Home", short: "Home", Icon: HomeIcon },
  { to: "/patient/doctors", label: "Find doctors", short: "Doctors", Icon: SearchIcon },
  { to: "/patient/appointments", label: "My bookings", short: "Bookings", Icon: CalendarIcon },
  { to: "/patient/profile", label: "Profile", short: "Profile", Icon: UserIcon },
];
