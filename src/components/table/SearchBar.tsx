import { Search } from 'lucide-react';
import { Input } from '../ui/input';

export const SearchBar = ({
  searchTerm,
  onChange,
}: {
  searchTerm: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) => (
  <div className="relative w-full max-w-sm sm:max-w-xs xs:max-w-[180px]">
    <Search className="absolute left-3 top-1/2 -translate-y-1/2 dark:border-gray-400 text-gray-400 h-4 w-3" />
    <Input
      type="text"
      placeholder="Search..."
      className="pl-10 h-7 text-sm w-full dark:border-gray-500"
      value={searchTerm}
      onChange={onChange}
    />
  </div>
);
