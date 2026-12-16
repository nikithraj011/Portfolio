import SingletonEditor from "./SingletonEditor.jsx";

const fields = [
  { name: "description", label: "Personal introduction and professional background", type: "textarea", rows: 8 },
  { name: "career_objective", label: "Career objective (include short-term and long-term goals)", type: "textarea", rows: 5 },
  { name: "interests", label: "Technical and professional interests", type: "textarea", rows: 3, help: "Separate with commas or new lines. They appear as tags." },
];

export default function AboutEditor() {
  return <SingletonEditor title="About" endpoint="about" fields={fields} />;
}
