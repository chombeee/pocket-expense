import React from 'react';
import {
  Utensils,
  Car,
  ShoppingCart,
  Receipt,
  ShoppingBag,
  Gamepad2,
  HeartPulse,
  GraduationCap,
  Users,
  MoreHorizontal,
} from 'lucide-react';
import { CategoryId } from '../types';
import { CATEGORIES } from '../lib/constants';

interface CategoryIconProps {
  category: CategoryId;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showBackground?: boolean;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  category,
  size = 'md',
  className = '',
  showBackground = true,
}) => {
  const cat = CATEGORIES[category] || CATEGORIES.other;

  const sizeClasses = {
    sm: 'w-7 h-7 p-1.5 rounded-lg text-sm',
    md: 'w-10 h-10 p-2.5 rounded-xl text-base',
    lg: 'w-12 h-12 p-3 rounded-2xl text-lg',
    xl: 'w-16 h-16 p-4 rounded-2xl text-2xl',
  };

  const iconSizes = {
    sm: 14,
    md: 18,
    lg: 22,
    xl: 30,
  };

  const renderIcon = (iconName: string) => {
    const iconProps = { size: iconSizes[size], className: 'shrink-0' };
    switch (iconName) {
      case 'Utensils':
        return <Utensils {...iconProps} />;
      case 'Car':
        return <Car {...iconProps} />;
      case 'ShoppingCart':
        return <ShoppingCart {...iconProps} />;
      case 'Receipt':
        return <Receipt {...iconProps} />;
      case 'ShoppingBag':
        return <ShoppingBag {...iconProps} />;
      case 'Gamepad2':
        return <Gamepad2 {...iconProps} />;
      case 'HeartPulse':
        return <HeartPulse {...iconProps} />;
      case 'GraduationCap':
        return <GraduationCap {...iconProps} />;
      case 'Users':
        return <Users {...iconProps} />;
      case 'MoreHorizontal':
      default:
        return <MoreHorizontal {...iconProps} />;
    }
  };

  if (!showBackground) {
    return (
      <span className={`inline-flex items-center justify-center ${cat.textLight} ${cat.textDark} ${className}`}>
        {renderIcon(cat.iconName)}
      </span>
    );
  }

  return (
    <div
      className={`inline-flex items-center justify-center ${sizeClasses[size]} ${cat.bgLight} ${cat.bgDark} ${cat.textLight} ${cat.textDark} ring-1 ${cat.borderLight} ${cat.borderDark} transition-transform ${className}`}
      title={cat.label}
    >
      {renderIcon(cat.iconName)}
    </div>
  );
};
