import { useEffect, useRef, useState } from "react";
import "./App.css";
import "./extras.css"; // keep AFTER App.css
import "./retro.css"; // retro arcade theme, keep LAST
import Intro from "./components/Intro";
import RetroField from "./components/RetroField";
import SkillOrbit from "./components/SkillOrbit";
import PixelQuest from "./components/PixelQuest";

// used = where the skill appears in your work ("" = nothing shown; fill it in)
const skills = [
  {
    category: "PROGRAMMING",
    items: [
      { name: "Java", used: "Android Attendance Management · DHEE Coding Lab training" },
      { name: "Python", used: "AI Smart Interview System" },
      { name: "JavaScript", used: "Enterprise AI Agent · iSpark internship" },
      { name: "SQL", used: "DHEE Coding Lab · databases" },
    ],
  },
  {
    category: "FRONTEND",
    items: [
      { name: "HTML", used: "Enterprise AI Agent · iSpark internship" },
      { name: "CSS", used: "Enterprise AI Agent · iSpark internship" },
      { name: "React.js", used: "This portfolio website" },
    ],
  },
  {
    category: "DATABASE",
    items: [
      { name: "MySQL", used: "DHEE Coding Lab · databases" },
      { name: "SQLite", used: "Android Attendance Management" },
    ],
  },
  {
    category: "TOOLS & CLOUD",
    items: [
      { name: "Git", used: "" },
      { name: "GitHub", used: "" },
      { name: "VS Code", used: "" },
      { name: "AWS", used: "AWS Cloud Computing certification · BIT" },
    ],
  },
];

// Put the images in  public/certificates/  (jpg or png) and match the file names here.
// url = link for the "VIEW CERTIFICATE" button (leave "" to hide the button).
const certificates = [
  {
    type: "CERTIFICATION",
    title: "Prompt Engineering and Programming with OpenAI",
    issuer: "Columbia+",
    image: `${import.meta.env.BASE_URL}certificates/openai-columbia.jpg`,
    url: "https://drive.google.com/file/d/1uYIwrtYq7tn107kIfdrOSnXSwYLZEnkA/view?usp=drive_link",
  },
  {
    type: "CERTIFICATION",
    title: "AWS Cloud Computing and Stacking",
    issuer: "BIT",
    image: `${import.meta.env.BASE_URL}certificates/aws-bit.jpg`,
    url: "https://drive.google.com/file/d/1n4QRY1o6OJuFy-TJ1Orb1HcUCAp2gKBf/view?usp=drive_link",
  },
  {
    type: "INTERNSHIP",
    title: "AI Automation Engineer Intern",
    issuer: "iSpark Learning Solutions",
    image: `${import.meta.env.BASE_URL}certificates/ispark-internship.jpg`,
    url: "https://drive.google.com/file/d/14Xzapg_Q01NH2swGoRfbt-SV4ZcKijRk/view?usp=drive_link",
  },
];

const projects = [
  {
    number: "01",
    name: "AI Smart Interview System",
    description:
      "An AI-powered interview system using computer vision and machine learning concepts to support an intelligent interview experience.",
    tech: ["Python", "OpenCV", "CNN"],
  },
  {
    number: "02",
    name: "Android Attendance Management",
    description:
      "An Android application designed to manage attendance records and maintain student information using a database.",
    tech: ["Java", "Android Studio", "SQLite"],
  },
  {
    number: "03",
    name: "Enterprise AI Agent",
    description:
      "Frontend tools for an agent, including dashboard, chat, memory, analytics and settings modules.",
    tech: ["HTML", "CSS", "JavaScript", "Flask", "Ollama"],
  },
  {
    number: "04",
    name: "QueueTix",
    description:
      "A ticket booking app with a virtual waiting room: visitors join a line and are let in at a controlled rate, then hold a seat for five minutes before confirming, so two people can never book the same seat.",
    tech: ["Java", "Spring Boot", "PostgreSQL", "Redis", "React", "Docker"],
    link: "https://github.com/MrPrajwalke/queuetix",
  },
];

