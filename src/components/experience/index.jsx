import React, { useState } from 'react'
import '../../styles/experience.scss'
import { Companies } from './ExperienceObjects.js'
import Cards from './Cards'

const Experience = () => {
  const [activeIndex, setActiveIndex] = useState(0)
  const activeCompany = Companies[activeIndex]

  return (
    <section id="experience" className="section experience">
      <div className="page-container">
        <h2 className="section-title">Experience</h2>

        <div className="experience__layout">
          <div
            className="experience__tabs"
            role="tablist"
            aria-label="Companies"
          >
            {Companies.map((company, index) => {
              const isSelected = activeIndex === index
              return (
                <button
                  key={company.company}
                  type="button"
                  role="tab"
                  id={`exp-tab-${index}`}
                  aria-selected={isSelected}
                  aria-controls={`exp-panel-${index}`}
                  className={`experience__tab${isSelected ? ' is-selected' : ''}`}
                  onClick={() => setActiveIndex(index)}
                >
                  {company.company}
                </button>
              )
            })}
          </div>

          <Cards
            company={activeCompany}
            panelId={`exp-panel-${activeIndex}`}
            tabId={`exp-tab-${activeIndex}`}
          />
        </div>
      </div>
    </section>
  )
}

export default Experience
