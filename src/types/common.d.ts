export interface BaseProps {
  hasCreateAccess: boolean;
  hasUpdateAccess: boolean;
  session: Session;
}
interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string | JSX.Element;
  confirmButtonText?: string;
  confirmButtonColor?: string;
  cancelButtonText?: string;
  cancelButtonColor?: string;
  disableConfirmButton?: boolean;
  disableCancelButton?: boolean;
}

interface userDropdownType {
  userId: number;
  userName: string;
  userEmailId: string;
  firstName: string;
}

interface siteDropdownType {
  siteId: number;
  siteName: string;
}
