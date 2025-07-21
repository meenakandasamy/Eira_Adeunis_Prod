import React from 'react';
import { FileWarning } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

interface ChartAlertProps {
    title: string;
    description: string | React.ReactNode;
}

const ChartAlert: React.FC<ChartAlertProps> = ({ title, description }) => {
    return (
        <div className="w-full h-full flex items-center justify-center px-4">
            <Alert
                variant="default"
                className="w-full max-w-lg bg-muted/30 border border-muted-foreground/20 rounded-xl shadow-md p-6 text-center"
            >
                <AlertTitle className="text-xl font-semibold text-muted-foreground">
                    <FileWarning className="mx-auto mb-4 h-10 w-10 text-muted-foreground" /> {title}
                </AlertTitle>
                <AlertDescription className="mt-2 text-sm text-muted-foreground flex justify-center items-center">
                    {description}
                </AlertDescription>
            </Alert>
        </div>
    );
};

export default ChartAlert;
