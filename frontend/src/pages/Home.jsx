
import { Link } from "react-router-dom";
import { useState } from "react";
import Exercises from "./Exercises";
import API from "../api";

function Home() {
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });

  const [submitting, setSubmitting] = useState(false);
  const [contactError, setContactError] = useState("");
  const [contactSuccess, setContactSuccess] = useState("");

  function handleContactChange(event) {
    setContactForm({
      ...contactForm,
      [event.target.name]: event.target.value
    });
  }

  async function handleContactSubmit(event) {
    event.preventDefault();

    setSubmitting(true);
    setContactError("");
    setContactSuccess("");

    try {
      const response = await API.post("/contact", contactForm);

      setContactSuccess(response.data.message);

      setContactForm({
        name: "",
        email: "",
        subject: "",
        message: ""
      });
    } catch (error) {
      setContactError(
        error.response?.data?.message ||
        "Unable to send your message. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <section className="hero-section">
        <div className="hero-content">
          <p className="tagline">BUILD YOUR STRENGTH</p>
          <h1>YOUR FITNESS.<br />YOUR <span>JOURNEY.</span></h1>
          <p className="hero-description">
            Train smarter, stay consistent and become stronger
            every day. Your journey to a healthier lifestyle
            starts here.
          </p>
          <Link to="/exercises" className="hero-button">
            EXPLORE EXERCISES
          </Link>
        </div>
      </section>

      <section className="intro-section">
        <p className="tagline">WELCOME TO FLEXFIT</p>
        <h2>STRENGTH BEGINS WITH YOU.</h2>
        <p>
          Whether you are taking your first step into fitness
          or improving your existing routine, FlexFit helps
          you train with purpose and build healthy habits.
        </p>
      </section>

      <section className="home-exercise-section">
        <div className="section-heading">
          <div>
            <p className="tagline">TRAIN YOUR WAY</p>
            <h2>EXPLORE EXERCISES</h2>
          </div>

          <Link to="/exercises" className="text-link">
            VIEW ALL EXERCISES →
          </Link>
        </div>

        <Exercises preview={true} />
      </section>

      <section className="feature-section">
        <div className="feature-content">
          <p className="tagline">A BETTER YOU, EVERY DAY</p>
          <h2>MAKE EVERY WORKOUT COUNT.</h2>
          <p>
            Set your goals, discover new exercises and
            develop a routine that works for you.
            Consistency is the foundation of progress.
          </p>
          <Link to="/exercises" className="outline-button">
            START YOUR JOURNEY
          </Link>
        </div>
      </section>

      <section id="about" className="about-section">
        <p className="tagline">OUR PHILOSOPHY</p>
        <h2>ABOUT FLEXFIT</h2>
        <p>
          FlexFit is your fitness companion for building
          strength, developing healthy habits and tracking
          your fitness journey.
        </p>
      </section>

      <section id="contact" className="contact-section">
        <p className="tagline">WE WOULD LOVE TO HEAR FROM YOU</p>
        <h2>LET'S CONNECT.</h2>
        <p>
          Have a question or suggestion? Get in touch
          with the FlexFit team.
        </p>

        <form
          className="contact-form"
          onSubmit={handleContactSubmit}
        >
          <div>
            <label htmlFor="contact-name">Your Name</label>
            <input
              id="contact-name"
              type="text"
              name="name"
              value={contactForm.name}
              onChange={handleContactChange}
              placeholder="Enter your name"
              maxLength="100"
              required
            />
          </div>

          <div>
            <label htmlFor="contact-email">Email Address</label>
            <input
              id="contact-email"
              type="email"
              name="email"
              value={contactForm.email}
              onChange={handleContactChange}
              placeholder="Enter your email"
              maxLength="255"
              required
            />
          </div>

          <div>
            <label htmlFor="contact-subject">Subject</label>
            <input
              id="contact-subject"
              type="text"
              name="subject"
              value={contactForm.subject}
              onChange={handleContactChange}
              placeholder="What is your message about?"
              maxLength="200"
              required
            />
          </div>

          <div>
            <label htmlFor="contact-message">Message</label>
            <textarea
              id="contact-message"
              name="message"
              value={contactForm.message}
              onChange={handleContactChange}
              placeholder="Write your message here..."
              rows="6"
              maxLength="5000"
              required
            />
          </div>

          {contactError && (
            <p className="contact-error">{contactError}</p>
          )}

          {contactSuccess && (
            <p className="contact-success">{contactSuccess}</p>
          )}

          <button
            type="submit"
            className="outline-button"
            disabled={submitting}
          >
            {submitting ? "SENDING..." : "SEND MESSAGE"}
          </button>
        </form>
      </section>
    </div>
  );
}

export default Home;
