// Decorative, read-only "Editor" panel of the hero (TD-02). Prints the JSON it receives as-is.
// No client state and no request in the browser: the text comes from the build.
export function HeroEditor({json}: {json: string}) {
  return (
    <pre aria-label="Editor">
      <code>{json}</code>
    </pre>
  )
}
