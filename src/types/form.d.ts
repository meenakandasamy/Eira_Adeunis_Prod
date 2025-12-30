export type Field = {
  name: string;
  label: string;
  type: string;
   required?: boolean 
  placeholder?: string;
  isPlaceholder?:boolean,
  value?: string | Array<string | number>;
  disabled?: boolean;
  viewer?: any;
  valuedata?:any
  hidden?:boolean
  defaultValue?: string;
  onChange?: (name: string, value: any, form?: any) => void;
  styles?: {
    label?: string;
    input?: string;
    wrapper?: string;
    checkboxLabel?: string;
    checkbox?: string;
  };
};

type SubmitButtonProps = {
  label: string;
  className: string;
  buttonType?: 'submit' | 'button' | 'reset';
};

interface formStylesType {
  [key: string]: string;
}
