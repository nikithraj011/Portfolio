import { useCallback, useEffect, useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { api } from "../api.js";
import { useToast } from "../context/ToastContext.jsx";
import Modal from "../components/Modal.jsx";
import FormFields, { toFormData, useFormState } from "./FormFields.jsx";

function EditForm({ fields, item, endpoint, noun, onDone, onCancel }) {
  const notify = useToast();
  const { values, setValues, files, setFiles } = useFormState(fields, item);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api(item ? `/manage/${endpoint}/${item.id}` : `/manage/${endpoint}`, {
        method: item ? "PUT" : "POST",
        body: toFormData(fields, values, files),
      });
      notify(item ? `${noun} updated.` : `${noun} added.`);
      onDone();
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <FormFields fields={fields} values={values} setValues={setValues} files={files} setFiles={setFiles} item={item} />
      <div className="btn-row end">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button className="btn" disabled={busy}>{busy && <Loader2 size={16} className="spin" />} Save {noun.toLowerCase()}</button>
      </div>
    </form>
  );
}

export default function CrudManager({ title, noun, endpoint, fields, columns, intro }) {
  const notify = useToast();
  const [items, setItems] = useState(null);
  const [editing, setEditing] = useState(undefined); // undefined = closed, null = new, object = edit

  const load = useCallback(() => {
    api(`/manage/${endpoint}`).then((d) => setItems(d.items)).catch((e) => { notify(e.message, "error"); setItems([]); });
  }, [endpoint, notify]);
  useEffect(load, [load]);

  const remove = async (item) => {
    if (!window.confirm(`Delete this ${noun.toLowerCase()}? This cannot be undone.`)) return;
    try {
      await api(`/manage/${endpoint}/${item.id}`, { method: "DELETE" });
      notify(`${noun} deleted.`);
      load();
    } catch (e) { notify(e.message, "error"); }
  };

  return (
    <div>
      <div className="page-head">
        <div><h1>{title}</h1>{intro && <p className="muted">{intro}</p>}</div>
        <button className="btn" onClick={() => setEditing(null)}><Plus size={18} /> Add {noun.toLowerCase()}</button>
      </div>

      {items === null ? <Loader2 className="spin" /> : items.length === 0 ? (
        <div className="empty card"><p>No {title.toLowerCase()} yet.</p><button className="btn" onClick={() => setEditing(null)}>Add your first {noun.toLowerCase()}</button></div>
      ) : (
        <div className="table-wrap card">
          <table>
            <thead><tr>{columns.map((c) => <th key={c.key}>{c.label}</th>)}<th className="actions-col">Actions</th></tr></thead>
            <tbody>
              {items.map((it) => (
                <tr key={it.id}>
                  {columns.map((c) => <td key={c.key}>{c.render ? c.render(it) : it[c.key] ?? "—"}</td>)}
                  <td className="actions-col">
                    <button className="icon-btn" aria-label={`Edit ${noun}`} onClick={() => setEditing(it)}><Pencil size={17} /></button>
                    <button className="icon-btn danger" aria-label={`Delete ${noun}`} onClick={() => remove(it)}><Trash2 size={17} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing !== undefined && (
        <Modal title={editing ? `Edit ${noun.toLowerCase()}` : `Add ${noun.toLowerCase()}`} wide onClose={() => setEditing(undefined)}>
          <EditForm fields={fields} item={editing} endpoint={endpoint} noun={noun}
            onCancel={() => setEditing(undefined)} onDone={() => { setEditing(undefined); load(); }} />
        </Modal>
      )}
    </div>
  );
}
