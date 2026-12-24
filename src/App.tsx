import { FormEvent, useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";

const AMAZON_URL =
  "https://www.amazon.com/SEC-Trivia-Book-Southeastern-institutions/dp/B0HP71QNFS";

const questions = [
  {
    question: "In what year was the first SEC Championship Game played?",
    choices: ["1989", "1992", "1996", "2001"],
    answer: 1,
  },
  {
    question: "The annual “Iron Bowl” is played between which two schools?",
    choices: [
      "Alabama & Auburn",
      "Georgia & Florida",
      "Ole Miss & Mississippi State",
      "Texas & Texas A&M",
    ],
    answer: 0,
  },
  {
    question: "Which two universities officially joined the SEC in 2024?",
    choices: [
      "Clemson & Florida State",
      "Oklahoma & Texas",
      "Miami & Louisville",
      "Houston & Baylor",
    ],
    answer: 1,
  },
  {
    question:
      "Which city is the traditional host of the Georgia–Florida rivalry game?",
    choices: ["Atlanta", "Nashville", "Jacksonville", "Birmingham"],
    answer: 2,
  },
];

type QuizQuestion = {
  question: string;
  choices: string[];
  answer: number;
};

function shuffleQuestion(q: QuizQuestion): QuizQuestion {
  const order = q.choices.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return {
    question: q.question,
    choices: order.map((i) => q.choices[i]),
    answer: order.findIndex((i) => i === q.answer),
  };
}

// Reshuffled once per page load so answer positions differ every visit.
const quizSet = questions.map(shuffleQuestion);

const schools = [
  ["AL", "Alabama"],
  ["AR", "Arkansas"],
  ["AU", "Auburn"],
  ["FL", "Florida"],
  ["GA", "Georgia"],
  ["KY", "Kentucky"],
  ["LS", "LSU"],
  ["MS", "Mississippi State"],
  ["MU", "Missouri"],
  ["OK", "Oklahoma"],
  ["OM", "Ole Miss"],
  ["SC", "South Carolina"],
  ["TN", "Tennessee"],
  ["TX", "Texas"],
  ["AM", "Texas A&M"],
  ["VU", "Vanderbilt"],
];

const topics = [
  {
    number: "01",
    title: "Legendary Rivalries",
    copy: "From the Iron Bowl to the Red River Rivalry—know the stories behind the stakes.",
  },
  {
    number: "02",
    title: "Championship History",
    copy: "Dynasties, title runs, upset wins, and the moments that shaped the conference.",
  },
  {
    number: "03",
    title: "Icons of the Game",
    copy: "The coaches, players, and personalities who became part of SEC folklore.",
  },
  {
    number: "04",
    title: "Campus Traditions",
    copy: "Fight songs, mascots, game-day rituals, and the pride unique to every school.",
  },
];

const previews = [
  {
    kicker: "Rivalries",
    title: "",
    color: "#f4b942",
    question:
      "Besides Matthew McConaughey, what Texas alum starred in the movie Dazed and Confused?",
  },
];

function Quiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const finished = step === quizSet.length;
  const score = answers.reduce(
    (total, answer, index) =>
      total + Number(answer === quizSet[index].answer),
    0,
  );

  const answer = (choice: number) => {
    if (selected !== null) return;
    setSelected(choice);
    window.setTimeout(() => {
      setAnswers((current) => [...current, choice]);
      setSelected(null);
      setStep((current) => current + 1);
    }, 800);
  };

  const restart = () => {
    setAnswers([]);
    setStep(0);
    setCopied(false);
  };

  const share = async () => {
    const text = `I scored ${score}/${quizSet.length} on the SEC Trivia challenge. Think you can beat me?`;
    if (navigator.share) {
      await navigator.share({
        title: "SEC Trivia Challenge",
        text,
        url: window.location.href,
      });
      return;
    }
    await navigator.clipboard.writeText(`${text} ${window.location.href}`);
    setCopied(true);
  };

  return (
    <div className="quiz-card">
      {!finished ? (
        <>
          <div className="quiz-meta">
            <span>
              Question {step + 1} of {quizSet.length}
            </span>
            <span>{Math.round((step / quizSet.length) * 100)}% complete</span>
          </div>
          <div className="progress-track">
            <span style={{ width: `${(step / quizSet.length) * 100}%` }} />
          </div>
          <h3>{quizSet[step].question}</h3>
          <div className="answer-grid">
            {quizSet[step].choices.map((choice, index) => {
              const isSelected = selected === index;
              const isCorrectAnswer = quizSet[step].answer === index;
              const showCorrect = selected !== null && isCorrectAnswer;
              const showWrong = isSelected && !isCorrectAnswer;
              const className = showWrong
                ? "wrong"
                : showCorrect
                  ? "correct"
                  : isSelected
                    ? "selected"
                    : "";
              return (
                <button
                  key={choice}
                  onClick={() => answer(index)}
                  disabled={selected !== null}
                  className={className}
                >
                  <span>{String.fromCharCode(65 + index)}</span>
                  {choice}
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <div className="result">
          <p className="eyebrow">Final score</p>
          <div className="score">
            {score}
            <span>/{quizSet.length}</span>
          </div>
          <h3>
            {score === 4
              ? "Certified SEC superfan."
              : score >= 2
                ? "You know your Saturdays."
                : "Time to hit the film room."}
          </h3>
          <p>The full book has hundreds more questions waiting for you.</p>
          <div className="result-actions">
            <a
              className="button button-gold"
              href={AMAZON_URL}
              target="_blank"
              rel="noreferrer"
            >
              Get the full book <span>↗</span>
            </a>
            <button className="button button-outline-light" onClick={share}>
              {copied ? "Link copied" : "Share score"}
            </button>
          </div>
          <button className="restart" onClick={restart}>
            Play again
          </button>
        </div>
      )}
    </div>
  );
}

function App() {
  const [preview, setPreview] = useState(0);
  const [subscribed, setSubscribed] = useState(false);
  const [openSchool, setOpenSchool] = useState<number | null>(null);
  const [schoolFeedback, setSchoolFeedback] = useState<{
    correct: boolean;
    index: number;
  } | null>(null);

  // Generate dynamic SEO title based on active section
  const getSEOTitle = () => {
    return "The SEC Trivia Book - Test Your Knowledge of College Football";
  };

  const schoolQuestions: Record<
    string,
    { question: string; choices: string[]; answer: number }
  > = {
    TX: {
      question:
        "Besides Matthew McConaughey, what Texas alum starred in the movie Dazed and Confused?",
      choices: [
        "Jennifer Aniston",
        "Renée Zellweger",
        "Jenna Elfman",
        "Milla Jovovich",
      ],
      answer: 1,
    },
    AL: {
      question:
        "Bear Bryant played at Alabama during the coaching tenure of what Notre Dame graduate, who played for the Irish under Knute Rockne?",
      choices: ["Frank Thomas", "Paul Bryant", "Shug Peacock", "Wallace Wade"],
      answer: 0,
    },
    AR: {
      question:
        "What U.S. President was in attendance when Arkansas won the basketball national championship in 1994?",
      choices: [
        "Ronald Reagan",
        "Bill Clinton",
        "Jimmy Carter",
        "George H.W. Bush",
      ],
      answer: 1,
    },
    AU: {
      question:
        "What former Auburn baseball star is enshrined in both the Atlanta Braves and Oakland A's hall of fames?",
      choices: ["Tim Raines", "Bobby Cox", "Chipper Jones", "Tim Hudson"],
      answer: 3,
    },
    FL: {
      question:
        "Currently the third-leading scorer in SEC history, what former Gator won two NBA titles with the Houston Rockets?",
      choices: [
        "Alonzo Mourning",
        "Ronnie Williams",
        "Vernon Maxwell",
        "Nick Anderson",
      ],
      answer: 2,
    },
    GA: {
      question:
        "What American Idol and Wheel of Fortune host attended UGA before moving to Hollywood?",
      choices: [
        "Ryan Seacrest",
        "Harry Connick Jr.",
        "Cady Huffman",
        "Carson Daly",
      ],
      answer: 0,
    },
    KY: {
      question:
        "What former Kentucky legend is one of only 13 people to have played in both the NBA and MLB?",
      choices: [
        "Anthony Davis",
        "Dwyane Wade",
        "Cotton Nash",
        "Marques Tootoo",
      ],
      answer: 2,
    },
    LS: {
      question:
        "What former LSU men's basketball star leads the NCAA in most points scored in a career?",
      choices: ["Cedric Cebally", "Eric Paschall", "Michael Jordan", "Pete Maravich"],
      answer: 3,
    },
    MS: {
      question:
        "What former Bulldog All-American baseball player went on to manage five MLB teams to 1,727 wins?",
      choices: ["Chris Stratton", "John Gibbons", "Buck Showalter", "Bob Melvin"],
      answer: 2,
    },
    MU: {
      question:
        "What famous Missouri graduate starred in mainstream Hollywood productions such as Mad Men, Richard Jewell, Million Dollar Arm and The Town?",
      choices: ["Jon Hamm", "Charlie Day", "Josh Brolin", "Elden Henson"],
      answer: 0,
    },
    OK: {
      question:
        "What former Arkansas football player led the Sooners to three national championships?",
      choices: ["Steve Spurrier", "Barry Switzer", "Bobby Bowden", "Jim Wesseling"],
      answer: 1,
    },
    OM: {
      question:
        "What Ole Miss alum won both a Nobel Prize and Pulitzer Prize for literature?",
      choices: [
        "Robert Penn Warren",
        "John Kennedy Toole",
        "Studs Terkel",
        "William Faulkner",
      ],
      answer: 3,
    },
    SC: {
      question:
        "What Gamecock head coach is the only person to have won the Naismith Award as both a player and a coach?",
      choices: ["Dawn Staley", "Kim Mulkey", "Mick Cronin", "Tad McPherson"],
      answer: 0,
    },
    TN: {
      question:
        "What legendary coach, who played football for Robert Neyland at Tennessee, eventually won two SEC titles at Georgia Tech?",
      choices: [
        "Sherrill Jones",
        "Phil Fulmer",
        "Bobby Dodd",
        "Franky Schembechler",
      ],
      answer: 2,
    },
    AM: {
      question:
        "What Aggie legend won four World Series rings and the AL Rookie of the Year award in the MLB?",
      choices: ["Roger Clemens", "Chuck Knoblauch", "J.T. Snow", "Shawn Kilgore"],
      answer: 1,
    },
    VU: {
      question:
        "What Vandy alum won three NBA titles with Michael Jordan and the Chicago Bulls in the 90s?",
      choices: ["Frank Davis", "Luke Kornet", "Damian Jones", "Will Perdue"],
      answer: 3,
    },
  };

  // Reshuffled once per page load; stable for the session.
  const [shuffledSchoolQuestions] = useState(() =>
    Object.fromEntries(
      Object.entries(schoolQuestions).map(([key, q]) => [
        key,
        shuffleQuestion(q),
      ]),
    ),
  );

  useEffect(() => {
    const revealItems = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );

    if (!("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    document.documentElement.classList.add("motion-ready");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -45px" },
    );

    revealItems.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  const subscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubscribed(true);
    event.currentTarget.reset();
  };

  return (
    <>
      <Helmet>
        <title>{getSEOTitle()}</title>
        <meta
          name="description"
          content="Hundreds of trivia questions about the Southeastern Conference. Test your knowledge of rivalries, championships, legends, and traditions from all 16 SEC schools."
        />
        <meta property="og:title" content="The SEC Trivia Book" />
        <meta
          property="og:description"
          content="Test your knowledge of the SEC with hundreds of trivia questions about rivalries, championships, and traditions."
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://skybluemedia.us/" />
        <meta
          property="og:image"
          content="https://skybluemedia.us/sky-blue-media-logo.png"
        />
      </Helmet>

      <div className="site-shell">
        <header className="topbar">
          <a
            className="wordmark-logo"
            href="#top"
            aria-label="Sky Blue Media home"
          >
            <img src="/sky-blue-media-logo.png" alt="Sky Blue Media" />
          </a>
          <nav aria-label="Main navigation">
            <a href="#inside">Inside the book</a>
            <a href="#schools">All 16 schools</a>
            <a href="#contact">Contact</a>
          </nav>
          <a
            className="nav-buy"
            href={AMAZON_URL}
            target="_blank"
            rel="noreferrer"
          >
            Order now <span>↗</span>
          </a>
        </header>

        <main id="top">
          <section className="hero">
            <div className="hero-copy hero-enter">
              <p className="eyebrow">
                <span /> For fans of the Southeastern Conference
              </p>
              <h1>
                Think you know
                <br />
                the SEC? <em>Prove it.</em>
              </h1>
              <p className="hero-intro">
                Hundreds of questions. Sixteen fanbases. One book made for the
                loudest, proudest conference in college sports.
              </p>
              <div className="hero-actions">
                <a
                  className="button button-gold"
                  href={AMAZON_URL}
                  target="_blank"
                  rel="noreferrer"
                >
                  Buy now on Amazon <span>↗</span>
                </a>
                <a className="button button-outline" href="#quiz">
                  Try a sample quiz <span>↓</span>
                </a>
              </div>
              <div className="highlights">
                <div>
                  <strong>140</strong>
                  <span>pages of trivia</span>
                </div>
                <div>
                  <strong>16</strong>
                  <span>schools covered</span>
                </div>
                <div>
                  <strong>100%</strong>
                  <span>tailgate ready</span>
                </div>
              </div>
            </div>
            <div
              className="hero-visual hero-enter hero-enter-late"
              aria-label="The SEC Trivia Book"
            >
              <div className="sun-ring ring-one" />
              <div className="sun-ring ring-two" />
              <div className="book-shadow" />
              <div className="book">
                <div className="book-pages" />
                <img
                  src="/sec-trivia-cover.avif"
                  alt="Cover of The SEC Trivia Book"
                />
              </div>
              <div className="book-sticker">
                NEW
                <br />
                <span>2026</span>
              </div>
            </div>
          </section>

          <div className="ticker" aria-hidden="true">
            <div>
              RIVALRIES <i>•</i> CHAMPIONSHIPS <i>•</i> TRADITIONS <i>•</i>{" "}
              LEGENDS <i>•</i> GAME DAY <i>•</i> RIVALRIES <i>•</i>{" "}
              CHAMPIONSHIPS <i>•</i> TRADITIONS <i>•</i> LEGENDS <i>•</i> GAME
              DAY
            </div>
          </div>

          <section className="quiz-section" id="quiz">
            <div className="section-heading light" data-reveal>
              <div>
                <p className="eyebrow">
                  <span /> Test your knowledge
                </p>
                <h2>
                  Four questions.
                  <br />
                  No timeouts.
                </h2>
              </div>
              <p>
                Think you can run the table? Take this quick warm-up before you
                face the full book.
              </p>
            </div>
            <div data-reveal>
              <Quiz />
            </div>
          </section>

          <section className="inside-section" id="inside">
            <div className="section-heading" data-reveal>
              <div>
                <p className="eyebrow">
                  <span /> What’s inside
                </p>
                <h2>
                  Every page brings
                  <br />
                  the <em>heat.</em>
                </h2>
              </div>
              <p>
                Built for quick rounds and long debates, with questions that
                travel across decades, campuses, and every corner of the
                conference.
              </p>
            </div>
            <div className="topic-grid" data-reveal>
              {topics.map((topic) => (
                <article key={topic.number}>
                  <span className="topic-number">{topic.number}</span>
                  <div
                    className={`topic-art art-${topic.number}`}
                    aria-hidden="true"
                  >
                    <span>SEC</span>
                  </div>
                  <h3>{topic.title}</h3>
                  <p>{topic.copy}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="preview-section">
            <div className="preview-copy" data-reveal>
              <p className="eyebrow">
                <span /> Look inside
              </p>
              <h2>
                Open to any page.
                <br />
                Start a rivalry.
              </h2>
              <p>
                Each chapter mixes fast facts, multiple choice, and
                stump-your-friends questions—designed for passing around.
              </p>
            </div>
            <div className="preview-stage" data-reveal>
              <div
                className="spread"
                style={
                  { "--accent": previews[preview].color } as React.CSSProperties
                }
              >
                <div className="page page-left">
                  <span className="page-label">{previews[preview].kicker}</span>
                  <h3>{previews[preview].title}</h3>
                  <div className="fact-number">
                    {preview === 0
                      ? "Famous Fans and Alumni"
                      : preview === 1
                        ? "16"
                        : "1935"}
                  </div>
                  <p>
                    {preview === 0
                      ? ""
                      : preview === 1
                        ? "Do you know all the famous fans from your school?"
                        : "the year the first Heisman was awarded"}
                  </p>
                  <span className="page-no">18</span>
                </div>
                <div className="page page-right">
                  <span className="small-rule">QUICK FIRE</span>
                  <h4>{previews[preview].question}</h4>
                  {[
                    "A  Jennifer Aniston",
                    "B  Renée Zellweger",
                    "C  Jenna Elfman",
                    "D  Milla Jovovich",
                  ].map((item) => (
                    <div className="fake-answer" key={item}>
                      {item}
                    </div>
                  ))}
                  <span className="page-no">19</span>
                </div>
              </div>
            </div>
          </section>

          <section className="schools-section" id="schools">
            <div className="section-heading" data-reveal>
              <div>
                <p className="eyebrow">
                  <span /> All fanbases welcome
                </p>
                <h2>
                  Sixteen schools.
                  <br />
                  One conference.
                </h2>
              </div>
              <p>
                No matter your colors, your campus gets its moment. Every
                current SEC member is represented.
              </p>
            </div>
            <div className="school-grid" data-reveal>
              {schools.map(([abbr, name], index) => {
                const q = schoolQuestions[abbr];
                return (
                  <div
                    className="school"
                    key={name}
                    onClick={() => setOpenSchool(index)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && setOpenSchool(index)}
                  >
                    <span className={`school-badge school-${index % 4}`}>
                      {abbr}
                    </span>
                    <strong>{name}</strong>
                    <span className="school-arrow">↗</span>
                  </div>
                );
              })}
            </div>
          </section>

          {openSchool !== null && (
            <div
              className="school-popup-overlay"
              onClick={() => {
                setOpenSchool(null);
                setSchoolFeedback(null);
              }}
            >
              <div
                className="school-popup"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  className="school-popup-close"
                  onClick={() => {
                    setOpenSchool(null);
                    setSchoolFeedback(null);
                  }}
                >
                  ✕
                </button>
                <strong>
                  {schools[openSchool][0]} — {schools[openSchool][1]}
                </strong>
                <h3>
                  {shuffledSchoolQuestions[schools[openSchool][0]].question}
                </h3>
                <div className="school-popup-answers">
                  {shuffledSchoolQuestions[schools[openSchool][0]].choices.map(
                    (choice, i) => {
                      const isCorrect =
                        i === shuffledSchoolQuestions[schools[openSchool][0]]
                          .answer;
                      const isSelected = schoolFeedback?.index === i;
                      const showSuccess = isSelected && isCorrect;
                      const showError = isSelected && !isCorrect;

                      return (
                        <button
                          key={i}
                          className={`school-popup-answer ${showSuccess ? "correct" : showError ? "wrong" : ""}`}
                          disabled={schoolFeedback?.correct}
                          onClick={() => {
                            setSchoolFeedback({ correct: isCorrect, index: i });
                          }}
                        >
                          <span>{String.fromCharCode(65 + i)}</span> {choice}
                        </button>
                      );
                    },
                  )}
                </div>
                {schoolFeedback && (
                  <div
                    className={`school-popup-feedback ${schoolFeedback.correct ? "success" : "error"}`}
                  >
                    {schoolFeedback.correct
                      ? "Correct! 🎉 That's impressive knowledge."
                      : "Not quite — try another answer."}
                  </div>
                )}
              </div>
            </div>
          )}

          <section className="gift-section">
            <div className="gift-visual" data-reveal>
              <div className="field-lines" />
              <img src="/sec-trivia-cover.avif" alt="" />
              <div className="gift-card">
                FOR: THE BIGGEST FAN YOU KNOW
                <br />
                <span>FROM: YOUR FAVORITE RIVAL</span>
              </div>
            </div>
            <div className="gift-copy" data-reveal>
              <p className="eyebrow">
                <span /> Give better bragging rights
              </p>
              <h2>
                The gift that gets
                <br />
                the whole table <em>talking.</em>
              </h2>
              <p>
                Bring it to the tailgate, pass it around on the road trip, or
                wrap it for the fan who already has every jersey.
              </p>
              <ul>
                <li>
                  <span>01</span> A ready-made tailgate game
                </li>
                <li>
                  <span>02</span> Perfect for dads, grads, and alumni
                </li>
                <li>
                  <span>03</span> Pocket-sized bragging rights
                </li>
              </ul>
              <a
                className="button button-dark"
                href={AMAZON_URL}
                target="_blank"
                rel="noreferrer"
              >
                Send one to a fan <span>↗</span>
              </a>
            </div>
          </section>

          <section className="newsletter">
            <div className="publisher" data-reveal>
              <img src="/sky-blue-media-logo.png" alt="Sky Blue Media" />
              <div>
                <p className="eyebrow">
                  <span /> About the publisher
                </p>
                <h2>
                  Sports stories.
                  <br />
                  Made to be shared.
                </h2>
                <p>
                  Sky Blue Media creates books that connect fans, spark
                  conversations, and keep the best stories in sports alive.
                </p>
              </div>
            </div>
            <div className="signup" data-reveal>
              <p className="eyebrow">The College Trivia Books series</p>
              <h3>Be first in line for the next release.</h3>
              <form onSubmit={subscribe}>
                <label className="sr-only" htmlFor="email">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="Your email address"
                />
                <button type="submit">
                  {subscribed ? "You’re on the list" : "Keep me posted"}{" "}
                  <span>→</span>
                </button>
              </form>
              <small>
                No spam. Just new books, smart questions, and occasional
                bragging rights.
              </small>
            </div>
          </section>

          <section className="contact-section" id="contact">
            <div className="contact-content" data-reveal>
              <p className="eyebrow">
                <span /> Get in touch
              </p>
              <h2>
                Have questions?
                <br />
                We'd love to <em>hear from you.</em>
              </h2>
              <p>
                Whether you're a bookstore looking to stock our titles, a fan
                with a trivia suggestion, or just want to say hello—drop us a
                line.
              </p>
              <a
                className="button button-gold"
                href="mailto:Stebla@skybluemedia2026.com"
              >
                Email us <span>→</span>
              </a>
              <p className="contact-email">
                <strong>Stebla@skybluemedia2026.com</strong>
              </p>
            </div>
          </section>

          <div className="contact-separator" data-reveal>
            <div className="separator-line" />
          </div>
        </main>

        <footer>
          <div className="footer-title footer-title-brand">SKY BLUE MEDIA</div>
          <div className="footer-bottom">
            <span>© 2026 Sky Blue Media</span>
            <span>For fans, by fans.</span>
            <a href={AMAZON_URL} target="_blank" rel="noreferrer">
              Amazon ↗
            </a>
          </div>
        </footer>

        <div className="mobile-cta">
          <div>
            <small>The SEC Trivia Book</small>
            <strong>Available on Amazon</strong>
          </div>
          <a href={AMAZON_URL} target="_blank" rel="noreferrer">
            Order now ↗
          </a>
        </div>
      </div>
    </>
  );
}

export default App;
