
import './App.css'

function App() {
  return (
    <main>
      <header>
        <h1>HTTP Security Headers Analyzer</h1>
      </header>

      <section className="hero">
        <h2>Analyze Your Website Security</h2>
        <p>
          Check your website's HTTP security headers and identify
          potential security weaknesses.
        </p>

        <form>
          <input
            type="url"
            placeholder="https://example.com"
            aria-label="Website URL"
          />
          <button type="submit">Analyze</button>
        </form>
      </section>
    </main>
  )
}

export default App
