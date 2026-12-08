// components/PageShell.jsx
// A simple page layout (title + content) used by the Cart page and the Not found page.

export function PageShell({ title, children }) {
  return (
    <main className="page">
      <div className="page-inner">
        <h1>{title}</h1>
        {children}
      </div>
    </main>
  );
}
