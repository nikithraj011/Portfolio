import { useState } from "react";

/** Field definition: { name, label, type, required, options, suggestions, help, accept, rows, full } */
export function initialValues(fields, item) {
  const v = {};
  fields.forEach((f) => { if (f.type !== "file") v[f.name] = item?.[f.name] ?? ""; });
  return v;
}

export function toFormData(fields, values, files) {
  const fd = new FormData();
  fields.forEach((f) => {
    if (f.type === "file") { if (files[f.name]) fd.append(f.name, files[f.name]); }
    else fd.append(f.name, values[f.name] ?? "");
  });
  return fd;
}

export default function FormFields({ fields, values, setValues, files, setFiles, item }) {
  return (
    <div className="form-grid">
      {fields.map((f) => {
        const id = `f-${f.name}`;
        const common = { id, name: f.name, required: f.required };
        let input;
        if (f.type === "textarea") {
          input = <textarea {...common} rows={f.rows || 4} value={values[f.name]} onChange={(e) => setValues({ ...values, [f.name]: e.target.value })} placeholder={f.placeholder} />;
        } else if (f.type === "select") {
          input = (
            <select {...common} value={values[f.name]} onChange={(e) => setValues({ ...values, [f.name]: e.target.value })}>
              {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          );
        } else if (f.type === "file") {
          const currentUrl = item?.[`${f.name}_url`];
          input = (
            <>
              <input id={id} type="file" accept={f.accept} required={f.required && !item} onChange={(e) => setFiles({ ...files, [f.name]: e.target.files[0] || null })} />
              {currentUrl && <a className="small" href={currentUrl} target="_blank" rel="noopener noreferrer">View current file (choose a new one to replace it)</a>}
            </>
          );
        } else {
          input = (
            <>
              <input {...common} type={f.type || "text"} min={f.min} max={f.max} list={f.suggestions ? `${id}-list` : undefined}
                value={values[f.name]} onChange={(e) => setValues({ ...values, [f.name]: e.target.value })} placeholder={f.placeholder} />
              {f.suggestions && <datalist id={`${id}-list`}>{f.suggestions.map((s) => <option key={s} value={s} />)}</datalist>}
            </>
          );
        }
        return (
          <label key={f.name} className={`field ${f.full || f.type === "textarea" ? "full" : ""}`} htmlFor={id}>
            <span>{f.label}{f.required && " *"}</span>
            {input}
            {f.help && <small className="muted">{f.help}</small>}
          </label>
        );
      })}
    </div>
  );
}

export function useFormState(fields, item) {
  const [values, setValues] = useState(() => initialValues(fields, item));
  const [files, setFiles] = useState({});
  return { values, setValues, files, setFiles };
}
