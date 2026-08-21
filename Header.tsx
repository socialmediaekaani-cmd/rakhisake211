@import "tailwindcss";

@layer base {
  :root {
    --font-serif: 'Cinzel', Georgia, serif;
    --font-sans: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
    --hermes-orange: #F37021;
    --hermes-black: #000000;
    --hermes-white: #FFFFFF;
  }

  body {
    font-family: var(--font-sans);
    background-color: #FFFFFF;
    color: #000000;
    overflow: hidden;
    height: 100vh;
    width: 100vw;
    margin: 0;
    padding: 0;
  }
}

.font-serif-luxury {
  font-family: 'Cinzel', Georgia, serif;
}

.font-sans-clean {
  font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
}

.hermes-btn {
  background-color: #F37021;
  color: #FFFFFF;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.hermes-btn:hover {
  background-color: #E05D0E;
  box-shadow: 0 4px 20px rgba(243, 112, 33, 0.35);
}

.border-subtle {
  border: 1px solid rgba(0, 0, 0, 0.12);
}
