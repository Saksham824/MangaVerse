import { Link } from 'react-router-dom'
import './StaticPages.css'

export default function Contact() {
  return (
    <div className="content-page contact-page">
      <section className="content-hero contact-hero">
        <span className="content-eyebrow"><span /> WE’RE HERE TO HELP</span>
        <h1>Let’s talk <span>stories.</span></h1>
        <p>
          Questions, ideas, or feedback? We want to make MangaVerse a better
          place for readers.
        </p>
        <div className="contact-orb" aria-hidden="true">✉</div>
      </section>

      <section className="contact-layout">
        <div className="contact-message">
          <span className="content-kicker">GET IN TOUCH</span>
          <h2>Your feedback helps shape what comes next.</h2>
          <p>
            We’re still setting up a public support inbox. We haven’t connected
            a message form yet, so we won’t pretend a message was sent.
          </p>
          <div className="contact-inbox-status">
            <span className="contact-status-icon" aria-hidden="true">✦</span>
            <span>
              <strong>Support inbox coming soon</strong>
              <small>We’ll add a direct contact channel here once it’s configured.</small>
            </span>
          </div>
        </div>

        <aside className="contact-help-card">
          <span className="contact-help-label">IN THE MEANTIME</span>
          <h3>Keep your reading moving.</h3>
          <p>Explore new titles or check in on the stories you’ve saved.</p>
          <Link to="/#trending">Browse trending <span aria-hidden="true">↗</span></Link>
          <Link to="/library">Open your library <span aria-hidden="true">↗</span></Link>
          <Link to="/about">More about MangaVerse <span aria-hidden="true">↗</span></Link>
        </aside>
      </section>
    </div>
  )
}
