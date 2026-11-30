import React from 'react'
import '../../styles/landing.scss'
import HeroVisual from './HeroVisual'

const Landing = () => {
  return (
    <section id="landing" className="landing">
      <div className="page-container landing__grid">
        <div className="landing__copy">
          <p className="landing__greeting">Hi, my name is</p>
          <h1 className="landing__name">Gio Divino.</h1>
          <p className="landing__tagline">I make Software Delivery a breeze.</p>
          <p className="landing__desc">
            I am a Manila-based Platform Engineer with a fascination for the bigger picture.
            Currently, I love seeing how things connect, and how bits and pieces make up a whole
            system. I strongly believe tech should be used to make our lives easier, and this is
            the impact I aim to make as an engineer.
          </p>
          <div className="landing__actions">
            <a href="#contact" className="btn btn-primary">
              Get in touch
            </a>
            <a href="#projects" className="btn btn-secondary">
              View projects
            </a>
          </div>
        </div>

        <div className="landing__visual">
          <HeroVisual />
        </div>
      </div>
    </section>
  )
}

export default Landing
