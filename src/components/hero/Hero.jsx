import "./Hero.css";

function Hero() {
  const handleExploreEvents = () => {
    const eventsSection = document.getElementById("events");

    if (eventsSection) {
      eventsSection.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const handleLearnMore = () => {
    const eventsSection = document.getElementById("events");

    if (eventsSection) {
      eventsSection.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  return (
    <section className="hero-section" id="home">
      <div className="hero-content">
        <span className="hero-tag">✦ YOUR NEXT EXPERIENCE STARTS HERE</span>

        <h1>
          Discover Events.
          <br />
          <span>Experience More.</span>
        </h1>

        <p>
          Find exciting events, connect with people, and create unforgettable
          memories. Your next great experience is just one click away.
        </p>

        <div className="hero-buttons">
          <button
            className="primary-btn"
            type="button"
            onClick={handleExploreEvents}
          >
            Explore Events →
          </button>

          <button
            className="secondary-btn"
            type="button"
            onClick={handleLearnMore}
          >
            Learn More
          </button>
        </div>

        <div className="hero-stats">
          <div>
            <h3>500+</h3>
            <span>Events</span>
          </div>

          <div>
            <h3>10K+</h3>
            <span>Attendees</span>
          </div>

          <div>
            <h3>50+</h3>
            <span>Organizers</span>
          </div>
        </div>
      </div>

      <div className="hero-visual">
        <div className="hero-glow" />

        <div className="floating-card card-one">
          <div>
            <strong>Music Festivals</strong>
            <small>Feel the rhythm</small>
          </div>
        </div>

        <div className="floating-card card-two">
          <div>
            <strong>Tech Conferences</strong>
            <small>Explore innovation</small>
          </div>
        </div>

        <div className="hero-center">
          <h2>Make</h2>
          <h2>Memories.</h2>
          <p>Live the experience</p>
        </div>

        <div className="floating-card card-three">
          <div>
            <strong>Creative Events</strong>
            <small>Inspire yourself</small>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
