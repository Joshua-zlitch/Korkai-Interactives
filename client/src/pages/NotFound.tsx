import { Home } from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "wouter";

// Hosting answers this path with HTTP 404 while still serving the app.
const NOT_FOUND_PATH = "/404";

// Render for unknown routes and for items the server confirmed missing (e.g. `/page/:id`).
// The redirect is irreversible: never render while loading, on other errors, or before auth resolves.
export default function NotFound() {
  const [, setLocation] = useLocation();

  useEffect(() => {
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.appendChild(robots);

    // Full-page navigation: a client-side route change sends no request, so no 404 status.
    if (window.location.pathname.replace(/\/$/, "") !== NOT_FOUND_PATH) {
      window.location.replace(NOT_FOUND_PATH);
    }

    return () => robots.remove();
  }, []);

  const handleGoHome = () => {
    setLocation("/");
  };

  return (
    <div className="not-found-sanctum">
      <div className="not-found-sanctum__panel">
        <span className="sg-corner sg-corner--tl" aria-hidden="true" />
        <span className="sg-corner sg-corner--tr" aria-hidden="true" />
        <span className="sg-corner sg-corner--bl" aria-hidden="true" />
        <span className="sg-corner sg-corner--br" aria-hidden="true" />

        <p className="not-found-sanctum__eyebrow">CHAMBER UNFOUND · 404</p>
        <h1 className="not-found-sanctum__code">404</h1>
        <h2 className="not-found-sanctum__title">Passage Not Carved</h2>
        <p className="not-found-sanctum__body">
          The corridor you seek is not part of this mandapam. It may have been moved or sealed.
        </p>

        <div id="not-found-button-group" className="not-found-sanctum__actions">
          <button
            type="button"
            onClick={handleGoHome}
            className="button button--accent"
          >
            <Home className="w-4 h-4" />
            Return to Entrance
          </button>
        </div>
      </div>
    </div>
  );
}
