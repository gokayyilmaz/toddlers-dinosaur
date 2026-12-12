import './Confetti.css';

const CONFETTI_PIECES = [
  { left: '6%', color: '#FFD166', delay: '0s', duration: '2.6s' },
  { left: '12%', color: '#F4845F', delay: '0.3s', duration: '2.9s' },
  { left: '19%', color: '#4B9CD3', delay: '0.1s', duration: '2.4s' },
  { left: '26%', color: '#2E8B57', delay: '0.5s', duration: '2.8s' },
  { left: '33%', color: '#D95B8A', delay: '0.2s', duration: '2.5s' },
  { left: '41%', color: '#FFD166', delay: '0.6s', duration: '3.0s' },
  { left: '48%', color: '#4B9CD3', delay: '0.15s', duration: '2.3s' },
  { left: '55%', color: '#F4845F', delay: '0.45s', duration: '2.7s' },
  { left: '63%', color: '#8C6BB1', delay: '0.25s', duration: '2.6s' },
  { left: '70%', color: '#2E8B57', delay: '0.55s', duration: '2.9s' },
  { left: '77%', color: '#FFD166', delay: '0.05s', duration: '2.4s' },
  { left: '84%', color: '#D95B8A', delay: '0.35s', duration: '2.8s' },
  { left: '91%', color: '#4B9CD3', delay: '0.2s', duration: '2.5s' },
  { left: '96%', color: '#F4845F', delay: '0.4s', duration: '2.7s' },
];

export function Confetti() {
  return (
    <div className="confetti-layer" aria-hidden="true">
      {CONFETTI_PIECES.map((piece, idx) => (
        <span
          key={idx}
          className="confetti-piece"
          style={{
            left: piece.left,
            backgroundColor: piece.color,
            animationDelay: piece.delay,
            animationDuration: piece.duration,
          }}
        />
      ))}
    </div>
  );
}
