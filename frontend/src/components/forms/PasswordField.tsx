import { useState } from 'react';
import { IconButton, InputAdornment, TextField, type TextFieldProps } from '@mui/material';
import { Eye, EyeOff } from 'lucide-react';

export function PasswordField(props: TextFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      {...props}
      type={visible ? 'text' : 'password'}
      // A long label resting in an empty field is cut off at large text sizes unless it is capped by the screen width.
      sx={{ '& .MuiInputLabel-root:not(.MuiInputLabel-shrink)': { fontSize: 'min(1rem, 4.5vw)', lineHeight: '1.4375rem' } }}
      slotProps={{
        input: {
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                type="button"
                edge="end"
                aria-label={`${visible ? 'Hide' : 'Show'} ${String(props.label).toLowerCase()}`}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => setVisible((previous) => !previous)}
                sx={{ width: 44, height: 44 }}
              >
                {visible ? <EyeOff /> : <Eye />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
}
