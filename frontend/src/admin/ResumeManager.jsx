import { useEffect, useState } from "react";
import { Download, Loader2, Upload } from "lucide-react";
import { api } from "../api.js";
import { useToast } from "../context/ToastContext.jsx";

export default function ResumeManager() {
  const notify = useToast();
  const [resume, setResume] = useState(undefined);
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [inputKey, setInputKey] = useState(0);

  useEffect(() => { api("/manage/resume").then((d) => setResume(d.item)).catch((e) => notify(e.message, "error")); }, [notify]);

  const upload = async (e) => {
    e.preventDefault();
    if (!file) return notify("Choose a PDF file first.", "error");
    const fd = new FormData();
    fd.append("resume", file);
    setBusy(true);
    try {
      const d = await api("/manage/resume", { method: "POST", body: fd });
      setResume(d.item);
      setFile(null); setInputKey((k) => k + 1);
      notify("Resume uploaded. Visitors now see the new version.");
    } catch (err) { notify(err.message, "error"); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <div className="page-head"><div><h1>Resume</h1><p className="muted">Upload a PDF. Uploading again replaces the current resume.</p></div></div>
      <form className="card pad" onSubmit={upload}>
        <label className="field"><span>PDF file (up to 10 MB)</span>
          <input key={inputKey} type="file" accept=".pdf,application/pdf" onChange={(e) => setFile(e.target.files[0] || null)} />
        </label>
        <div className="btn-row">
          <button className="btn" disabled={busy}>{busy ? <Loader2 size={16} className="spin" /> : <Upload size={16} />} {resume ? "Replace resume" : "Upload resume"}</button>
          {resume && <a className="btn btn-ghost" href={resume.download_url}><Download size={16} /> Download current</a>}
        </div>
      </form>
      {resume && (
        <div className="card pad mt">
          <p><strong>{resume.file_name}</strong> <span className="muted">· uploaded {new Date(resume.uploaded_at).toLocaleString()}</span></p>
          <iframe key={resume.uploaded_at} className="pdf-frame" src={`${resume.view_url}?v=${encodeURIComponent(resume.uploaded_at)}`} title="Current resume" />
        </div>
      )}
      {resume === null && <p className="muted mt">No resume uploaded yet.</p>}
    </div>
  );
}
