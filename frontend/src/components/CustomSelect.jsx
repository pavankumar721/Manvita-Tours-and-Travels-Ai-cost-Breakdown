import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

const CustomSelect = ({
  label,
  id,
  value,
  options = [],
  onChange,
  placeholder = 'Select an option...',
  disabled = false,
  required = false,
  icon: Icon
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
        setFocusedIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e) => {
    if (disabled) return;

    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        setIsOpen(true);
        // Find index of currently selected option, or default to 0
        const currentIdx = options.findIndex((opt) => opt.value === value);
        setFocusedIndex(currentIdx >= 0 ? currentIdx : 0);
      }
      return;
    }

    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        setFocusedIndex(-1);
        triggerRef.current?.focus();
        break;
      case 'Tab':
        setIsOpen(false);
        setFocusedIndex(-1);
        break;
      case 'ArrowDown':
        e.preventDefault();
        setFocusedIndex((prev) => (prev + 1) % options.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setFocusedIndex((prev) => (prev - 1 + options.length) % options.length);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (focusedIndex >= 0 && focusedIndex < options.length) {
          onChange({ target: { value: options[focusedIndex].value } });
          setIsOpen(false);
          setFocusedIndex(-1);
          triggerRef.current?.focus();
        }
        break;
      default:
        break;
    }
  };

  const handleSelectOption = (optVal) => {
    onChange({ target: { value: optVal } });
    setIsOpen(false);
    setFocusedIndex(-1);
    triggerRef.current?.focus();
  };

  return (
    <div className="form-group" ref={containerRef}>
      {label && (
        <label className="form-label" htmlFor={id}>
          {label}
        </label>
      )}
      
      <div className="custom-select-container">
        <button
          ref={triggerRef}
          id={id}
          type="button"
          className={`custom-select-trigger ${isOpen ? 'open-trigger' : ''} ${disabled ? 'disabled' : ''}`}
          onClick={() => !disabled && setIsOpen(!isOpen)}
          onKeyDown={handleKeyDown}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          disabled={disabled}
          required={required}
        >
          <div className="custom-select-left">
            {Icon && <Icon className="custom-select-icon" size={18} />}
            {selectedOption ? (
              <span className="custom-select-selected">{selectedOption.label}</span>
            ) : (
              <span className="custom-select-placeholder">{placeholder}</span>
            )}
          </div>
          <ChevronDown className="custom-select-arrow" size={18} />
        </button>

        <ul
          className={`custom-select-dropdown ${isOpen ? 'open' : ''}`}
          role="listbox"
          aria-label={label || 'Select Dropdown'}
        >
          {options.map((option, idx) => {
            const isSelected = option.value === value;
            const isFocused = idx === focusedIndex;
            return (
              <li
                key={option.value}
                className={`custom-select-option ${isSelected ? 'selected' : ''} ${isFocused ? 'focused' : ''}`}
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelectOption(option.value)}
                onMouseEnter={() => setFocusedIndex(idx)}
                style={
                  isFocused && !isSelected
                    ? { backgroundColor: 'rgba(201, 162, 75, 0.08)', color: 'var(--text-primary)' }
                    : {}
                }
              >
                <span>{option.label}</span>
                {isSelected && <Check size={16} className="text-accent" />}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default CustomSelect;
