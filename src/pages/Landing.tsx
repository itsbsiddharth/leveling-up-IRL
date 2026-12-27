import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Timer, Swords, Trophy, ArrowRight } from 'lucide-react';
import './landing.css';

const steps = [
  { icon: Timer, title: 'Track a session', text: 'Start the timer for a study block or workout. Already finished? Log your minutes by hand.', path: '/timer' },
  { icon: Swords, title: 'Set a quest', text: 'Pick a concrete goal, like finishing a chapter or running 5 km. Check it off to collect XP.', path: '/quests' },
  { icon: Trophy, title: 'Climb the ranks', text: 'Start at E rank and work your way to S. See how your XP compares on the leaderboard.', path: '/achievements?rankings=1' },
];

export default function Landing() {
  return (
    <main className="product">
      <header>
        <div className="product-brand"><img src="/mark.svg" width="36" height="36" alt="" />Leveling Up IRL</div>
        <nav aria-label="Product">
          <Link to="/achievements?rankings=1">Leaderboard</Link>
          <Link className="product-open" to="/?app">Open app <ArrowUpRight size={17} /></Link>
        </nav>
      </header>
      <section className="product-hero">
        <div className="product-copy">
          <div className="product-label"><span /> A real-life RPG</div>
          <h1>Real effort.<br /><em>Real XP.</em></h1>
          <p>Turn study sessions, workouts and everyday goals into quests. Earn XP for the time you put in and level up as you go.</p>
          <Link className="product-action" to="/?app">Start as guest <ArrowRight size={21} /></Link>
          <small>Free to play · No sign-up required</small>
        </div>
        <div className="product-scene" aria-label="Example XP reward">
          <div className="product-reward">
            <Check aria-hidden="true" size={32} />
            <div><strong>Study session</strong><small>30 min · 5 XP bonus</small></div>
            <b>+35 XP</b>
          </div>
        </div>
      </section>
      <section aria-label="How it works" className="product-steps">
        {steps.map(({icon: Icon, title, text, path}) => (
          <Link key={title} to={path}>
            <Icon size={25} />
            <h2>{title} <ArrowUpRight size={18} /></h2>
            <p>{text}</p>
          </Link>
        ))}
      </section>
      <footer>Guest progress stays in this tab. <Link to="/profile">Sign in to save progress across devices.</Link></footer>
    </main>
  );
}
