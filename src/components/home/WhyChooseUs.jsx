import "./WhyChooseUs.css";

const features = [
  {
    icon: "✦",
    title: "Discover Amazing Events",
    description:
      "Explore a variety of events across music, sports, technology, business, arts and more.",
    color: "purple",
  },
  {
    icon: "🎟",
    title: "Easy Ticket Booking",
    description:
      "Choose your preferred event, select your tickets and complete your booking with a simple process.",
    color: "cyan",
  },
  {
    icon: "♡",
    title: "Save Your Favorites",
    description:
      "Save the events you love and easily find them whenever you want to book.",
    color: "pink",
  },
  {
    icon: "🔐",
    title: "Secure User Access",
    description:
      "Role-based access and JWT authentication help protect customer, organizer and admin accounts.",
    color: "purple",
  },
  {
    icon: "📧",
    title: "Booking Notifications",
    description:
      "Stay informed with booking updates and confirmation email notifications.",
    color: "cyan",
  },
  {
    icon: "📊",
    title: "Powerful Management",
    description:
      "Organizers and administrators can manage events, bookings and financial information from their dashboards.",
    color: "pink",
  },
];

function WhyChooseUs() {
  return (
    <section className="why-choose-section" id="why-choose-us">
      <div className="why-choose-container">
        {/* SECTION HEADING */}
        <div className="why-choose-heading">
          <span className="why-choose-tag">THE EVENTSPHERE ADVANTAGE</span>

          <h2>
            Why Choose <span>EventSphere?</span>
          </h2>

          <p>
            Everything you need to discover events, manage bookings and enjoy
            memorable experiences in one place.
          </p>
        </div>

        {/* FEATURES GRID */}
        <div className="why-choose-grid">
          {features.map((feature, index) => (
            <article
              className="why-feature-card"
              key={feature.title}
              style={{ "--feature-index": index }}
            >
              <div className={`why-feature-icon ${feature.color}`}>
                {feature.icon}
              </div>

              <h3>{feature.title}</h3>

              <p>{feature.description}</p>

              <div className="why-feature-decoration" />
            </article>
          ))}
        </div>

        {/* BOTTOM MESSAGE */}
        <div className="why-choose-bottom">
          <div className="why-bottom-line" />

          <p>Your events. Your experiences. Your EventSphere.</p>

          <div className="why-bottom-line" />
        </div>
      </div>
    </section>
  );
}

export default WhyChooseUs;
