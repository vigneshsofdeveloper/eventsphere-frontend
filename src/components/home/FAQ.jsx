import { useState } from "react";
import "./FAQ.css";

const faqs = [
  {
    question: "How can I book an event ticket?",
    answer:
      "Browse the available events, select the event you like, choose the number of tickets and continue through the booking and payment process. You can view your booking details from your dashboard.",
  },
  {
    question: "How can I view my bookings?",
    answer:
      "Log in to your EventSphere account and open your dashboard. Navigate to My Bookings to see your booking history, ticket quantities and booking statuses.",
  },
  {
    question: "Can I cancel my booking?",
    answer:
      "Booking cancellation depends on the booking status and the cancellation rules supported by the platform. Check your booking details or contact the platform administrator for assistance.",
  },
  {
    question: "How do I receive booking confirmation?",
    answer:
      "After a successful payment, your booking status is updated and a confirmation email is sent when the email service is available. You can also check your booking status in your dashboard.",
  },
  {
    question: "How can I become an event organizer?",
    answer:
      "Contact the EventSphere administrator to request organizer access. Once your organizer role is assigned, you can manage your events and view their bookings and financial information.",
  },
  {
    question: "What happens if my payment fails?",
    answer:
      "If a payment attempt fails, your booking is marked as cancelled in the current booking flow. You can return to the events page and make a new booking.",
  },
];

function FAQ() {
  const [activeIndex, setActiveIndex] = useState(0);

  const toggleFAQ = (index) => {
    setActiveIndex((current) => (current === index ? null : index));
  };

  return (
    <section className="faq-section" id="faq">
      <div className="faq-container">
        {/* HEADING */}
        <div className="faq-heading">
          <span className="faq-tag">NEED SOME HELP?</span>

          <h2>
            Frequently Asked <span>Questions</span>
          </h2>

          <p>
            Find answers to common questions about discovering events, booking
            tickets and managing your EventSphere account.
          </p>
        </div>

        {/* FAQ LIST */}
        <div className="faq-list">
          {faqs.map((faq, index) => {
            const isOpen = activeIndex === index;

            return (
              <article
                className={`faq-item ${isOpen ? "active" : ""}`}
                key={faq.question}
              >
                <button
                  type="button"
                  className="faq-question"
                  onClick={() => toggleFAQ(index)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${index}`}
                  id={`faq-question-${index}`}
                >
                  <span className="faq-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className="faq-question-text">{faq.question}</span>

                  <span className="faq-toggle" aria-hidden="true">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>

                <div
                  className="faq-answer-wrapper"
                  id={`faq-answer-${index}`}
                  role="region"
                  aria-labelledby={`faq-question-${index}`}
                  hidden={!isOpen}
                >
                  <p>{faq.answer}</p>
                </div>
              </article>
            );
          })}
        </div>

        {/* BOTTOM MESSAGE */}
        <div className="faq-bottom">
          <span>Still have questions?</span>
          <p>
            We're here to help you make your next event experience memorable.
          </p>
        </div>
      </div>
    </section>
  );
}

export default FAQ;
