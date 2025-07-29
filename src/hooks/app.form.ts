import { createFormHook } from '@tanstack/react-form';
import { fieldContext, formContext } from './app.form-context';
import { TextField } from '@/components/form/TextField';
import { Select } from '@/components/form/Select';
import { TextArea } from '@/components/form/TextArea';
import { DatePicker } from '@/components/form/DatePicker';
import { buttonField } from '@/components/form/ButtonField';
import {TimePicker} from '@/components/form/Time'
import { Toaster } from '@/components/form/Toast';
import {ToggleField} from '@/components/form/Togglebutton'
import {TextFieldWithToggle} from '@/components/form/Texttoggle'
import { MultiSelect } from '@/components/form/MultiSelect';
import MultiPdfUploader from '@/components/form/MultiPdfUploader';
export const { useAppForm } = createFormHook({
  fieldComponents: {
    TextField,
    Select,
    TextArea,
    DatePicker,
    MultiSelect,
    TimePicker,
    TextFieldWithToggle,
    Toaster,
    MultiPdfUploader,
    ToggleField,
  },
  formComponents: {
    buttonField,
  },
  fieldContext,
  formContext,
});
