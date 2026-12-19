export type Email = { subject: string; text: string; html: string }

const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!
  )

/** Wraps a few lines and an optional button in the shared email layout, headed by `appName`. */
export function email({
  appName,
  subject,
  lines,
  action,
  code,
}: {
  appName: string
  subject: string
  lines: string[]
  action?: { label: string; url: string }
  code?: string
}): Email {
  const text = [
    ...lines,
    code ?? "",
    action ? `${action.label}: ${action.url}` : "",
  ]
    .filter(Boolean)
    .join("\n\n")

  const html = `<!doctype html>
<html><body style="margin:0;background:#FAF7F2;font-family:Arial,Helvetica,sans-serif;color:#16161A">
  <div style="max-width:480px;margin:0 auto;padding:32px 24px">
    <p style="margin:0 0 24px;font-size:20px;font-weight:700;color:#D61F5B">${escape(appName)}</p>
    ${lines.map((l) => `<p style="margin:0 0 16px;font-size:15px;line-height:1.5">${escape(l)}</p>`).join("")}
    ${code ? `<p style="margin:8px 0 24px;font-size:32px;font-weight:700;letter-spacing:8px">${escape(code)}</p>` : ""}
    ${action ? `<p style="margin:8px 0 24px"><a href="${escape(action.url)}" style="display:inline-block;background:#D61F5B;color:#fff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:8px">${escape(action.label)}</a></p>` : ""}
    <p style="margin:24px 0 0;font-size:12px;color:#6b6b6b">If you didn't ask for this, you can ignore this email.</p>
  </div>
</body></html>`

  return { subject, text, html }
}
