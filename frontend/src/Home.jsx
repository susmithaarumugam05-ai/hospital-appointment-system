import { Link } from "react-router-dom";
import Logo from "./Logo";

const services = [
  { icon: "📅", title: "Easy booking", text: "Choose your doctor, date and time in a few clicks." },
  { icon: "🔄", title: "Flexible changes", text: "Reschedule or cancel your appointment anytime." },
  { icon: "📝", title: "Doctor's notes", text: "See the notes your doctor leaves after your visit." },
  { icon: "🔒", title: "Secure accounts", text: "Passwords are encrypted and logins are protected." },
];

const steps = [
  { n: "1", title: "Create an account", text: "Register as a patient in less than a minute." },
  { n: "2", title: "Pick a slot", text: "Select a doctor and an available time slot." },
  { n: "3", title: "Visit the doctor", text: "Show up at your time. No waiting in queues." },
];

export default function Home() {
  const loggedIn = !!localStorage.getItem("token");

  return (
    <div className="home">
      <header className="home-nav">
        <div className="home-brand">
          <Logo size={30} /> City Hospital
        </div>
        <div className="home-nav-links">
          {loggedIn ? (
            <Link className="btn-link btn-light" to="/dashboard">Go to dashboard</Link>
          ) : (
            <>
              <Link className="btn-link btn-ghost" to="/login">Login</Link>
              <Link className="btn-link btn-light" to="/register">Register</Link>
            </>
          )}
        </div>
      </header>

      <section className="hero">
        <h1>Book your doctor appointment online</h1>
        <p>
          Skip the queue. Find a doctor, pick a time that suits you and manage
          your appointments from one place.
        </p>
        <div className="hero-actions">
          <Link className="btn-link btn-light" to={loggedIn ? "/dashboard" : "/register"}>
            {loggedIn ? "Go to dashboard" : "Get started"}
          </Link>
          {!loggedIn && (
            <Link className="btn-link btn-ghost" to="/login">I already have an account</Link>
          )}
        </div>
      </section>

      <section className="home-section">
        <h2>Why choose us</h2>
        <div className="card-grid">
          {services.map((s) => (
            <div className="info-card" key={s.title}>
              <div className="info-icon">{s.icon}</div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="home-section alt">
        <h2>How it works</h2>
        <div className="card-grid three">
          {steps.map((s) => (
            <div className="info-card" key={s.n}>
              <div className="step-number">{s.n}</div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="home-footer">
        <div className="home-brand">
          <Logo size={24} /> City Hospital
        </div>
        <p>A demo hospital appointment booking system built with React, Flask and MySQL.</p>
      </footer>
    </div>
  );
}