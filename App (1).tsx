import { useState, type FormEvent, type ReactNode } from "react";

type Step = "login" | "dates" | "slots" | "confirmed";
type BookingType = "appointment" | "room";
type IconName = "book" | "mail" | "lock" | "calendar" | "clock" | "arrow" | "check" | "user" | "shield" | "logout";
type RoomSelection = { day: string; time: string };
type Reservation = RoomSelection & { appointmentDate: string; appointmentTime: string; reference: string };
type TutorSelection = { tutor: string; date: string; time: string };
type TutorReservation = TutorSelection & { subject: string; reference: string };

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />,
    logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

const rooms = [
  { id: 1, day: "LIB", date: "2F", fullDate: "North Library", detail: "Quiet floor · Whiteboard", times: ["Room 204", "Room 216", "Room 221"] },
  { id: 2, day: "STC", date: "1F", fullDate: "Student Center", detail: "Central campus · Display", times: ["Room 108", "Room 112"] },
  { id: 3, day: "SCI", date: "3F", fullDate: "Science Hall", detail: "STEM wing · Whiteboard", times: ["Room 305", "Room 318", "Room 322"] },
  { id: 4, day: "ART", date: "2F", fullDate: "Arts Building", detail: "West campus · Natural light", times: ["Room 210", "Room 214"] },
];

const bookedAppointments: Record<string, { roomsAvailable: boolean }> = {
  "2025-09-16|14:00": { roomsAvailable: true },
  "2025-09-17|14:00": { roomsAvailable: false },
};

const tutorSlots = [
  { tutor: "Maya Chen", specialty: "Calculus & Statistics", date: "2025-09-16", times: ["10:00", "11:30", "15:00"] },
  { tutor: "Jordan Patel", specialty: "Sciences & Study Skills", date: "2025-09-17", times: ["09:00", "13:00", "16:30"] },
  { tutor: "Alex Morgan", specialty: "Writing & Humanities", date: "2025-09-18", times: ["10:30", "14:00"] },
];

const formatAppointmentDate = (value: string) => {
  if (!value) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
};

const formatAppointmentTime = (value: string) => {
  if (!value) return "";
  const [hours, minutes] = value.split(":").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(2000, 0, 1, hours, minutes));
};

