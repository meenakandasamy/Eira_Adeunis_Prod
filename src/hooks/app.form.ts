import { createFormHook } from '@tanstack/react-form'
import { fieldContext, formContext } from './app.form-context'
import { TextField } from '@/components/form/TextField'
import { PasswordField } from '@/components/form/PasswordTextfield'
import { SelectField } from '@/components/form/selectField'
import { TextArea } from '@/components/form/TextArea'
import { DatePicker } from '@/components/form/DatePicker'
import { MuiDatePicker } from '@/components/form/MuiDatePicker'
import { buttonField } from '@/components/form/ButtonField'
import { TimePickers } from '@/components/form/Time'
import { Toaster } from '@/components/form/Toast'
import { ToggleField } from '@/components/form/Togglebutton'
import { TextFieldWithToggle } from '@/components/form/Texttoggle'
import { MultiSelect } from '@/components/form/MultiSelect'
import { BottomtextFields } from '@/components/form/BottomtextFields'
import MultiPdfUploader from '@/components/form/MultiPdfUploader'
import { Bottomselect } from '@/components/form/Bottomselect'
import { onlylabel } from '@/components/form/onlylabel'
import { Multifieldselect } from '@/components/form/Multifieldselect';
import { ParameterButton } from '@/components/form/parameterButton'
export const { useAppForm } = createFormHook({
  fieldComponents: {
    TextField,
    SelectField,
    TextArea,
    onlylabel,
    DatePicker,
    MuiDatePicker,
    Bottomselect,
    MultiSelect,
    TimePickers,
   Multifieldselect,
    TextFieldWithToggle,
    Toaster,
    MultiPdfUploader,
    ToggleField,
    BottomtextFields,
    PasswordField,
  },
  formComponents: {
    buttonField,
    ParameterButton,
  },
  fieldContext,
  formContext,
})
