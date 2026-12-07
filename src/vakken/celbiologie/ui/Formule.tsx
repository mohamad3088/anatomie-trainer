import katex from 'katex'
import 'katex/dist/katex.min.css'

/** Eén formule met KaTeX; bij een fout blijft de brontekst zichtbaar. */
export default function Formule({ tex, blok }: { tex: string; blok?: boolean }) {
  const html = katex.renderToString(tex, { throwOnError: false, displayMode: blok })
  return <span className={blok ? 'block overflow-x-auto' : ''} dangerouslySetInnerHTML={{ __html: html }} />
}
