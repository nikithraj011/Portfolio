import { useCallback, useEffect, useState } from "react";
import { Loader2, Mail, MailOpen, Trash2 } from "lucide-react";
import { api } from "../api.js";
import { useToast } from "../context/ToastContext.jsx";

export default function ContactManager() {
  const notify = useToast();
  const [items, setItems] = useState(null);
  const [openId, setOpenId] = useState(null);

  const load = useCallback(() => {
    api("/manage/contacts").then((d) => setItems(d.items)).catch((e) => { notify(e.message, "error"); setItems([]); });
  }, [notify]);
  useEffect(load, [load]);

  const mark = async (m, is_read) => {
    try { await api(`/manage/contacts/${m.id}/read`, { method: "PUT", json: { is_read } }); load(); }
    catch (e) { notify(e.message, "error"); }
  };
  const toggle = (m) => {
    setOpenId(openId === m.id ? null : m.id);
    if (!m.is_read) mark(m, true);
  };
  const remove = async (m) => {
    if (!window.confirm("Delete this message?")) return;
    try { await api(`/manage/contacts/${m.id}`, { method: "DELETE" }); notify("Message deleted."); load(); }
    catch (e) { notify(e.message, "error"); }
  };

  return (
    <div>
      <div className="page-head"><div><h1>Messages</h1><p className="muted">Sent from the contact form on your site.</p></div></div>
      {items === null ? <Loader2 className="spin" /> : items.length === 0 ? <div className="card empty"><p>No messages yet.</p></div> : (
        <div className="stack">
          {items.map((m) => (
            <article key={m.id} className={`card msg ${m.is_read ? "" : "unread"}`}>
              <button className="msg-head" onClick={() => toggle(m)} aria-expanded={openId === m.id}>
                {m.is_read ? <MailOpen size={18} /> : <Mail size={18} />}
                <span className="msg-subject">{m.subject}</span>
                <span className="muted small">{m.name} · {new Date(m.created_at).toLocaleString()}</span>
              </button>
              {openId === m.id && (
                <div className="msg-body">
                  <p className="small"><strong>From:</strong> {m.name} &lt;<a href={`mailto:${m.email}`}>{m.email}</a>&gt;</p>
                  <p className="prose-text">{m.message}</p>
                  <div className="btn-row">
                    <a className="btn btn-sm" href={`mailto:${m.email}?subject=${encodeURIComponent("Re: " + m.subject)}`}>Reply</a>
                    <button className="btn btn-sm btn-ghost" onClick={() => mark(m, !m.is_read)}>Mark as {m.is_read ? "unread" : "read"}</button>
                    <button className="btn btn-sm btn-ghost danger" onClick={() => remove(m)}><Trash2 size={15} /> Delete</button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
