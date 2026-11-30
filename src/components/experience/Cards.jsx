import React from 'react'

const Cards = ({ company, panelId, tabId }) => {
  return (
    <div
      className="experience__panel"
      role="tabpanel"
      id={panelId}
      aria-labelledby={tabId}
    >
      {company.card.map((role, index) => (
        <article className="experience__role" key={`${role.title}-${index}`}>
          <h3 className="experience__role-title">
            {role.title}{' '}
            <span className="experience__at">@</span>{' '}
            <a
              href={company.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-link"
            >
              {company.short_name}
            </a>
          </h3>
          <p className="experience__date">{role.date}</p>
          <p className="experience__desc">{role.desc}</p>
        </article>
      ))}
    </div>
  )
}

export default Cards
