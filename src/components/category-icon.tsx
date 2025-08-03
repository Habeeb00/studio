"use client"

import { icons, HelpCircle } from 'lucide-react';

type CategoryIconProps = {
  name: string;
  className?: string;
};

const CategoryIcon = ({ name, className }: CategoryIconProps) => {
  const LucideIcon = icons[name as keyof typeof icons];

  if (!LucideIcon) {
    return <HelpCircle className={className} />;
  }

  return <LucideIcon className={className} />;
};

export default CategoryIcon;
