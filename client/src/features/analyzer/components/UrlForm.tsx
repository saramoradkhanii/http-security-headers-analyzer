import { useState } from "react";
import { Link2, ArrowRight } from "lucide-react";
import "./UrlForm.css";

function UrlForm() {
  const [url, setUrl] = useState("");

  return (
    <div className="url-form">
      <form
        className="url-form__row"
        onSubmit={(event) => event.preventDefault()}
      >
        <div className="url-form__field">
          <Link2 size={18} className="url-form__icon" />
          <input
            className="url-form__input"
            type="text"
            inputMode="url"
            placeholder="https://example.com"
            aria-label="Website URL"
            autoComplete="off"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
          />
        </div>
        <button className="url-form__button" type="submit">
          Analyze <ArrowRight size={18} />
        </button>
      </form>

      <p className="url-form__examples">
        Try:{" "}
        <button
          type="button"
          className="url-form__example"
          onClick={() => setUrl("https://github.com")}
        >
          https://github.com
        </button>
        <span className="url-form__divider">|</span>
        <button
          type="button"
          className="url-form__example"
          onClick={() => setUrl("http://example.com")}
        >
          http://example.com
        </button>
      </p>
    </div>
  );
}

export default UrlForm;