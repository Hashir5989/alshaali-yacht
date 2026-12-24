import Image from "next/image";

const EVENTS = [
  {
    image: "/media/alshaali-showcase/event-collage/showcase-01.jpg",
    eyebrow: "Latest Event",
    title: "A night on the water",
    copy: "A closer look at Al Shaali Marine in the heart of the UAE marine community.",
  },
  {
    image: "/media/alshaali-showcase/event-collage/showcase-02.jpg",
    eyebrow: "On Display",
    title: "Glory at the marina",
    copy: "Performance, presence and refined craft brought together at the docks.",
  },
  {
    image: "/media/alshaali-showcase/event-collage/showcase-03.jpg",
    eyebrow: "Inside the Stand",
    title: "Designed for conversation",
    copy: "Meet the people and ideas shaping the next chapter of Arabian marine design.",
  },
];

export default function LatestEventsSection() {
  return (
    <section className="lp-events" aria-labelledby="latest-events-title">
      <div className="lp-events__inner">
        <div className="lp-events__heading">
          <p className="lp-events__eyebrow">Latest events</p>
          <h2 id="latest-events-title">From the waterline</h2>
          <p>Stories, launches and moments from the Al Shaali Marine world.</p>
        </div>

        <div className="lp-events__grid">
          {EVENTS.map((event) => (
            <article className="lp-events__card" key={event.title}>
              <div className="lp-events__image">
                <Image src={event.image} alt={event.title} fill sizes="(max-width: 900px) 100vw, 33vw" />
              </div>
              <div className="lp-events__body">
                <p className="lp-events__card-eyebrow">{event.eyebrow}</p>
                <h3>{event.title}</h3>
                <p>{event.copy}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
