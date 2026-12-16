import Reveal from "./Reveal.jsx";

export default function SectionHeading({ title, sub }) {
  return (
    <Reveal className="section-heading">
      <h2>{title}</h2>
      {sub && <p>{sub}</p>}
    </Reveal>
  );
}
