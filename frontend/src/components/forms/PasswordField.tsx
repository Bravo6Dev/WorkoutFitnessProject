import { useState } from 'react';
import { IconButton, InputAdornment, TextField, type TextFieldProps } from '@mui/material';
import { Eye, EyeOff } from 'lucide-react';

export function PasswordField(props: TextFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <TextField
      {...props}
      type={visible ? 'text' : 'password'}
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
