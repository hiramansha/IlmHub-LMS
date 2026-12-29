import './globals.css';
export const metadata = { title: 'IlmHub LMS' };
export default function Layout({ children }) {
  return (<html lang="en"><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Libre+Caslon+Text:wght@700&family=Source+Sans+3:wght@400;600;700&display=swap" /></head><body>{children}</body></html>);
}
