import React, { useState } from 'react';
import { Download, Upload, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';

interface DownloadUploadDialogProps {
  trigger: React.ReactNode;
  onDownload: () => void;
  onUpload: (files: File[]) => void;
  downloadLabel?: string;
  uploadLabel?: string;
  dialogTitle?: string;
}

export function DownloadUploadDialog({
  trigger,
  onDownload,
  onUpload,
  downloadLabel = 'Download',
  uploadLabel = 'Upload',
  dialogTitle = 'Download & Upload Options',
}: DownloadUploadDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles(files);
  };

  const handleDownload = () => {
    onDownload();
    setIsOpen(false);
  };

  const handleUpload = () => {
    if (selectedFiles.length > 0) {
      onUpload(selectedFiles);
      setSelectedFiles([]);
      setIsOpen(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setSelectedFiles([]);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {dialogTitle}
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Download Section */}
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Download className="h-5 w-5 text-blue-600" />
                  <Label className="text-base font-medium">Download Data</Label>
                </div>
                <p className="text-sm text-gray-600">
                  Export the current data to Excel format
                </p>
                <Button 
                  onClick={handleDownload}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  <Download className="h-4 w-4 mr-2" />
                  {downloadLabel}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Upload Section */}
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Upload className="h-5 w-5 text-green-600" />
                  <Label className="text-base font-medium">Upload File</Label>
                </div>
                <p className="text-sm text-gray-600">
                  Upload files to import data
                </p>
                
                <div className="space-y-2">
                  <Input
                    id="file-upload"
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    multiple
                    onChange={handleFileChange}
                    className="cursor-pointer"
                  />
                  {selectedFiles.length > 0 && (
                    <div className="text-sm text-gray-600">
                      Selected files: {selectedFiles.map(f => f.name).join(', ')}
                    </div>
                  )}
                </div>
                
                <Button 
                  onClick={handleUpload}
                  disabled={selectedFiles.length === 0}
                  className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {uploadLabel}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
