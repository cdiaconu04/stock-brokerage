import { useState, type ChangeEvent } from 'react'
import { hasErrors, type FieldErrors } from '../lib/validation'

// Holds a form's values and per-field errors; fieldProps(name) wires a TextField to it
export function useFormFields<T extends { [K in keyof T]: string }>(initial: T, validate: (values: T) => FieldErrors<T>) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState<FieldErrors<T>>({})

  const fieldProps = (field: keyof T & string) => ({
    name: field,
    value: values[field],
    error: errors[field],
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      const { value } = event.target
      setValues((prev) => ({ ...prev, [field]: value }))
      // Clear the field's error as soon as the user edits it
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    },
  })

  // Returns true when the form is valid
  const validateAll = () => {
    const nextErrors = validate(values)
    setErrors(nextErrors)
    return !hasErrors(nextErrors)
  }

  return { values, fieldProps, validateAll }
}
