import styled from 'styled-components'
import { MOBILE, colors, fonts } from '../../styles/theme'

export const Layout = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  width: 100%;
`

export const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px;
  padding: 6px 8px;
  border-bottom: 2px solid ${colors.ink};
  background: ${colors.paper};
  flex-shrink: 0;
`

export const Divider = styled.span`
  width: 1.5px;
  height: 22px;
  margin: 0 6px;
  background: ${colors.dot};
`

export const Page = styled.div`
  flex: 1;
  min-height: 0;
  overflow: auto;
  background: ${colors.white};

  .tiptap {
    max-width: 70ch;
    min-height: 100%;
    margin: 0 auto;
    padding: 28px 24px 48px;
    outline: none;
    font-family: ${fonts.body};
    font-size: 16px;
    line-height: 1.65;
    color: ${colors.ink};
    overflow-wrap: anywhere;

    ${MOBILE} {
      padding: 20px 16px 40px;
    }
  }
  .tiptap > * + * { margin-top: 0.75em; }
  .tiptap h1, .tiptap h2 {
    font-family: ${fonts.display};
    font-weight: 500;
    line-height: 1.15;
  }
  .tiptap h1 { font-size: 2rem; }
  .tiptap h2 { font-size: 1.45rem; margin-top: 1.2em; }
  .tiptap ul, .tiptap ol { padding-left: 1.4em; }
  .tiptap blockquote {
    border-left: 3px solid ${colors.ink};
    padding-left: 1em;
    color: ${colors.text2};
  }
  .tiptap a { color: #c2410c; text-decoration: underline; }
  .tiptap code { font-family: ${fonts.mono}; background: ${colors.paper}; padding: 0 4px; border-radius: 4px; }
  .tiptap p.is-editor-empty:first-child::before {
    content: attr(data-placeholder);
    float: left;
    height: 0;
    pointer-events: none;
    color: ${colors.muted};
  }
`

export const Loading = styled.div`
  display: grid;
  place-items: center;
  flex: 1;
`
