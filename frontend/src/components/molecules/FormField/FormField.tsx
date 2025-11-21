import { Box } from '@mui/material'
import { TextField } from '../../atoms/TextField'
import { TextFieldProps } from '../../atoms/TextField'

export type FormFieldProps = TextFieldProps & {
    error?: string
}

export const FormField: React.FC<FormFieldProps> = ({ error, helperText, ...props }) => {
    return (
        <Box sx={{ mb: 2 }}>
            <TextField 
                {...props}
                error={error ? true : undefined}
                helperText={error || helperText}
            />
        </Box>
    )
}

