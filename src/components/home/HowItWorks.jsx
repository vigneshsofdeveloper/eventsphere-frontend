import "./HowItWorks.css";

const steps = [
  {
    number: "01",
    icon: "⌕",
    title: "Discover Events",
    description:
      "Explore exciting events across music, sports, technology, business and more. Find experiences that match your interests.",
  },
  {
    number: "02",
    icon: "🎟",
    title: "Book Your Tickets",
    description:
      "Choose your favourite event, select the number of tickets and complete your booking through our simple booking process.",
  },
  {
    number: "03",
    icon: "✦",
    title: "Enjoy the Experience",
    description:
      "Get ready for an unforgettable experience. Keep your booking details handy and enjoy every moment of your event.",
  },
];

function HowItWorks() {
  return (
    <section className="how-it-works-section" id="how-it-works">
      <div className="how-it-works-container">
        <div className="how-it-works-heading">
          <span className="how-it-works-tag">SIMPLE. QUICK. MEMORABLE.</span>

          <h2>
            How <span>EventSphere</span> Works
          </h2>

          <p>
            Your next unforgettable experience is just three simple steps away.
          </p>
        </div>

        <div className="how-it-works-grid">
          {steps.map((step, index) => (
            <div className="how-step-card" key={step.number}>
              <div className="how-step-top">
                <span className="how-step-number">{step.number}</span>

                <div className={`how-step-icon step-icon-${index + 1}`}>
                  {step.icon}
                </div>
              </div>

              <div className="how-step-content">
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>

              <div className="how-step-bottom">
                <span>STEP {step.number}</span>
                <span className="how-step-line"></span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
