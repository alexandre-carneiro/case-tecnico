import { TextField as MuiTextField, TextFieldProps as MuiTextFieldProps } from '@mui/material'
import styled from 'styled-components'

const StyledTextField = styled(MuiTextField)`
    && {
        .MuiOutlinedInput-root {
        background-color: white;
        }
    }
`

export interface TextFieldProps extends Omit<MuiTextFieldProps, 'label' | 'name'> {
    label: string
    name: string
}

export const TextField: React.FC<TextFieldProps> = ({ label, name, ...props }) => {
    return <StyledTextField label={label} name={name} fullWidth {...props} />
}

