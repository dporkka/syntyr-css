// Local Code Connect definitions for the editable alpha.5 pilot. No upload.
import React from 'react';
import figma from '@figma/code-connect';
import { Button, Input } from '../../packages/react/src/index';

figma.connect(Button, 'https://www.figma.com/design/Lj8uKUtgJfXMyzVb96x5Q1?node-id=4-19', {
  props: {
    label: figma.string('Label'),
    variant: figma.enum('Style', { Primary: 'primary', Outline: 'outline' }),
    disabled: figma.enum('State', { Default: false, Focus: false, Disabled: true }),
  },
  // Focus is browser-owned, never emulate the visual state with autofocus.
  example: ({ label, variant, disabled }) => <Button variant={variant} disabled={disabled}>{label}</Button>,
});

figma.connect(Input, 'https://www.figma.com/design/Lj8uKUtgJfXMyzVb96x5Q1?node-id=5-21', {
  props: {
    placeholder: figma.string('Placeholder'),
    invalid: figma.enum('State', { Default: false, Focus: false, Invalid: true, Disabled: false }),
    disabled: figma.enum('State', { Default: false, Focus: false, Invalid: false, Disabled: true }),
  },
  // A label and error description belong to the surrounding host form.
  example: ({ placeholder, invalid, disabled }) => <Input aria-label="Email address" placeholder={placeholder} aria-invalid={invalid} disabled={disabled} />,
});
