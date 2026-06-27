import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, Check } from 'lucide-react';

const ModernDropdownSection = ({
  label = "Select Vehicle Type",
  options = [
    { value: 'hatchback', label: 'Hatchback (4 Seater)', icon: '🚗' },
    { value: 'sedan', label: 'Sedan (4 Seater)', icon: '🚙' },
    { value: 'suv', label: 'SUV (6 Seater)', icon: '🚘' },
    { value: 'minivan', label: 'Mini Van (7 Seater)', icon: '🚐' },
    { value: 'van', label: 'Van (15 Seater)', icon: '🚐' },
    { value: 'tempo', label: 'Tempo Traveller (12 Seater)', icon: '🚌' },
    { value: 'minibus', label: 'Mini Bus (20 Seater)', icon: '🚌' },
    { value: 'bus', label: 'Bus (35+ Seater)', icon: '🚎' },
    { value: 'coach', label: 'Luxury Coach (45 Seater)', icon: '🚎' },
    { value: 'luxury', label: 'Luxury Car (4 Seater)', icon: '🏎️' }
  ],
  placeholder = "Select Vehicle Type",
  onChange,
  value
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [focusedIndex, setFocusedIndex] = useState(-1);
  
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const searchInputRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchQuery('');
        setFocusedIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  const selectedOption = options.find(opt => opt.value === value);

  // Filter options based on search query
  const filteredOptions = options.filter(opt =>
    opt.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    switch (e.key) {
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        setSearchQuery('');
        setFocusedIndex(-1);
        triggerRef.current?.focus();
        break;
      case 'Tab':
        setIsOpen(false);
        setSearchQuery('');
        setFocusedIndex(-1);
        break;
      case 'ArrowDown':
        e.preventDefault();
        if (filteredOptions.length > 0) {
          setFocusedIndex(prev => (prev + 1) % filteredOptions.length);
        }
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (filteredOptions.length > 0) {
          setFocusedIndex(prev => (prev - 1 + filteredOptions.length) % filteredOptions.length);
        }
        break;
      case 'Enter':
        e.preventDefault();
        if (focusedIndex >= 0 && focusedIndex < filteredOptions.length) {
          handleSelectOption(filteredOptions[focusedIndex].value);
        }
        break;
      default:
        break;
    }
  };

  const handleSelectOption = (optValue) => {
    if (onChange) {
      onChange({ target: { value: optValue } });
    }
    setIsOpen(false);
    setSearchQuery('');
    setFocusedIndex(-1);
    triggerRef.current?.focus();
  };

  return (
    <div className="modern-dropdown-section-container form-group" ref={containerRef}>
      {label && (
        <label className="form-label" style={{ fontWeight: 600, display: 'block', marginBottom: '8px' }}>
          {label}
        </label>
      )}

      <div className="relative w-full" style={{ position: 'relative', width: '100%' }}>
        {/* Selection Box Trigger */}
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          onKeyDown={handleKeyDown}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          className={`modern-dropdown-trigger w-full flex items-center justify-between ${isOpen ? 'open' : ''}`}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            padding: '12px 16px',
            borderRadius: '12px',
            borderWidth: '1px',
            transition: 'all 0.2s ease',
            cursor: 'pointer',
            outline: 'none',
            textAlign: 'left'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {selectedOption ? (
              <>
                {selectedOption.icon && (
                  <span style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', userSelect: 'none' }}>
                    {selectedOption.icon}
                  </span>
                )}
                <span className="modern-dropdown-selected-text" style={{ fontSize: '0.95rem', fontWeight: 500 }}>
                  {selectedOption.label}
                </span>
              </>
            ) : (
              <span className="modern-dropdown-placeholder" style={{ fontSize: '0.95rem' }}>
                {placeholder}
              </span>
            )}
          </div>
          <ChevronDown 
            className="modern-dropdown-arrow" 
            size={18} 
            style={{ 
              transition: 'transform 0.2s ease', 
              transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' 
            }} 
          />
        </button>

        {/* Dropdown Panel */}
        <div 
          className={`modern-dropdown-panel ${isOpen ? 'open' : ''}`}
          style={{
            position: 'absolute',
            zIndex: 50,
            marginTop: '6px',
            width: '100%',
            borderRadius: '12px',
            borderWidth: '1px',
            overflow: 'hidden'
          }}
        >
          {/* Search Box */}
          <div 
            className="modern-dropdown-search-wrapper" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px', 
              padding: '8px 12px', 
              borderBottomWidth: '1px' 
            }}
          >
            <Search size={16} className="text-muted" style={{ flexShrink: 0 }} />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setFocusedIndex(-1);
              }}
              onKeyDown={handleKeyDown}
              className="modern-dropdown-search-input"
              style={{
                width: '100%',
                backgroundColor: 'transparent',
                border: 'none',
                outline: 'none',
                fontSize: '0.9rem',
                padding: '4px 0'
              }}
            />
          </div>

          {/* Options List */}
          <ul 
            role="listbox" 
            className="modern-dropdown-list" 
            style={{ 
              maxHeight: '240px', 
              overflowY: 'auto', 
              padding: '6px 0', 
              margin: 0, 
              listStyle: 'none' 
            }}
          >
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option, idx) => {
                const isSelected = option.value === value;
                const isFocused = idx === focusedIndex;
                return (
                  <li
                    key={option.value}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelectOption(option.value)}
                    onMouseEnter={() => setFocusedIndex(idx)}
                    className={`modern-dropdown-option ${isSelected ? 'selected' : ''} ${isFocused ? 'focused' : ''}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '10px 16px',
                      cursor: 'pointer',
                      fontSize: '0.95rem',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      {option.icon && (
                        <span style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '24px', height: '24px', userSelect: 'none' }}>
                          {option.icon}
                        </span>
                      )}
                      <span>{option.label}</span>
                    </div>
                    {isSelected && <Check size={16} className="text-accent" />}
                  </li>
                );
              })
            ) : (
              <li 
                className="modern-dropdown-empty" 
                style={{ 
                  padding: '16px', 
                  textAlign: 'center', 
                  fontSize: '0.85rem' 
                }}
              >
                No options found
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ModernDropdownSection;
