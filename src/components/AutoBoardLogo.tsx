import React from 'react';

interface AutoBoardLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
}

const AutoBoardLogo: React.FC<AutoBoardLogoProps> = ({ 
  size = 'md', 
  showText = true, 
  className = '' 
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24'
  };

  const textSizeClasses = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
    xl: 'text-4xl'
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Logo SVG */}
      <svg 
        className={sizeClasses[size]} 
        viewBox="0 0 64 64" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Fondo circular con gradiente */}
        <defs>
          <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{stopColor:'#3B82F6', stopOpacity:1}} />
            <stop offset="100%" style={{stopColor:'#1D4ED8', stopOpacity:1}} />
          </linearGradient>
          <linearGradient id="carGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{stopColor:'#FFFFFF', stopOpacity:1}} />
            <stop offset="100%" style={{stopColor:'#F8FAFC', stopOpacity:1}} />
          </linearGradient>
        </defs>
        
        {/* Círculo de fondo */}
        <circle cx="32" cy="32" r="30" fill="url(#bgGradient)" stroke="#1E40AF" strokeWidth="2"/>
        
        {/* Cuerpo del coche */}
        <path d="M20 35 L44 35 L42 28 L22 28 Z" fill="url(#carGradient)" stroke="#E2E8F0" strokeWidth="1"/>
        
        {/* Techo del coche */}
        <path d="M22 28 L42 28 L40 24 L24 24 Z" fill="url(#carGradient)" stroke="#E2E8F0" strokeWidth="1"/>
        
        {/* Ventanas */}
        <rect x="24" y="24" width="16" height="4" fill="#93C5FD" opacity="0.7"/>
        <rect x="22" y="28" width="20" height="2" fill="#93C5FD" opacity="0.5"/>
        
        {/* Ruedas */}
        <circle cx="26" cy="37" r="4" fill="#374151" stroke="#1F2937" strokeWidth="1"/>
        <circle cx="38" cy="37" r="4" fill="#374151" stroke="#1F2937" strokeWidth="1"/>
        
        {/* Detalles de las ruedas */}
        <circle cx="26" cy="37" r="2" fill="#6B7280"/>
        <circle cx="38" cy="37" r="2" fill="#6B7280"/>
        
        {/* Faros */}
        <circle cx="20" cy="32" r="2" fill="#FDE047" stroke="#F59E0B" strokeWidth="1"/>
        <circle cx="44" cy="32" r="2" fill="#FDE047" stroke="#F59E0B" strokeWidth="1"/>
        
        {/* Detalles del tablero */}
        <rect x="28" y="26" width="8" height="2" fill="#3B82F6" opacity="0.3" rx="1"/>
        
        {/* Línea de carretera */}
        <path d="M8 45 L56 45" stroke="#FFFFFF" strokeWidth="2" opacity="0.8"/>
        <path d="M8 47 L56 47" stroke="#FFFFFF" strokeWidth="1" opacity="0.4"/>
      </svg>

      {/* Texto del logo */}
      {showText && (
        <div className="flex flex-col">
          <span className={`font-bold text-blue-900 ${textSizeClasses[size]} leading-tight`}>
            AutoBoard
          </span>
          {size === 'lg' || size === 'xl' ? (
            <span className="text-sm text-blue-600 font-medium">
              Gestión de Vehículos
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default AutoBoardLogo;
