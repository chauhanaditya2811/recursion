import { committee } from './data/committee'
import './program.css'

export function OrganizersPage() {
  return (
    <section className="program-page" aria-labelledby="organizers-title">
      <header className="program-intro">
        <div>
          <p className="program-eyebrow">Department of Computer Science</p>
          <h1 id="organizers-title">The organizers<span>.</span></h1>
          <p className="program-lede">The faculty and students behind RECURSION ’27 × LUNOVA at Pondicherry University.</p>
        </div>
        <div className="program-lunar" aria-hidden="true"><i /><i /><i /></div>
      </header>
      <nav className="program-directory-nav" aria-label="Committee groups">
        {committee.map((group) => <a key={group.id} href={'#' + group.id}>{group.title}</a>)}
      </nav>
      <div className="program-directory">
        {committee.map((group) => (
          <section className="program-group" key={group.id} aria-labelledby={group.id}>
            <h2 id={group.id}>{group.title}</h2>
            <dl>
              {group.roles.map(({ role, people }) => (
                <div className="program-role" key={role}>
                  <dt>{role}</dt>
                  <dd>
                    <ul>
                      {people.map(({ name, details }) => (
                        <li key={name}><strong>{name}</strong>{details && <small>{details}</small>}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </section>
  )
}
