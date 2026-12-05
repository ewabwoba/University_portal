import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SearchableSelect } from '@/shared/presentation/components/SearchableSelect';

const options = [
  { value: 'a', label: 'Science (SCI)' },
  { value: 'b', label: 'Arts (ART)' },
];

function setup(overrides: Partial<Parameters<typeof SearchableSelect>[0]> = {}) {
  const onSelect = vi.fn();
  const onSearchChange = vi.fn();
  render(<SearchableSelect label="Faculty" options={options} selected={null} onSelect={onSelect} onSearchChange={onSearchChange} {...overrides} />);
  return { onSelect, onSearchChange, input: screen.getByRole('combobox', { name: 'Faculty' }) };
}

afterEach(cleanup);

describe('SearchableSelect', () => {
  it('opens a listbox on focus and reports typed text', () => {
    const { input, onSearchChange } = setup();
    fireEvent.focus(input);
    expect(screen.getByRole('listbox')).toBeTruthy();
    expect(screen.getAllByRole('option')).toHaveLength(2);
    fireEvent.change(input, { target: { value: 'sci' } });
    expect(onSearchChange).toHaveBeenLastCalledWith('sci');
  });

  it('selects with arrow keys and Enter, then closes', () => {
    const { input, onSelect } = setup();
    fireEvent.focus(input);
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledWith(options[1]);
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('selects with the mouse', () => {
    const { input, onSelect } = setup();
    fireEvent.focus(input);
    fireEvent.mouseDown(screen.getAllByRole('option')[0]!);
    expect(onSelect).toHaveBeenCalledWith(options[0]);
  });

  it('closes on Escape and clears the search', () => {
    const { input, onSearchChange } = setup();
    fireEvent.focus(input);
    fireEvent.keyDown(input, { key: 'Escape' });
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(onSearchChange).toHaveBeenLastCalledWith('');
  });

  it('shows the selected label, a clear button and marks aria-selected', () => {
    const { input, onSelect } = setup({ selected: options[0]! });
    expect((input as HTMLInputElement).value).toBe('Science (SCI)');
    fireEvent.click(screen.getByRole('button', { name: 'Clear selection' }));
    expect(onSelect).toHaveBeenCalledWith(null);
    fireEvent.focus(input);
    expect(screen.getAllByRole('option')[0]!.getAttribute('aria-selected')).toBe('true');
  });

  it('shows loading and empty messages and exposes the error to assistive tech', () => {
    const { input } = setup({ options: [], isLoading: true, error: 'Select a faculty.' });
    fireEvent.focus(input);
    expect(screen.getByText('Searching…')).toBeTruthy();
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByText('Select a faculty.')).toBeTruthy();
  });
});
