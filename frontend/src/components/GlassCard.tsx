import { type ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  glow?: boolean;
  neonBorder?: boolean;
  onClick?: () => void;
}

export const GlassCard = ({ 
  children, 
  className = '', 
  glow = false, 
  neonBorder = false,
  onClick 
}: GlassCardProps) => {
  return (
    <div
      onClick={onClick}
      className={`
        rounded-2xl 
        p-6 
        transition-all 
        duration-300 
        ${onClick ? 'cursor-pointer hover:scale-[1.01] hover:bg-slate-800/40' : ''} 
        ${glow ? 'glass-panel-glow' : 'glass-panel'}
        ${neonBorder ? 'neon-border' : ''} 
        ${className}
      `}
    >
      {children}
    </div>
  );
};
export default GlassCard;
