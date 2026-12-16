import {
  Atom, Braces, Brain, Clock, Code2, Database, Github, Globe, Instagram, Layers, Lightbulb, Link2,
  Linkedin, Mail, MessageSquare, Palette, RefreshCw, Server, Twitter, Users, Youtube, Facebook, Zap, Wrench,
} from "lucide-react";

const SOCIAL = [
  ["github", Github], ["linkedin", Linkedin], ["mail", Mail], ["twitter", Twitter], ["x", Twitter],
  ["instagram", Instagram], ["facebook", Facebook], ["youtube", Youtube],
];

export function SocialIcon({ platform = "", size = 20 }) {
  const p = platform.toLowerCase();
  const hit = SOCIAL.find(([k]) => p === k || p.includes(k));
  const Icon = hit ? hit[1] : Link2;
  return <Icon size={size} aria-hidden="true" />;
}

const SKILLS = [
  ["python", Code2], ["mysql", Database], ["sql", Database], ["html", Globe], ["css", Palette],
  ["javascript", Braces], ["react", Atom], ["flask", Server], ["communic", MessageSquare],
  ["team", Users], ["problem", Lightbulb], ["time", Clock], ["analy", Brain], ["adapt", RefreshCw],
  ["quick", Zap], ["learn", Zap],
];

export function SkillIcon({ name = "", category = "", size = 22 }) {
  const n = name.toLowerCase();
  const hit = SKILLS.find(([k]) => n.includes(k));
  const Icon = hit ? hit[1] : category.toLowerCase().includes("soft") ? Users : n ? Layers : Wrench;
  return <Icon size={size} aria-hidden="true" />;
}
