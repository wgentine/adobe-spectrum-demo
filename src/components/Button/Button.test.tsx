import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';
import styles from './Button.module.css';

describe('Button', () => {
  it('renders children', () => {
    render(<Button variant="primary">Create</Button>);
    expect(screen.getByRole('button', { name: 'Create' })).toBeInTheDocument();
  });

  it.each([
    ['primary', styles.primary],
    ['secondary', styles.secondary],
    ['negative', styles.negative],
  ] as const)('applies the %s variant class', (variant, className) => {
    render(<Button variant={variant}>{variant}</Button>);
    expect(screen.getByRole('button', { name: variant })).toHaveClass(
      styles.button,
      className,
    );
  });

  it('defaults to the md size class', () => {
    render(<Button variant="primary">Create</Button>);
    expect(screen.getByRole('button', { name: 'Create' })).toHaveClass(
      styles.button,
      styles.md,
    );
  });

  it.each([
    ['sm', styles.sm],
    ['md', styles.md],
    ['lg', styles.lg],
  ] as const)('applies the %s size class', (size, className) => {
    render(
      <Button variant="primary" size={size}>
        {size}
      </Button>,
    );
    expect(screen.getByRole('button', { name: size })).toHaveClass(
      styles.button,
      className,
    );
  });

  it('can be disabled', () => {
    render(
      <Button variant="primary" disabled>
        Save
      </Button>,
    );
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });

  it('calls onClick when clicked', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <Button variant="secondary" onClick={onClick}>
        Export
      </Button>,
    );

    await user.click(screen.getByRole('button', { name: 'Export' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
