'use client';

import { useState } from 'react';
import { useCombobox, useMultipleSelection } from 'downshift';

type SkillOption = { id: string; name: string };

/**
 * Searchable multiselect dropdown for attaching skills.
 * Submits selected ids as JSON `skill_ids` (same contract as before).
 */
export function SkillPicker({
  skills,
  initialIds = [],
}: {
  skills: SkillOption[];
  initialIds?: string[];
}) {
  const [selectedItems, setSelectedItems] = useState<SkillOption[]>(() =>
    skills.filter((s) => initialIds.includes(s.id)),
  );
  const [inputValue, setInputValue] = useState('');

  const { getSelectedItemProps, getDropdownProps, removeSelectedItem } = useMultipleSelection({
    selectedItems,
    onStateChange({ selectedItems: next, type }) {
      switch (type) {
        case useMultipleSelection.stateChangeTypes.SelectedItemKeyDownBackspace:
        case useMultipleSelection.stateChangeTypes.SelectedItemKeyDownDelete:
        case useMultipleSelection.stateChangeTypes.DropdownKeyDownBackspace:
        case useMultipleSelection.stateChangeTypes.FunctionRemoveSelectedItem:
          setSelectedItems(next ?? []);
          break;
        default:
          break;
      }
    },
  });

  const available = skills.filter(
    (s) =>
      !selectedItems.some((sel) => sel.id === s.id) &&
      s.name.toLowerCase().includes(inputValue.trim().toLowerCase()),
  );

  const { isOpen, getMenuProps, getInputProps, highlightedIndex, getItemProps } = useCombobox({
    items: available,
    itemToString: (item) => item?.name ?? '',
    inputValue,
    stateReducer(state, { type, changes }) {
      switch (type) {
        case useCombobox.stateChangeTypes.InputKeyDownEnter:
        case useCombobox.stateChangeTypes.ItemClick:
          return { ...changes, isOpen: true, highlightedIndex: state.highlightedIndex };
        default:
          return changes;
      }
    },
    onStateChange({ inputValue: nextInput, type, selectedItem: newItem }) {
      switch (type) {
        case useCombobox.stateChangeTypes.InputChange:
          setInputValue(nextInput ?? '');
          break;
        case useCombobox.stateChangeTypes.InputKeyDownEnter:
        case useCombobox.stateChangeTypes.ItemClick:
          if (newItem && !selectedItems.some((s) => s.id === newItem.id)) {
            setSelectedItems([...selectedItems, newItem]);
          }
          setInputValue('');
          break;
        default:
          break;
      }
    },
  });

  return (
    <div>
      <span className="mb-1 block text-xs text-text-faint">Skills used</span>
      <input
        type="hidden"
        name="skill_ids"
        value={JSON.stringify(selectedItems.map((s) => s.id))}
      />
      {selectedItems.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {selectedItems.map((item, index) => (
            <span
              key={item.id}
              {...getSelectedItemProps({ selectedItem: item, index })}
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-green/30 bg-green/[0.07] px-2 py-0.5 font-mono text-[11px] text-text"
            >
              {item.name}
              <button
                type="button"
                aria-label={`Remove ${item.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  removeSelectedItem(item);
                }}
                className="text-text-faint transition-colors hover:text-text"
              >
                ✕
              </button>
            </span>
          ))}
        </div>
      )}
      <div className="relative">
        <input
          {...getInputProps(getDropdownProps({ preventKeyAction: isOpen }))}
          placeholder={selectedItems.length > 0 ? 'Add more skills…' : 'Search skills…'}
          aria-label="Search and select skills"
          className="w-full rounded-md border border-border bg-bg-raised px-2.5 py-2 text-[13px] text-text outline-none placeholder:text-text-faint focus:border-green/50"
        />
        <ul
          {...getMenuProps()}
          className={`absolute z-30 mt-1 max-h-[220px] w-full overflow-y-auto rounded-md border border-border bg-bg-card shadow-xl ${isOpen && available.length > 0 ? '' : 'hidden'}`}
        >
          {isOpen &&
            available.map((item, index) => (
              <li
                key={item.id}
                {...getItemProps({ item, index })}
                className={`cursor-pointer px-3 py-2 text-[13px] ${
                  highlightedIndex === index ? 'bg-green/10 text-text' : 'text-text-muted'
                }`}
              >
                {item.name}
              </li>
            ))}
        </ul>
      </div>
      {skills.length === 0 && (
        <span className="mt-1 block text-xs text-text-faint">No skills yet — add them first.</span>
      )}
    </div>
  );
}
