import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function Header() {
  return (
    <header className="bg-white shadow px-6 py-4 flex justify-end">
      <Avatar className="h-8 w-8 cursor-pointer">
        <AvatarImage src="https://github.com/shadcn.png" alt="User" />
        <AvatarFallback>DK</AvatarFallback>
      </Avatar>
    </header>
  );
}
39