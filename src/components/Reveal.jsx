import { useInView } from '../hooks.js';

// Lets a block rise into place the first time it scrolls into view. Without JavaScript-driven
// observation (or in calm mode) the content is simply there.
export default function Reveal({ as: Tag = 'div', className = '', delay = 0, children, ...rest }) {
  const [ref, seen] = useInView({ threshold: 0.1 });
  return (
    <Tag ref={ref} className={`reveal ${seen ? 'is-in' : ''} ${className}`} style={delay ? { transitionDelay: `${delay}ms` } : undefined} {...rest}>
      {children}
    </Tag>
  );
}
