import type { ButtonHTMLAttributes, ReactNode } from 'react';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'negative';
export type ButtonSize = 'sm' | 'md' | 'lg';

export type ButtonProps = {
  variant: ButtonVariant;
  children: ReactNode;
  size?: ButtonSize;
  onClick?: ButtonHTMLAttributes<HTMLButtonElement>['onClick'];
  disabled?: boolean;
};

export function Button({
  variant,
  children,
  size = 'md',
  onClick,
  disabled = false,
}: ButtonProps) {
  return (
    <button
      type="button"
      className={`${styles.button} ${styles[variant]} ${styles[size]}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
