import React from 'react'
import '../../styles/projects.scss'
import PavImg from '../../static/projects/pavilion.webp'
import DeanImg from '../../static/projects/dean.webp'
import SusImg from '../../static/projects/startup-summit.webp'

const PROJECTS = [
  {
    title: 'Pavilion',
    description:
      "Pavilion is an events management platform for University Organizations. It is the place to go to experience the University's org culture.",
    statusNote: 'Website coming soon.',
    image: PavImg,
    imageAlt: 'Pavilion events management platform homepage preview',
    width: 822,
    height: 720,
    lightBackdrop: false,
    links: [
      { label: 'GitHub', href: 'https://github.com/gdsc-loyola/pavilion' },
    ],
  },
  {
    title: 'DEAN',
    description:
      'DEAN is a Facebook chatbot that scrapes articles online, built to help students without Wi-Fi connections adapt to the online learning setting.',
    image: DeanImg,
    imageAlt: 'DEAN detective chatbot mascot illustration',
    width: 960,
    height: 720,
    lightBackdrop: true,
    links: [
      { label: 'GitHub', href: 'https://github.com/gdsc-loyola/DEAN-the-google-chatbot' },
      { label: 'Facebook Page', href: 'https://www.facebook.com/dean.gdscloyola' },
    ],
  },
  {
    title: 'Startup Summit',
    description:
      'Startup Summit was a 3-day online tech conference held in April 2021, connecting students and startups to collaborate on impactful technology.',
    image: SusImg,
    imageAlt: 'Startup Summit 2021 conference website preview',
    width: 924,
    height: 720,
    lightBackdrop: false,
    links: [
      { label: 'GitHub', href: 'https://github.com/BYTE-ADMU/startup-summit' },
      { label: 'Website', href: 'https://startup-summit-83da6.firebaseapp.com/' },
    ],
  },
]

const ExternalIcon = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M6.5 3.5H3.5V12.5H12.5V9.5M9.5 3.5H12.5V6.5M12.5 3.5L7.5 8.5"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const Projects = () => {
  return (
    <section id="projects" className="section projects">
      <div className="page-container">
        <h2 className="section-title">Projects</h2>

        <div className="projects__list">
          {PROJECTS.map((project) => (
            <article className="project-row" key={project.title}>
              <div className="project-row__content">
                <h3 className="project-row__title">{project.title}</h3>
                <p className="project-row__desc">
                  {project.description}
                  {project.statusNote && (
                    <span className="project-row__note"> {project.statusNote}</span>
                  )}
                </p>
                <div className="project-row__links">
                  {project.links.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-row__link"
                    >
                      <span>{link.label}</span>
                      <ExternalIcon />
                    </a>
                  ))}
                </div>
              </div>

              <div
                className={`project-row__media${
                  project.lightBackdrop ? ' project-row__media--light' : ''
                }`}
              >
                <img
                  src={project.image}
                  alt={project.imageAlt}
                  width={project.width}
                  height={project.height}
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </article>
          ))}
        </div>

        <div className="projects__more">
          <p className="projects__more-text">
            Want to explore more work? Browse all repositories on GitHub.
          </p>
          <a
            href="https://github.com/GDivino"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
          >
            View GitHub
          </a>
        </div>
      </div>
    </section>
  )
}

export default Projects
