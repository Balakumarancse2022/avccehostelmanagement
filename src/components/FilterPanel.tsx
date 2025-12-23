import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface FilterOption {
  value: string;
  label: string;
}

interface FilterCategory {
  key: string;
  label: string;
  options: FilterOption[];
}

interface FilterPanelProps {
  categories: FilterCategory[];
  selectedFilters: Record<string, string[]>;
  onApply: (filters: Record<string, string[]>) => void;
  onClear: () => void;
  onClose: () => void;
}

export default function FilterPanel({ 
  categories, 
  selectedFilters, 
  onApply, 
  onClear,
  onClose 
}: FilterPanelProps) {
  const [activeCategory, setActiveCategory] = useState(categories[0]?.key || '');
  const [tempFilters, setTempFilters] = useState<Record<string, string[]>>(selectedFilters);

  useEffect(() => {
    setTempFilters(selectedFilters);
  }, [selectedFilters]);

  const handleToggleOption = (categoryKey: string, value: string) => {
    setTempFilters(prev => {
      const current = prev[categoryKey] || [];
      const updated = current.includes(value)
        ? current.filter(v => v !== value)
        : [...current, value];
      return { ...prev, [categoryKey]: updated };
    });
  };

  const handleApply = () => {
    onApply(tempFilters);
    onClose();
  };

  const handleClear = () => {
    setTempFilters({});
    onClear();
    onClose();
  };

  const activeOptions = categories.find(c => c.key === activeCategory)?.options || [];

  return (
    <div className="flex flex-col h-full bg-card">
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-lg font-semibold">Filters</h2>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-5 w-5" />
        </Button>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Left pane - Categories */}
        <div className="w-1/3 border-r bg-muted/30">
          <ScrollArea className="h-full">
            {categories.map(category => (
              <button
                key={category.key}
                onClick={() => setActiveCategory(category.key)}
                className={cn(
                  "w-full px-4 py-3 text-left text-sm transition-colors",
                  activeCategory === category.key
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted"
                )}
              >
                {category.label}
                {tempFilters[category.key]?.length > 0 && (
                  <span className="ml-2 px-1.5 py-0.5 text-xs rounded-full bg-accent text-accent-foreground">
                    {tempFilters[category.key].length}
                  </span>
                )}
              </button>
            ))}
          </ScrollArea>
        </div>

        {/* Right pane - Options */}
        <div className="flex-1">
          <ScrollArea className="h-full">
            <div className="p-4 space-y-3">
              {activeOptions.length === 0 ? (
                <p className="text-sm text-muted-foreground">No options available</p>
              ) : (
                activeOptions.map(option => (
                  <label
                    key={option.value}
                    className="flex items-center gap-3 cursor-pointer"
                  >
                    <Checkbox
                      checked={tempFilters[activeCategory]?.includes(option.value) || false}
                      onCheckedChange={() => handleToggleOption(activeCategory, option.value)}
                    />
                    <span className="text-sm">{option.label}</span>
                  </label>
                ))
              )}
            </div>
          </ScrollArea>
        </div>
      </div>

      <div className="flex gap-3 p-4 border-t">
        <Button variant="outline" onClick={handleClear} className="flex-1">
          Clear Filters
        </Button>
        <Button onClick={handleApply} className="flex-1 gradient-primary text-primary-foreground">
          Apply
        </Button>
      </div>
    </div>
  );
}
