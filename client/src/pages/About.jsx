import { Link } from 'react-router-dom'
import './StaticPages.css'

const principles = [
  {
    number: '01',
    title: 'Find your next story',
    description: 'Explore manga, manhwa, and more with discovery feeds, genre filters, and title search.',
    icon: '⌕',
  },
  {
    number: '02',
    title: 'Make it your own',
    description: 'Save favorites, set a reading status, and keep track of the chapters you have read.',
    icon: '♡',
  },
  {
    number: '03',
    title: 'Pick up anywhere',
    description: 'Keep a private collection on this device, or sign in to sync it with your account.',
    icon: '↗',
  },
]

export default function About() {
  return (
    <div className="content-page about-page">
      <section className="content-hero about-hero">
        <span className="content-eyebrow"><span /> THE WORLD OF MANGAVERSE</span>
        <h1>Stories are better<br />when they’re <span>yours.</span></h1>
        <p>
          MangaVerse makes it easier to find a story worth getting lost in
          and keep your reading life in one place.
        </p>
        <Link className="content-primary-action" to="/#trending">
          Explore the collection <span aria-hidden="true">↗</span>
        </Link>
        <div className="about-orbit about-orbit-one" aria-hidden="true" />
        <div className="about-orbit about-orbit-two" aria-hidden="true" />
        <div className="about-orbit-core" aria-hidden="true">MV</div>
      </section>

      <section className="content-section about-intro">
        <div className="content-section-heading">
          <span className="content-kicker">A LITTLE ABOUT US</span>
          <h2>Your personal <span>story shelf.</span></h2>
        </div>
        <p>
          From a new release to a story you meant to return to, MangaVerse brings
          discovery and your personal reading collection together. Browse titles,
          follow the genres you love, and build a library that feels like yours.
        </p>
      </section>

      <section className="content-section">
        <div className="content-section-heading">
          <span className="content-kicker">MADE FOR READERS</span>
          <h2>Everything starts with <span>one great story.</span></h2>
        </div>
        <div className="principle-grid">
          {principles.map((principle) => (
            <article className="principle-card" key={principle.number}>
              <div className="principle-card-top">
                <span className="principle-icon" aria-hidden="true">{principle.icon}</span>
                <span className="principle-number">{principle.number}</span>
              </div>
              <h3>{principle.title}</h3>
              <p>{principle.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="content-cta">
        <div>
          <span className="content-kicker">READY WHEN YOU ARE</span>
          <h2>There’s always another world to discover.</h2>
        </div>
        <Link className="content-primary-action" to="/">
          Start exploring <span aria-hidden="true">↗</span>
        </Link>
      </section>
    </div>
  )
}
