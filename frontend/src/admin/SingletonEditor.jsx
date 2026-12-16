import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { api } from "../api.js";
import { useToast } from "../context/ToastContext.jsx";
import FormFields, { toFormData, useFormState } from "./FormFields.jsx";

function Form({ fields, item, endpoint, onSaved }) {
  const notify = useToast();
  const { values, setValues, files, setFiles } = useFormState(fields, item);
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const d = await api(`/manage/${endpoint}`, { method: "PUT", body: toFormData(fields, values, files) });
      notify("Changes saved. The public site is updated.");
      setFiles({});
      onSaved(d.item);
    } catch (err) { notify(err.message, "error"); }
    finally { setBusy(false); }
  };
  return (
    <form className="card pad" onSubmit={submit}>
      {item.profile_image_url && <img className="avatar-preview" src={item.profile_image_url} alt="Current profile" />}
      <FormFields fields={fields} values={values} setValues={setValues} files={files} setFiles={setFiles} item={item} />
      <div className="btn-row end"><button className="btn" disabled={busy}>{busy && <Loader2 size={16} className="spin" />} Save changes</button></div>
    </form>
  );
}

export default function SingletonEditor({ title, intro, endpoint, fields }) {
  const [item, setItem] = useState(null);
  const notify = useToast();
  useEffect(() => {
    api(`/manage/${endpoint}`).then((d) => setItem(d.item)).catch((e) => notify(e.message, "error"));
  }, [endpoint, notify]);
  return (
    <div>
      <div className="page-head"><div><h1>{title}</h1>{intro && <p className="muted">{intro}</p>}</div></div>
      {item ? <Form key={JSON.stringify(item)} fields={fields} item={item} endpoint={endpoint} onSaved={setItem} /> : <Loader2 className="spin" />}
    </div>
  );
}
