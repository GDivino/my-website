import React from 'react'
import Navigation from './navigation'
import Landing from './landing'
import About from './about'
import Experience from './experience'
import Projects from './projects'
import Contact from './contact'

const App = () => {
  return (
    <div className="app">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <Navigation />
      <main id="main-content">
        <Landing />
        <About />
        <Experience />
        <Projects />
        <Contact />
      </main>
      <footer className="site-footer">
        <div className="page-container site-footer__inner">
          <span>Gio Divino, Manila</span>
          <div className="site-footer__links">
            <a
              href="https://github.com/GDivino"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            <a href="#landing">Back to top</a>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
