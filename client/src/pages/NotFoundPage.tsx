import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button.js';
import { AlertCircle, ArrowLeft } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
      <div className="rounded-full bg-slate-100 p-4 text-slate-500">
        <AlertCircle className="h-10 w-10 text-slate-400" />
      </div>
      <h2 className="text-2xl font-bold text-slate-800">Page Not Found</h2>
      <p className="text-sm text-slate-500 max-w-md">
        This route does not exist or has not been unlocked in the current development stage.
      </p>
      <Link to="/">
        <Button variant="default" className="flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" />
          Return to Overview
        </Button>
      </Link>
    </div>
  );
};
