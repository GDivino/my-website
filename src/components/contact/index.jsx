import React from 'react'
import '../../styles/contact.scss'

const Contact = () => {
  return (
    <section id="contact" className="section contact">
      <div className="page-container contact__grid">
        <div className="contact__intro">
          <h2 className="section-title">Contact Me</h2>
          <p className="contact__lead">
            I offer DevOps engineering services. Let me know if you want to collaborate on
            something!
          </p>
          <p className="contact__note">
            Reach out regarding job opportunities, infrastructure or platform work, or a simple
            coffee chat. Send me an email through the form and I&apos;ll get back to you.
          </p>
        </div>

        <form
          action="https://formsubmit.co/77dad057a76794f5a701327436e6e08f"
          method="POST"
          className="contact-form"
        >
          <h3 className="contact-form__title">Let&apos;s get in touch</h3>

          <div className="contact-form__row">
            <div className="contact-form__field">
              <label htmlFor="contact-email">Email</label>
              <input
                id="contact-email"
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="contact-form__field">
              <label htmlFor="contact-name">Name</label>
              <input
                id="contact-name"
                type="text"
                name="name"
                autoComplete="name"
                placeholder="Your name"
                required
              />
            </div>
          </div>

          <div className="contact-form__field">
            <label htmlFor="contact-subject">Subject</label>
            <input
              id="contact-subject"
              type="text"
              name="subject"
              placeholder="What are we working on?"
            />
          </div>

          <div className="contact-form__field">
            <label htmlFor="contact-message">Message</label>
            <textarea
              id="contact-message"
              name="message"
              rows={6}
              placeholder="Tell me about your project or opportunity..."
              required
            />
          </div>

          <div className="contact-form__actions">
            <button type="submit" className="btn btn-primary">
              Send message
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}

export default Contact
