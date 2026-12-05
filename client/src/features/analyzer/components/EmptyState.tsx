import { ListChecks } from "lucide-react";
import "./EmptyState.css";

function EmptyState() {
  return (
    <section className="empty-state">
      <span className="empty-state__icon">
        <ListChecks size={22} />
      </span>
      <h2>No analysis yet</h2>
      <p>
        Enter a URL or try an example to see a report covering six security
        header checks.
      </p>
    </section>
  );
}

export default EmptyState;