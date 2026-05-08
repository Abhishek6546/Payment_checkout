export default function AppHeader({ activePage, onPageChange }) {
  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">AXIPAYS</p>
        <h1>Payment Operations</h1>
      </div>
      <nav className="nav-tabs" aria-label="Primary">
        <button
          className={activePage === "checkout" ? "active" : ""}
          type="button"
          onClick={() => onPageChange("checkout")}
        >
          Checkout
        </button>
        <button
          className={activePage === "dashboard" ? "active" : ""}
          type="button"
          onClick={() => onPageChange("dashboard")}
        >
          Dashboard
        </button>
      </nav>
    </header>
  );
}
