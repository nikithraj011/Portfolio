import SingletonEditor from "./SingletonEditor.jsx";

const fields = [
  { name: "full_name", label: "Full name" },
  { name: "profile_image", label: "Profile photograph", type: "file", accept: ".png,.jpg,.jpeg,.webp", help: "PNG, JPG or WebP, up to 5 MB." },
  { name: "professional_title", label: "Professional titles", type: "textarea", rows: 4,
    help: "One per line. They rotate on the home page, e.g. Python Developer, Web Developer." },
  { name: "introduction", label: "Introduction", type: "textarea", rows: 5 },
  { name: "email", label: "Email address", type: "email" },
  { name: "phone", label: "Phone number" },
  { name: "location", label: "Location" },
];

export default function ProfileEditor() {
  return <SingletonEditor title="Profile" intro="Shown in the hero section, contact section and footer." endpoint="profile" fields={fields} />;
}