function App() {
  const [ready, setReady] = useState(false);
  const [cardOpen, setCardOpen] = useState(false);
  const [certOpen, setCertOpen] = useState(null); // index of the certificate being viewed
  const profileRef = useRef(null);

  // Close the contact card on outside click or Escape
  useEffect(() => {
    if (!cardOpen) return;

    const onPointer = (e) => {
      if (!profileRef.current?.contains(e.target)) setCardOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setCardOpen(false);
    };

    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [cardOpen]);

  // Close the certificate viewer with Escape
  useEffect(() => {
    if (certOpen === null) return;
    const onKey = (e) => {
      if (e.key === "Escape") setCertOpen(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [certOpen]);

  return (
    <main className={`universe ${ready ? "ready" : ""}`}>
      <Intro onOpen={() => setReady(true)} />

      {/* Interactive background */}
      <RetroField />

      {/* Navigation */}
      <header className="topbar">
        <nav className="main-navigation">
          <a href="#about">ABOUT</a>
          <a href="#skills">SKILLS</a>
          <a href="#experience">EXPERIENCE</a>
          <a href="#projects">PROJECTS</a>
          <a href="#education">EDUCATION</a>
          <a href="#certificates">CERTIFICATES</a>
          <a href="#contact">CONTACT</a>
        </nav>

        {/* Profile circle + contact card */}
        <div className="profile" ref={profileRef}>
          <button
            type="button"
            className="profile-btn"
            aria-label="How to contact me"
            aria-expanded={cardOpen}
            onClick={() => setCardOpen((o) => !o)}
          >
            P
          </button>

          {cardOpen && (
            <div className="profile-card" role="dialog" aria-label="Contact card">
              <span className="eyebrow">GET IN TOUCH</span>
              <h3>Prajwal K E</h3>
              <p>Java Full Stack Developer Trainee</p>

              <a href="mailto:mrprajwalke@gmail.com">
                <small>EMAIL</small>
                mrprajwalke@gmail.com
              </a>
              <a
                href="https://www.linkedin.com/in/prajwal-k-e"
                target="_blank"
                rel="noreferrer"
              >
                <small>LINKEDIN</small>
                /in/prajwal-k-e
              </a>
              <a
                href="https://github.com/MrPrajwalke"
                target="_blank"
                rel="noreferrer"
              >
                <small>GITHUB</small>
                MrPrajwalke
              </a>
            </div>
          )}
        </div>
      </header>

      {/* Hero */}
      <section className="portfolio-hero" id="home">
        <div className="hero-content">
          <p className="eyebrow">INFORMATION SCIENCE · DEVELOPER</p>

          <h1>
            PRAJWAL
            <br />
            <span>K E.</span>
          </h1>

          <p className="hero-description">
            Exploring the intersection of code, creativity and technology.
            Building meaningful digital experiences, one line at a time.
          </p>

          <div className="hero-actions">
            <a href="#projects" className="explore-button">
              EXPLORE MY WORK ↗
            </a>
            <a href="#contact" className="secondary-button">
              GET IN TOUCH
            </a>
          </div>

          <div className="hero-meta">
            <span>JAVA DEVELOPER</span>
            <span>·</span>
            <span>FRONTEND ENTHUSIAST</span>
            <span>·</span>
            <span>FRONTEND DEVELOPMENT</span>
          </div>
        </div>

        <a href="#about" className="scroll-indicator">
          SCROLL TO EXPLORE ↓
        </a>
      </section>

      {/* About */}
      <section className="portfolio-section" id="about">
        <div className="section-heading">
          <span>01 / ABOUT ME</span>
          <h2>
            Building ideas
            <br />
            into <span>reality.</span>
          </h2>
        </div>

        <div className="about-layout">
          <div className="about-main">
            <p className="large-copy">
              I'm Prajwal K E, an Information Science and Engineering graduate
              passionate about software development and technology.
            </p>

            <p>
              My interests include Java development, frontend engineering,
              database management. I enjoy understanding how
              applications work behind the scenes and building interfaces that
              make technology easier to use.
            </p>

            <p>
              I believe in continuous learning, practical problem-solving and
              turning concepts into working applications.
            </p>
          </div>

          <div className="about-stats">
            <div className="stat-card">
              <strong>8.07</strong>
              <span>ACADEMIC CGPA</span>
            </div>

            <div className="stat-card">
              <strong>04</strong>
              <span>PROJECTS</span>
            </div>

            <div className="stat-card">
              <strong>2026</strong>
              <span>GRADUATION YEAR</span>
            </div>
          </div>
        </div>
      </section>

      {/* Skills */}
      <section className="portfolio-section" id="skills">
        <div className="section-heading">
          <span>02 / TECHNICAL ARSENAL</span>
          <h2>
            My technology <span>stack.</span>
          </h2>
          <p>Tools and technologies I use to build and explore.</p>
        </div>

        <SkillOrbit skills={skills} />
      </section>

      {/* Experience */}
      <section className="portfolio-section" id="experience">
        <div className="section-heading">
          <span>03 / PROFESSIONAL JOURNEY</span>
          <h2>
            Experience & <span>growth.</span>
          </h2>
        </div>

        <div className="experience-list">
          <article className="experience-card">
            <div className="experience-date">JUL 2026 — PRESENT</div>

            <div>
              <span className="experience-type">TRAINING</span>
              <h3>Java Full Stack Developer Trainee</h3>
              <h4>DHEE Coding Lab · Bengaluru</h4>

              <p>
                Developing practical skills in Java, object-oriented
                programming, databases and full-stack application development.
              </p>
            </div>
          </article>

          <article className="experience-card">
            <div className="experience-date">FEB 2026 — MAY 2026</div>

            <div>
              <span className="experience-type">INTERNSHIP</span>
              <h3>AI Automation Engineer Intern</h3>
              <h4>iSpark Learning Solutions</h4>

              <p>
                Contributed to the frontend development of an enterprise AI
                agent, working on Dashboard, AI Chat, Memory, Analytics and
                Settings modules.
              </p>

              <div className="project-tags">
                <small>Flask</small>
                <small>Ollama</small>
                <small>HTML</small>
                <small>CSS</small>
                <small>JavaScript</small>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Projects */}
      <section className="portfolio-section" id="projects">
        <div className="section-heading">
          <span>04 / SELECTED WORK</span>
          <h2>
            Things I've <span>built.</span>
          </h2>
          <p>A collection of projects from my development journey.</p>
        </div>

        <div className="projects-grid">
          {projects.map((project) => (
            <article className="project-card" key={project.number}>
              <div className="project-top">
                <span>PROJECT / {project.number}</span>
                {project.link ? (
                  <a
                    href={project.link}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${project.name} source code on GitHub`}
                  >
                    ↗
                  </a>
                ) : (
                  <span>↗</span>
                )}
              </div>

              <div className={`project-graphic graphic-${project.number}`}>
                {project.number === "01" && (
                  <div className="neural-visual">
                    <span>AI</span>
                    <i />
                    <i />
                    <i />
                    <i />
                  </div>
                )}

                {project.number === "02" && (
                  <div className="mobile-visual">
                    <div className="mobile-screen">
                      <span>ATTENDANCE</span>
                      <strong>92%</strong>
                      <div />
                      <div />
                      <div />
                    </div>
                  </div>
                )}

                {project.number === "04" && (
                  <div className="queue-visual">
                    <div className="queue-top">
                      <span>WAITING ROOM</span>
                      <strong>POS 128</strong>
                    </div>

                    <div className="queue-seats">
                      {[
                        "taken", "", "", "taken", "", "", "held", "",
                        "", "taken", "", "", "", "taken", "", "",
                        "", "", "held", "", "taken", "", "", "",
                      ].map((state, i) => (
                        <i key={i} className={state} />
                      ))}
                    </div>

                    <div className="queue-bar">
                      <em />
                    </div>

                    <div className="queue-note">SEAT B7 HELD · 04:52 LEFT</div>
                  </div>
                )}

                {project.number === "03" && (
                  <div className="dashboard-visual">
                    <div className="dashboard-top">AI SYSTEM / ONLINE</div>

                    <div className="dashboard-content">
                      <span />
                      <span />
                      <span />
                    </div>

                    <div className="dashboard-bottom" />
                  </div>
                )}
              </div>

              <h3>{project.name}</h3>
              <p>{project.description}</p>

              <div className="project-tags">
                {project.tech.map((technology) => (
                  <small key={technology}>{technology}</small>
                ))}
              </div>

              {project.link && (
                <a
                  className="project-link"
                  href={project.link}
                  target="_blank"
                  rel="noreferrer"
                >
                  VIEW CODE &gt;&gt;
                </a>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* Education */}
      <section className="portfolio-section" id="education">
        <div className="section-heading">
          <span>05 / ACADEMIC BACKGROUND</span>
          <h2>
            Knowledge is a <span>journey.</span>
          </h2>
        </div>

        <div className="education-grid">
          <article className="education-card">
            <span>2022 — 2026</span>
            <h3>B.E. Information Science & Engineering</h3>
            <p>Bangalore Institute of Technology</p>
            <strong>CGPA: 8.07</strong>
          </article>

          <article className="education-card">
            <span>2020 — 2022</span>
            <h3>Pre-University Education</h3>
            <p>Sri Maruthi PU College</p>
            <strong>92%</strong>
          </article>
        </div>
      </section>

      {/* Certificates */}
      <section className="portfolio-section" id="certificates">
        <div className="section-heading">
          <span>06 / CERTIFICATES</span>
          <h2>
            Learning, <span>certified.</span>
          </h2>
          <p>Click a picture to preview it, or use the button to open the certificate.</p>
        </div>

        <div className="cert-grid">
          {certificates.map((cert, i) => (
            <article className="cert-card" key={cert.title}>
              {/* click the picture for a full-size preview */}
              <button
                type="button"
                className="cert-frame"
                aria-label={`Preview ${cert.title} certificate`}
                onClick={() => setCertOpen(i)}
              >
                <img
                  src={cert.image}
                  alt={`${cert.title} certificate`}
                  onError={(e) => (e.currentTarget.style.display = "none")}
                />
              </button>

              <span className="card-index">{cert.type}</span>
              <h3>{cert.title}</h3>
              <p>{cert.issuer}</p>

              {/* separate button: opens the certificate's own page */}
              {cert.url && (
                <a
                  href={cert.url}
                  target="_blank"
                  rel="noreferrer"
                  className="explore-button cert-link"
                >
                  VIEW CERTIFICATE ↗
                </a>
              )}
            </article>
          ))}
        </div>
      </section>

      {/* Leadership */}
      <section className="portfolio-section" id="leadership">
        <div className="section-heading">
          <span>07 / BEYOND CODE</span>
          <h2>
            Leadership & <span>community.</span>
          </h2>
        </div>

        <div className="skills-grid">
          <article className="skill-card">
            <span className="card-index">01</span>
            <h3>Creative Team Lead</h3>
            <p>TEDxBIT</p>
            <p>
              Contributed to creative direction and collaborative event
              activities.
            </p>
          </article>

          <article className="skill-card">
            <span className="card-index">02</span>
            <h3>Junior Manager</h3>
            <p>IGTE Department · AIESEC</p>
            <p>
              Participated in team coordination and organizational activities.
            </p>
          </article>
        </div>
      </section>

      {/* Contact */}
      <section className="portfolio-section contact-section" id="contact">
        <div className="section-heading">
          <span>08 / TRANSMISSION</span>
          <h2>
            Let's create
            <br />
            something <span>great.</span>
          </h2>
        </div>

        <p className="large-copy">
          Have an opportunity, project or interesting idea? Let's connect and
          make it happen.
        </p>

        <a href="mailto:mrprajwalke@gmail.com" className="explore-button">
          SEND ME AN EMAIL ↗
        </a>

        <div className="social-links">
          <a
            href="https://github.com/MrPrajwalke"
            target="_blank"
            rel="noreferrer"
          >
            GITHUB ↗
          </a>

          <a
            href="https://www.linkedin.com/in/prajwal-k-e"
            target="_blank"
            rel="noreferrer"
          >
            LINKEDIN ↗
          </a>

          <a href="mailto:mrprajwalke@gmail.com">EMAIL ↗</a>
        </div>
      </section>

      {/* Corner button: opens the pixel game */}
      <PixelQuest />

      {/* Footer */}
      <footer className="footer">
        <span>DESIGNED & BUILT BY PRAJWAL K E</span>
        <a href="#home">BACK TO TOP ↑</a>
        <span>ONE UNIVERSE. MANY POSSIBILITIES.</span>
      </footer>

      {/* Full-size certificate viewer */}
      {certOpen !== null && (
        <div
          className="cert-view"
          role="dialog"
          aria-label="Certificate"
          onClick={() => setCertOpen(null)}
        >
          <figure onClick={(e) => e.stopPropagation()}>
            <img
              src={certificates[certOpen].image}
              alt={`${certificates[certOpen].title} certificate`}
            />
            <figcaption>
              {certificates[certOpen].title} · {certificates[certOpen].issuer}
            </figcaption>
          </figure>
          <button
            type="button"
            className="cert-close"
            aria-label="Close certificate"
            onClick={() => setCertOpen(null)}
          >
            ✕
          </button>
        </div>
      )}
    </main>
  );
}

export default App;