export default function App() {
  const [bookingType, setBookingType] = useState<BookingType>("room");
  const [step, setStep] = useState<Step>("login");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [startDate, setStartDate] = useState("2025-09-16");
  const [endDate, setEndDate] = useState("14:00");
  const [selected, setSelected] = useState<RoomSelection | null>(null);
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [unavailableRoom, setUnavailableRoom] = useState<RoomSelection | null>(null);
  const [conflict, setConflict] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [subject, setSubject] = useState("Calculus I");
  const [tutorStartDate, setTutorStartDate] = useState("2025-09-16");
  const [tutorEndDate, setTutorEndDate] = useState("2025-09-18");
  const [selectedTutor, setSelectedTutor] = useState<TutorSelection | null>(null);
  const [tutorReservation, setTutorReservation] = useState<TutorReservation | null>(null);

  const submitLogin = (event: FormEvent) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.edu$/i.test(email.trim())) {
      setError("We couldn’t verify your credentials. Enter your university-issued .edu email address and try again.");
      return;
    }
    if (password.length < 8) {
      setError("We couldn’t verify your credentials. Your password must contain at least 8 characters. Check it and try again.");
      return;
    }
    setError("");
    setIsAuthenticated(true);
    setStep("dates");
  };

  const findAppointments = (event: FormEvent) => {
    event.preventDefault();
    if (!startDate || !endDate) {
      setError("Enter the date and time of your booked tutor session.");
      return;
    }
    const isLinkedAppointment = tutorReservation?.date === startDate && tutorReservation.time === endDate;
    const appointment = isLinkedAppointment ? { roomsAvailable: true } : bookedAppointments[`${startDate}|${endDate}`];
    if (!appointment) {
      setError("No booked tutor appointment was found for that date and time. Check your appointment confirmation, change the details, and search again.");
      return;
    }
    if (!appointment.roomsAvailable) {
      setError("Your tutor appointment was found, but no rooms are available at that time. Change the date or time, or search again later.");
      return;
    }
    setError("");
    setConflict("");
    setSelected(null);
    setUnavailableRoom(null);
    setStep("slots");
  };

  const findTutorTimes = (event: FormEvent) => {
    event.preventDefault();
    if (!subject || !tutorStartDate || !tutorEndDate) {
      setError("Choose a subject and enter both dates before searching for tutor appointments.");
      return;
    }
    if (tutorStartDate > tutorEndDate) {
      setError("The end date must be the same as or later than the start date. Correct the date range and search again.");
      return;
    }
    setError("");
    setSelectedTutor(null);
    setStep("slots");
  };

  const reserveRoom = async () => {
    if (!selected || isSaving) return;
    setConflict("");
    setIsSaving(true);
    await new Promise((resolve) => window.setTimeout(resolve, 600));

    if (selected.day === "North Library" && selected.time === "Room 204" && !unavailableRoom) {
      setConflict("Room 204 was just reserved by another student. Your booking was not saved. Refresh availability to choose another room.");
      setIsSaving(false);
      return;
    }

    const savedReservation = {
      ...selected,
      appointmentDate: startDate,
      appointmentTime: endDate,
      reference: `CCR-${Date.now().toString().slice(-6)}`,
    };
    setReservation(savedReservation);
    setIsSaving(false);
    setStep("confirmed");
  };

  const refreshAvailability = () => {
    if (selected) setUnavailableRoom(selected);
    setSelected(null);
    setConflict("");
  };

  const bookTutorAppointment = async () => {
    if (!selectedTutor || isSaving) return;
    setIsSaving(true);
    await new Promise((resolve) => window.setTimeout(resolve, 600));
    setTutorReservation({
      ...selectedTutor,
      subject,
      reference: `CCA-${Date.now().toString().slice(-6)}`,
    });
    setIsSaving(false);
    setStep("confirmed");
  };

  const bookRoomForTutorAppointment = () => {
    if (!tutorReservation) return;
    setStartDate(tutorReservation.date);
    setEndDate(tutorReservation.time);
    setSelected(null);
    setReservation(null);
    setUnavailableRoom(null);
    setConflict("");
    setError("");
    setBookingType("room");
    setStep("slots");
  };

  const changeRoomAppointment = () => {
    setError("");
    setConflict("");
    if (tutorReservation?.date === startDate && tutorReservation.time === endDate) {
      setBookingType("appointment");
      setStep("confirmed");
      return;
    }
    setStep("dates");
  };

  const logOut = () => {
    setStep("login");
    setIsAuthenticated(false);
    setEmail("");
    setPassword("");
    setSelected(null);
    setReservation(null);
    setUnavailableRoom(null);
    setConflict("");
    setIsSaving(false);
    setError("");
    setSelectedTutor(null);
    setTutorReservation(null);
  };

  const switchBookingType = (nextType: BookingType) => {
    if (nextType === bookingType) return;
    setBookingType(nextType);
    setPassword("");
    setSelected(null);
    setReservation(null);
    setUnavailableRoom(null);
    setConflict("");
    setIsSaving(false);
    setError("");
    setSelectedTutor(null);
    if (nextType === "room" && tutorReservation) {
      setStartDate(tutorReservation.date);
      setEndDate(tutorReservation.time);
      setStep("slots");
      return;
    }
    setStep(isAuthenticated ? "dates" : "login");
  };

  const progress = step === "login" ? 1 : step === "dates" ? 2 : step === "slots" ? 3 : 4;
  const needsTutorAppointment = bookingType === "room" && !tutorReservation;

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-[#14213d]">
      <header className="border-b border-[#e4e8f0] bg-white">
        <div className="mx-auto flex h-[72px] max-w-[1180px] items-center justify-between px-5 md:px-8">
          <button onClick={logOut} className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-[#2449d8] text-white shadow-[0_7px_18px_rgba(36,73,216,.2)]"><Icon name="book" size={21} /></span>
            <span className="text-lg font-bold tracking-[-0.03em]">Campus<span className="text-[#2449d8]">Connect</span></span>
          </button>
          {step !== "login" && (
            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold">Student account</p>
                <p className="max-w-[180px] truncate text-xs text-[#7b8498]">{email}</p>
              </div>
              <span className="grid size-9 place-items-center rounded-full bg-[#e8edff] text-[#2449d8]"><Icon name="user" size={17} /></span>
              <button onClick={logOut} aria-label="Log out" className="grid size-9 place-items-center rounded-lg text-[#7b8498] hover:bg-[#f0f2f7] hover:text-[#14213d]"><Icon name="logout" size={18} /></button>
            </div>
          )}
        </div>
      </header>

      <nav aria-label="Booking services" className="border-b border-[#e4e8f0] bg-white">
        <div className="mx-auto grid max-w-[1180px] grid-cols-2 gap-2 px-5 py-3 sm:flex md:px-8">
          <button onClick={() => switchBookingType("appointment")} aria-current={bookingType === "appointment" ? "page" : undefined} className={`min-h-11 rounded-lg px-3 py-2.5 text-sm font-bold leading-5 transition sm:px-4 ${bookingType === "appointment" ? "bg-[#2449d8] text-white" : "text-[#596276] hover:bg-[#f0f2f7]"}`}>Book a tutor appointment</button>
          <button onClick={() => switchBookingType("room")} aria-current={bookingType === "room" ? "page" : undefined} className={`min-h-11 rounded-lg px-3 py-2.5 text-sm font-bold leading-5 transition sm:px-4 ${bookingType === "room" ? "bg-[#2449d8] text-white" : "text-[#596276] hover:bg-[#f0f2f7]"}`}>Book a tutor room</button>
        </div>
      </nav>

      <main className="mx-auto grid min-h-[calc(100vh-129px)] max-w-[1180px] items-start gap-10 px-5 py-8 md:px-8 md:py-12 lg:grid-cols-[310px_1fr]">
        <aside className="hidden lg:block">
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#8a93a7]">{bookingType === "room" ? "Tutor room booking" : "Tutor appointment booking"}</p>
          <h1 className="mt-4 text-[34px] font-bold leading-[1.08] tracking-[-0.045em]">{bookingType === "room" ? "A focused space for every study session." : "One-on-one support for your next breakthrough."}</h1>
          <p className="mt-4 text-sm leading-6 text-[#6f788c]">{bookingType === "room" ? "Reserve a private campus room that matches your confirmed tutoring appointment." : "Find a tutor and appointment time that works with your schedule."}</p>

          <div className="mt-10 space-y-0">
            {(bookingType === "room" ? [
              ["Sign in", "Verify your student account"],
              ["Tutor session", "Enter your booked date"],
              ["Choose a room", "Find an available space"],
              ["Confirmation", "Your room is reserved"],
            ] : [
              ["Sign in", "Verify your student account"],
              ["Tutoring needs", "Choose a subject and dates"],
              ["Choose a time", "Select a tutor appointment"],
              ["Confirmation", "Your appointment is booked"],
            ]).map(([title, detail], index) => {
              const number = index + 1;
              const complete = progress > number;
              const active = progress === number;
              return (
                <div key={title} className="relative flex gap-4 pb-8">
                  {number < 4 && <span className={`absolute left-[17px] top-9 h-[calc(100%-18px)] w-px ${complete ? "bg-[#2449d8]" : "bg-[#dce1ea]"}`} />}
                  <span className={`relative z-10 grid size-9 shrink-0 place-items-center rounded-full border text-xs font-bold transition ${complete ? "border-[#2449d8] bg-[#2449d8] text-white" : active ? "border-[#2449d8] bg-white text-[#2449d8] ring-4 ring-[#e9edff]" : "border-[#dce1ea] bg-[#f5f7fb] text-[#9aa2b4]"}`}>
                    {complete ? <Icon name="check" size={15} /> : number}
                  </span>
                  <div className="pt-0.5">
                    <p className={`text-sm font-bold ${active || complete ? "text-[#14213d]" : "text-[#98a0b2]"}`}>{title}</p>
                    <p className="mt-0.5 text-xs text-[#929bad]">{detail}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex gap-3 rounded-2xl bg-[#edf1ff] p-4 text-[#2449d8]">
            <Icon name="shield" size={19} />
            <p className="text-xs leading-5"><strong>Your information is secure.</strong><br />We only use it to manage your booking.</p>
          </div>
        </aside>

        <section className="w-full rounded-[22px] border border-[#e3e7ef] bg-white shadow-[0_18px_50px_rgba(25,42,80,.07)]">
          {!needsTutorAppointment && <div className="border-b border-[#edf0f5] px-6 py-5 lg:hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#2449d8]">Step {progress} of 4</span>
              <span className="text-xs font-semibold text-[#7c8598]">{progress * 25}% complete</span>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#e8ebf1]"><div className="h-full rounded-full bg-[#2449d8] transition-all" style={{ width: `${progress * 25}%` }} /></div>
          </div>}

          {needsTutorAppointment && (
            <div role="status" className="mx-auto max-w-[590px] px-6 py-10 text-center md:px-10 md:py-14">
              <span className="mx-auto grid size-16 place-items-center rounded-2xl bg-[#edf1ff] text-[#2449d8]"><Icon name="calendar" size={28} /></span>
              <p className="mt-7 text-sm font-bold uppercase tracking-[0.12em] text-[#2449d8]">Appointment required</p>
              <h2 className="mt-3 text-3xl font-bold tracking-[-0.04em]">Book a tutor appointment before reserving a room</h2>
              <p className="mx-auto mt-4 max-w-md text-base leading-7 text-[#626d84]">Tutor rooms are reserved for confirmed tutoring sessions. Book your appointment first, then we’ll bring its date and time back here automatically.</p>
              <button onClick={() => switchBookingType("appointment")} className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-[#2449d8] py-3.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(36,73,216,.2)] hover:bg-[#1d3db8]">Book a tutor appointment <Icon name="arrow" size={17} /></button>
            </div>
          )}

          {step === "login" && !needsTutorAppointment && (
            <form onSubmit={submitLogin} noValidate className="mx-auto max-w-[540px] px-6 py-9 md:px-10 md:py-12">
              <span className="grid size-12 place-items-center rounded-2xl bg-[#edf1ff] text-[#2449d8]"><Icon name="user" size={23} /></span>
              <h2 className="mt-6 text-2xl font-bold tracking-[-0.035em]">{bookingType === "room" ? "Sign in to reserve a tutor room" : "Sign in to book a tutor appointment"}</h2>
              <p className="mt-2 text-base leading-6 text-[#626d84]">Sign in with your university credentials to continue.</p>
              <label className="mt-8 block text-sm font-semibold">Student email</label>
              <div className="relative mt-2">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9aa2b2]"><Icon name="mail" size={18} /></span>
                <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="username" placeholder="name@university.edu" className="w-full rounded-xl border border-[#dce1ea] py-3.5 pl-11 pr-4 text-base outline-none transition focus:border-[#2449d8] focus:ring-3 focus:ring-[#2449d8]/10" />
              </div>
              <label className="mt-5 block text-sm font-semibold">Password</label>
              <div className="relative mt-2">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9aa2b2]"><Icon name="lock" size={18} /></span>
                <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" autoComplete="current-password" placeholder="Enter your password" className="w-full rounded-xl border border-[#dce1ea] py-3.5 pl-11 pr-4 text-base outline-none transition focus:border-[#2449d8] focus:ring-3 focus:ring-[#2449d8]/10" />
              </div>
              {error && <p role="alert" aria-live="polite" className="mt-4 rounded-xl border border-[#f1c8cb] bg-[#fff5f5] px-4 py-3 text-base font-semibold leading-6 text-[#a52f38]">{error}</p>}
              <button className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#2449d8] py-3.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(36,73,216,.22)] transition hover:bg-[#1d3db8]">Continue <Icon name="arrow" size={17} /></button>
              <p className="mt-5 text-center text-xs text-[#929aab]">Need help? <button type="button" className="font-semibold text-[#2449d8]">Contact student support</button></p>
            </form>
          )}

          {step === "dates" && bookingType === "room" && (
            <form onSubmit={findAppointments} className="px-6 py-9 md:px-10 md:py-12">
              <span className="grid size-12 place-items-center rounded-2xl bg-[#edf1ff] text-[#2449d8]"><Icon name="calendar" size={23} /></span>
              <h2 className="mt-6 text-2xl font-bold tracking-[-0.035em]">Verify your booked tutor appointment</h2>
              <p className="mt-2 text-base leading-6 text-[#626d84]">We’ll verify your appointment and find rooms available at that time.</p>
              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <label className="text-base font-semibold">Appointment date
                  <input value={startDate} onChange={(e) => setStartDate(e.target.value)} type="date" className="mt-2 block w-full rounded-xl border border-[#dce1ea] px-4 py-3.5 text-base font-medium outline-none focus:border-[#2449d8] focus:ring-3 focus:ring-[#2449d8]/10" />
                </label>
                <label className="text-base font-semibold">Start time
                  <input value={endDate} onChange={(e) => setEndDate(e.target.value)} type="time" className="mt-2 block w-full rounded-xl border border-[#dce1ea] px-4 py-3.5 text-base font-medium outline-none focus:border-[#2449d8] focus:ring-3 focus:ring-[#2449d8]/10" />
                </label>
              </div>
              <div className="mt-6 rounded-xl border border-[#dce6ff] bg-[#f4f7ff] p-4 text-base leading-6 text-[#465573]"><strong className="text-[#22365f]">Already booked:</strong> Room reservations are available only for confirmed CampusConnect tutor appointments.</div>
              {error && <p role="alert" aria-live="polite" className="mt-4 rounded-xl border border-[#f1c8cb] bg-[#fff5f5] px-4 py-3 text-base font-semibold leading-6 text-[#a52f38]">{error}</p>}
              <div className="mt-8 flex items-center justify-between">
                <button type="button" onClick={() => setStep("login")} className="px-2 py-3 text-sm font-semibold text-[#70798c] hover:text-[#14213d]">Back</button>
                <button className="flex items-center gap-2 rounded-xl bg-[#2449d8] px-6 py-3.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(36,73,216,.2)] hover:bg-[#1d3db8]">{error ? "Search again" : "Find available rooms"} <Icon name="arrow" size={17} /></button>
              </div>
            </form>
          )}

          {step === "dates" && bookingType === "appointment" && (
            <form onSubmit={findTutorTimes} className="px-6 py-9 md:px-10 md:py-12">
              <span className="grid size-12 place-items-center rounded-2xl bg-[#edf1ff] text-[#2449d8]"><Icon name="calendar" size={23} /></span>
              <h2 className="mt-6 text-2xl font-bold tracking-[-0.035em]">Choose your subject and preferred dates</h2>
              <p className="mt-2 text-base leading-6 text-[#626d84]">Tell us what support you need and when you’re available.</p>
              <label className="mt-8 block text-base font-semibold">Subject
                <select value={subject} onChange={(event) => setSubject(event.target.value)} className="mt-2 block w-full rounded-xl border border-[#dce1ea] bg-white px-4 py-3.5 text-base font-medium outline-none focus:border-[#2449d8] focus:ring-3 focus:ring-[#2449d8]/10">
                  <option>Calculus I</option>
                  <option>Biology</option>
                  <option>Academic Writing</option>
                  <option>Study Skills</option>
                </select>
              </label>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <label className="text-base font-semibold">From
                  <input value={tutorStartDate} onChange={(event) => setTutorStartDate(event.target.value)} type="date" className="mt-2 block w-full rounded-xl border border-[#dce1ea] px-4 py-3.5 text-base font-medium outline-none focus:border-[#2449d8] focus:ring-3 focus:ring-[#2449d8]/10" />
                </label>
                <label className="text-base font-semibold">To
                  <input value={tutorEndDate} onChange={(event) => setTutorEndDate(event.target.value)} type="date" className="mt-2 block w-full rounded-xl border border-[#dce1ea] px-4 py-3.5 text-base font-medium outline-none focus:border-[#2449d8] focus:ring-3 focus:ring-[#2449d8]/10" />
                </label>
              </div>
              {error && <p role="alert" aria-live="polite" className="mt-4 rounded-xl border border-[#f1c8cb] bg-[#fff5f5] px-4 py-3 text-base font-semibold leading-6 text-[#a52f38]">{error}</p>}
              <div className="mt-8 flex items-center justify-between">
                <button type="button" onClick={() => setStep("login")} className="px-2 py-3 text-sm font-semibold text-[#70798c] hover:text-[#14213d]">Back</button>
                <button className="flex items-center gap-2 rounded-xl bg-[#2449d8] px-6 py-3.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(36,73,216,.2)] hover:bg-[#1d3db8]">{error ? "Search again" : "Find tutor times"} <Icon name="arrow" size={17} /></button>
              </div>
            </form>
          )}

          {step === "slots" && bookingType === "room" && (
            <div className="px-5 py-8 md:px-8 md:py-10">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <h2 className="text-2xl font-bold tracking-[-0.035em]">Choose an available tutor room</h2>
                  <p className="mt-2 text-base leading-6 text-[#626d84]">Rooms available on <strong className="font-semibold text-[#34415b]">{formatAppointmentDate(startDate)}</strong> at <strong className="font-semibold text-[#34415b]">{formatAppointmentTime(endDate)}</strong>. Select one to continue.</p>
                </div>
                <button onClick={changeRoomAppointment} className="w-fit rounded-lg bg-[#f1f3f7] px-3 py-2 text-sm font-semibold text-[#596276] hover:bg-[#e7eaf0]">{tutorReservation?.date === startDate && tutorReservation.time === endDate ? "View appointment" : "Change date or time"}</button>
              </div>
              {tutorReservation?.date === startDate && tutorReservation.time === endDate && (
                <div className="mt-6 flex gap-3 rounded-xl border border-[#dce6ff] bg-[#f4f7ff] p-4 text-[#34415b]">
                  <span className="mt-0.5 text-[#2449d8]"><Icon name="check" size={19} /></span>
                  <p className="text-base leading-6"><strong>Confirmed appointment:</strong> {tutorReservation.subject} with {tutorReservation.tutor}. Room availability is matched to this session.</p>
                </div>
              )}
              {conflict && (
                <div role="alert" aria-live="assertive" className="mt-6 rounded-xl border border-[#f0cf9e] bg-[#fff8eb] p-4 text-[#6e4a16]">
                  <p className="text-base font-semibold leading-6">{conflict}</p>
                  <button onClick={refreshAvailability} className="mt-3 rounded-lg border border-[#d6aa68] bg-white px-4 py-2.5 text-sm font-bold text-[#694713] hover:bg-[#fffaf1]">Refresh availability</button>
                </div>
              )}
              <div className="mt-7 space-y-3">
                {rooms.map((appointment) => (
                  <div key={appointment.id} className="flex flex-col gap-4 rounded-2xl border border-[#e3e7ef] p-4 transition hover:border-[#cbd4e6] sm:flex-row sm:items-center">
                    <div className="flex items-center gap-4 sm:w-[190px]">
                      <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-[#edf1ff] text-center text-[#2449d8]">
                        <span><strong className="block text-[10px] tracking-wider">{appointment.day}</strong><b className="text-lg leading-none">{appointment.date}</b></span>
                      </span>
                      <div>
                        <p className="text-sm font-bold">{appointment.fullDate.split(",")[0]}</p>
                        <p className="mt-0.5 text-xs text-[#8b94a6]">{appointment.detail}</p>
                      </div>
                    </div>
                    <div className="flex flex-1 flex-wrap gap-2">
                      {appointment.times.filter((time) => unavailableRoom?.day !== appointment.fullDate || unavailableRoom.time !== time).map((time) => {
                        const isSelected = selected?.day === appointment.fullDate && selected?.time === time;
                        return <button key={time} onClick={() => { setConflict(""); setSelected({ day: appointment.fullDate, time }); }} className={`rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${isSelected ? "border-[#2449d8] bg-[#2449d8] text-white" : "border-[#dce1ea] bg-white text-[#4d5870] hover:border-[#2449d8] hover:text-[#2449d8]"}`}>{time}</button>;
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-7 flex items-center justify-between border-t border-[#edf0f5] pt-6">
                <p className="hidden text-sm text-[#6f798d] sm:block">{selected ? `${selected.time}, ${selected.day}` : "No room selected yet"}</p>
                <button disabled={!selected || isSaving} onClick={reserveRoom} className="ml-auto flex items-center gap-2 rounded-xl bg-[#2449d8] px-6 py-3.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(36,73,216,.2)] disabled:cursor-not-allowed disabled:bg-[#b6bed6] disabled:shadow-none">{isSaving ? "Saving booking…" : "Reserve room"} {!isSaving && <Icon name="arrow" size={17} />}</button>
              </div>
            </div>
          )}

          {step === "slots" && bookingType === "appointment" && (
            <div className="px-5 py-8 md:px-8 md:py-10">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <h2 className="text-2xl font-bold tracking-[-0.035em]">Choose a tutor appointment time</h2>
                  <p className="mt-2 text-base leading-6 text-[#626d84]">Available {subject} appointments from <strong className="font-semibold text-[#34415b]">{formatAppointmentDate(tutorStartDate)}</strong> to <strong className="font-semibold text-[#34415b]">{formatAppointmentDate(tutorEndDate)}</strong>.</p>
                </div>
                <button onClick={() => { setError(""); setStep("dates"); }} className="w-fit rounded-lg bg-[#f1f3f7] px-3 py-2 text-sm font-semibold text-[#596276] hover:bg-[#e7eaf0]">Change search</button>
              </div>
              <div className="mt-7 space-y-3">
                {tutorSlots.filter((slot) => slot.date >= tutorStartDate && slot.date <= tutorEndDate).map((slot) => (
                  <div key={`${slot.tutor}-${slot.date}`} className="flex flex-col gap-4 rounded-2xl border border-[#e3e7ef] p-4 transition hover:border-[#cbd4e6] sm:flex-row sm:items-center">
                    <div className="sm:w-[220px]">
                      <p className="text-base font-bold">{slot.tutor}</p>
                      <p className="mt-1 text-sm text-[#667188]">{slot.specialty}</p>
                      <p className="mt-2 text-sm font-semibold text-[#2449d8]">{formatAppointmentDate(slot.date)}</p>
                    </div>
                    <div className="flex flex-1 flex-wrap gap-2">
                      {slot.times.map((time) => {
                        const isSelected = selectedTutor?.tutor === slot.tutor && selectedTutor.date === slot.date && selectedTutor.time === time;
                        return <button key={time} onClick={() => setSelectedTutor({ tutor: slot.tutor, date: slot.date, time })} className={`rounded-lg border px-3 py-2.5 text-sm font-semibold transition ${isSelected ? "border-[#2449d8] bg-[#2449d8] text-white" : "border-[#dce1ea] bg-white text-[#4d5870] hover:border-[#2449d8] hover:text-[#2449d8]"}`}>{formatAppointmentTime(time)}</button>;
                      })}
                    </div>
                  </div>
                ))}
              </div>
              {tutorSlots.filter((slot) => slot.date >= tutorStartDate && slot.date <= tutorEndDate).length === 0 && (
                <div role="status" className="mt-7 rounded-xl border border-[#dce6ff] bg-[#f4f7ff] p-5">
                  <p className="text-base font-semibold text-[#22365f]">No tutor appointments match those dates.</p>
                  <p className="mt-1 text-base leading-6 text-[#53617e]">Change your date range and search again to see more options.</p>
                  <button onClick={() => setStep("dates")} className="mt-4 rounded-lg bg-[#2449d8] px-4 py-2.5 text-sm font-bold text-white">Change dates</button>
                </div>
              )}
              <div className="mt-7 flex items-center justify-between border-t border-[#edf0f5] pt-6">
                <p className="hidden text-sm text-[#6f798d] sm:block">{selectedTutor ? `${formatAppointmentTime(selectedTutor.time)} with ${selectedTutor.tutor}` : "No appointment selected yet"}</p>
                <button disabled={!selectedTutor || isSaving} onClick={bookTutorAppointment} className="ml-auto flex items-center gap-2 rounded-xl bg-[#2449d8] px-6 py-3.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(36,73,216,.2)] disabled:cursor-not-allowed disabled:bg-[#b6bed6] disabled:shadow-none">{isSaving ? "Saving appointment…" : "Book appointment"} {!isSaving && <Icon name="arrow" size={17} />}</button>
              </div>
            </div>
          )}

          {step === "confirmed" && bookingType === "room" && reservation && (
            <div className="mx-auto max-w-[570px] px-6 py-10 text-center md:px-10 md:py-14">
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#e6f6ee] text-[#23865b] ring-8 ring-[#f3faf6]"><Icon name="check" size={30} /></span>
              <p className="mt-8 text-xs font-bold uppercase tracking-[0.15em] text-[#23865b]">Room confirmed</p>
              <h2 className="mt-3 text-3xl font-bold tracking-[-0.04em]">Your tutor room booking is confirmed</h2>
              <p className="mx-auto mt-3 max-w-md text-base leading-6 text-[#626d84]">Your room is reserved. A confirmation email was sent to <strong className="text-[#3f4a61]">{email}</strong>.</p>
              <div className="mt-8 rounded-2xl border border-[#e0e5ed] bg-[#f9fafc] p-6 text-left">
                <div className="flex items-start gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#e9edff] text-[#2449d8]"><Icon name="calendar" size={21} /></span>
                  <div><p className="text-sm font-semibold text-[#707b91]">TUTOR APPOINTMENT</p><p className="mt-1 text-base font-bold leading-6">{formatAppointmentDate(reservation.appointmentDate)} at {formatAppointmentTime(reservation.appointmentTime)}</p>{tutorReservation?.date === reservation.appointmentDate && tutorReservation.time === reservation.appointmentTime && <p className="mt-1 text-base leading-6 text-[#667188]">{tutorReservation.subject} with {tutorReservation.tutor}</p>}</div>
                </div>
                <div className="my-5 h-px bg-[#e3e7ed]" />
                <div className="flex items-start gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#e9edff] text-[#2449d8]"><Icon name="clock" size={21} /></span>
                  <div><p className="text-sm font-semibold text-[#707b91]">RESERVED ROOM</p><p className="mt-1 text-base font-bold">{reservation.time}</p><p className="mt-1 text-base leading-6 text-[#667188]">{reservation.day} · Reserved for 60 minutes</p></div>
                </div>
                <div className="mt-5 border-t border-[#e3e7ed] pt-4 text-sm text-[#667188]">Confirmation reference: <strong className="text-[#34415b]">{reservation.reference}</strong></div>
              </div>
              <button onClick={logOut} className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-[#2449d8] py-3.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(36,73,216,.2)] hover:bg-[#1d3db8]">Done &amp; log out <Icon name="logout" size={17} /></button>
              <button onClick={() => { setSelected(null); setReservation(null); setStep("dates"); }} className="mt-4 text-sm font-semibold text-[#687287] hover:text-[#2449d8]">Reserve another room</button>
            </div>
          )}

          {step === "confirmed" && bookingType === "appointment" && tutorReservation && (
            <div className="mx-auto max-w-[570px] px-6 py-10 text-center md:px-10 md:py-14">
              <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#e6f6ee] text-[#23865b] ring-8 ring-[#f3faf6]"><Icon name="check" size={30} /></span>
              <p className="mt-8 text-xs font-bold uppercase tracking-[0.15em] text-[#23865b]">Appointment confirmed</p>
              <h2 className="mt-3 text-3xl font-bold tracking-[-0.04em]">Your tutor appointment is booked</h2>
              <p className="mx-auto mt-3 max-w-md text-base leading-6 text-[#626d84]">Your appointment is saved. A confirmation email was sent to <strong className="text-[#3f4a61]">{email}</strong>.</p>
              <div className="mt-8 rounded-2xl border border-[#e0e5ed] bg-[#f9fafc] p-6 text-left">
                <div className="flex items-start gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#e9edff] text-[#2449d8]"><Icon name="user" size={21} /></span>
                  <div><p className="text-sm font-semibold text-[#707b91]">TUTOR &amp; SUBJECT</p><p className="mt-1 text-base font-bold">{tutorReservation.tutor}</p><p className="mt-1 text-base leading-6 text-[#667188]">{tutorReservation.subject}</p></div>
                </div>
                <div className="my-5 h-px bg-[#e3e7ed]" />
                <div className="flex items-start gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#e9edff] text-[#2449d8]"><Icon name="calendar" size={21} /></span>
                  <div><p className="text-sm font-semibold text-[#707b91]">APPOINTMENT TIME</p><p className="mt-1 text-base font-bold leading-6">{formatAppointmentDate(tutorReservation.date)} at {formatAppointmentTime(tutorReservation.time)}</p><p className="mt-1 text-base leading-6 text-[#667188]">60-minute tutoring session</p></div>
                </div>
                <div className="mt-5 border-t border-[#e3e7ed] pt-4 text-sm text-[#667188]">Confirmation reference: <strong className="text-[#34415b]">{tutorReservation.reference}</strong></div>
              </div>
              <button onClick={bookRoomForTutorAppointment} className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-[#2449d8] py-3.5 text-sm font-bold text-white shadow-[0_8px_20px_rgba(36,73,216,.2)] hover:bg-[#1d3db8]">Book a room for this appointment <Icon name="arrow" size={17} /></button>
              <div className="mt-4 flex items-center justify-center gap-5">
                <button onClick={() => { setSelectedTutor(null); setTutorReservation(null); setStep("dates"); }} className="text-sm font-semibold text-[#687287] hover:text-[#2449d8]">Book another appointment</button>
                <button onClick={logOut} className="text-sm font-semibold text-[#687287] hover:text-[#2449d8]">Done &amp; log out</button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
