import { Loader as LoaderIcon } from 'lucide-react';

const Loader = () => (
  <div className="flex items-center justify-center h-screen w-screen">
    <LoaderIcon className="animate-spin" size={50} color="#3b82f6" />
  </div>
);

export default Loader;
