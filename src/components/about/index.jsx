import React from 'react'
import '../../styles/about.scss'
import PortraitImg from '../../static/about/portrait.webp'

const TECHNOLOGIES = [
  'Kubernetes',
  'CI/CD',
  'Terraform',
  'IAM',
  'AWS',
  'Golang',
  'GCP',
  'Bash',
  'Docker',
  'TypeScript',
]

const About = () => {
  return (
    <section id="about" className="section about">
      <div className="page-container">
        <h2 className="section-title">About Me</h2>

        <div className="about__grid">
          <div className="about__body">
            <p>
              Hey there, I&apos;m Gio! I am a Platform Engineer who loves building things and
              learning new technologies.
            </p>
            <p>
              My tech journey started last August 2020, just when the pandemic struck the world. I
              learned how to program, built all sorts of things, and it was awesome.
            </p>
            <p>
              As of today, I&apos;ve grown my experience by working in{' '}
              <a
                href="https://abakadastudios.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-link"
              >
                edtech
              </a>
              ,{' '}
              <a
                href="https://dashlabs.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-link"
              >
                healthtech
              </a>
              , and{' '}
              <a
                href="https://xendit.co"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-link"
              >
                fintech
              </a>{' '}
              companies, 2{' '}
              <a
                href="https://www.ycombinator.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-link"
              >
                Y-Combinator companies
              </a>
              ,{' '}
              <a
                href="https://gdscloyola.org"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-link"
              >
                a student-led developer organization
              </a>
              , and maybe even for you 😉!
            </p>
            <p>
              I hope to continue making an impact through tech by building and learning. Here are
              some technologies I&apos;ve worked with recently:
            </p>

            <ul className="about__skills">
              {TECHNOLOGIES.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>
          </div>

          <figure className="about__figure">
            <img
              src={PortraitImg}
              alt="Gio Divino at the Trevi Fountain in Rome"
              width="720"
              height="960"
              loading="lazy"
              decoding="async"
            />
          </figure>
        </div>
      </div>
    </section>
  )
}

export default About
