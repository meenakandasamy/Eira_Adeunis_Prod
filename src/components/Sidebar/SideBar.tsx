import { useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import { sidebarItems } from './MenuItems';
import { Button } from '@/components/ui/button';

/**
 * A sidebar component for user panel.
 *
 * @returns A React component that renders a sidebar with toggleable sections containing links.
 */
export default function Sidebar() {
    const [isOpen, setIsOpen] = useState(false);
    const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
    const navigate = useNavigate();

    /**
     * Toggles the open/closed state of a sidebar section.
     *
     * @param label - The label of the section to toggle.
     */
    const toggleSection = (label: string) => {
        setOpenSections((prev) => ({ ...prev, [label]: !prev[label] }));
    };

    return (
        <aside className={`${isOpen ? 'w-64' : 'w-16'} bg-gray-800 text-white p-4 transition-all duration-300 flex flex-col justify-between`}>
            <div>
                {/* Toggle and Title */}
                <div className="flex items-center gap-2 mb-4">
                    <button onClick={() => setIsOpen(!isOpen)} className="text-white p-1 rounded hover:bg-gray-700 transition">
                        {isOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
                    </button>
                    <h2 className={`text-xl font-bold whitespace-nowrap transition-opacity duration-200 ${isOpen ? 'opacity-100' : 'opacity-0'}`}>
                        User Panel
                    </h2>
                </div>

                {/* Items Rendering */}
                {sidebarItems.map((item, idx) => {
                    if (item.type === 'link') {
                        return (
                            <Button
                                key={idx}
                                onClick={() => navigate({ to: item.to })}
                                className="w-full flex items-center gap-2 bg-teal-600 text-white hover:bg-teal-700 px-2 py-2 mb-2"
                            >
                                {item.icon}
                                {isOpen && <span>{item.label}</span>}
                            </Button>
                        );
                    }

                    else {
                        const isOpenSection = openSections[item.label] ?? false;
                        return (
                            <div key={idx}>
                                <button
                                    onClick={() => toggleSection(item.label)}
                                    className="flex w-full justify-between items-center px-2 py-2 mt-4 bg-teal-600 rounded hover:bg-teal-700 transition"
                                >
                                    <div className="flex items-center gap-2">
                                        {item.icon}
                                        {isOpen && <span>{item.label}</span>}
                                    </div>
                                    {isOpen && (
                                        <ChevronDown size={16} className={`transition-transform ${isOpenSection ? 'rotate-180' : 'rotate-0'}`} />
                                    )}
                                </button>

                                {isOpenSection && isOpen && (
                                    <div className="ml-4 mt-2 space-y-2 text-sm">
                                        {item.items!.map((subItem, subIdx) => (
                                            <button
                                                key={subIdx}
                                                onClick={() => navigate({ to: subItem.to })}
                                                className="flex items-center gap-2 w-full text-left px-2 py-1 rounded hover:bg-teal-700 transition"
                                            >
                                                {subItem.icon}
                                                <span>{subItem.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    }

                    return null;
                })}
            </div>
            <div />
        </aside>
    );
}
