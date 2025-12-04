'use client';

import React, { useState, useEffect } from 'react';
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { generatePassword, checkPasswordStrength } from "@/lib/utils/password";
import { RefreshCw, Eye, EyeOff } from "lucide-react";
import { UseFormSetValue, UseFormWatch } from "react-hook-form";

type PasswordFieldProps = {
  name: string;
  label: string;
  placeholder: string;
  register: any;
  error?: any;
  validation?: any;
  disabled?: boolean;
  setValue?: UseFormSetValue<any>;
  watch?: UseFormWatch<any>;
};

const PasswordField = ({
  name,
  label,
  placeholder,
  register,
  error,
  validation,
  disabled,
  setValue,
  watch,
}: PasswordFieldProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const [strength, setStrength] = useState<{ strength: 'weak' | 'medium' | 'strong'; feedback: string }>({
    strength: 'weak',
    feedback: '',
  });

  const { onChange, ...registerProps } = register(name, validation);
  
  // Watch the password value from react-hook-form
  const password = watch ? watch(name) || '' : '';

  useEffect(() => {
    if (password) {
      const strengthCheck = checkPasswordStrength(password);
      setStrength(strengthCheck);
    } else {
      setStrength({ strength: 'weak', feedback: '' });
    }
  }, [password]);

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e); // Call react-hook-form's onChange
  };

  const handleGeneratePassword = () => {
    const newPassword = generatePassword(16);
    
    // Update react-hook-form value
    if (setValue) {
      setValue(name, newPassword, { shouldValidate: true, shouldDirty: true });
    }
    
    // Trigger change event for the input
    const input = document.getElementById(name) as HTMLInputElement;
    if (input) {
      input.value = newPassword;
      const event = new Event('input', { bubbles: true });
      input.dispatchEvent(event);
      onChange({ target: { value: newPassword, name } } as any);
    }
  };

  const getStrengthColor = () => {
    switch (strength.strength) {
      case 'weak':
        return 'bg-red-500';
      case 'medium':
        return 'bg-yellow-500';
      case 'strong':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStrengthTextColor = () => {
    switch (strength.strength) {
      case 'weak':
        return 'text-red-400';
      case 'medium':
        return 'text-yellow-400';
      case 'strong':
        return 'text-green-400';
      default:
        return 'text-gray-400';
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={name} className="form-label">
          {label}
        </Label>
        <Button
          type="button"
          onClick={handleGeneratePassword}
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs text-yellow-500 hover:text-yellow-400 hover:bg-yellow-500/10"
        >
          <RefreshCw className="h-3 w-3 mr-1" />
          Generate
        </Button>
      </div>
      
      <div className="relative">
        <Input
          type={showPassword ? 'text' : 'password'}
          id={name}
          placeholder={placeholder}
          disabled={disabled}
          className={cn('form-input pr-20', { 'opacity-50 cursor-not-allowed': disabled })}
          {...registerProps}
          onChange={handlePasswordChange}
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 text-gray-400 hover:text-gray-300"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {password && (
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-gray-700 rounded-full overflow-hidden">
              <div
                className={cn('h-full transition-all duration-300', getStrengthColor())}
                style={{
                  width:
                    strength.strength === 'weak'
                      ? '33%'
                      : strength.strength === 'medium'
                      ? '66%'
                      : '100%',
                }}
              />
            </div>
            <span className={cn('text-xs font-medium capitalize', getStrengthTextColor())}>
              {strength.strength}
            </span>
          </div>
          {strength.feedback && (
            <p className={cn('text-xs', getStrengthTextColor())}>
              {strength.feedback}
            </p>
          )}
        </div>
      )}

      {error && <p className="text-sm text-red-500">{error.message}</p>}
    </div>
  );
};

export default PasswordField;

