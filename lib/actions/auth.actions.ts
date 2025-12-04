'use server';

import {auth} from "@/lib/better-auth/auth";
import {inngest} from "@/lib/inngest/client";
import {headers} from "next/headers";

export const signUpWithEmail = async ({ email, password, fullName, country, investmentGoals, riskTolerance, preferredIndustry }: SignUpFormData) => {
    try {
        const response = await auth.api.signUpEmail({ body: { email, password, name: fullName } })

        if(!response) {
            return { success: false, error: 'Failed to create account. Please try again.' }
        }

        if(response) {
            await inngest.send({
                name: 'app/user.created',
                data: { email, name: fullName, country, investmentGoals, riskTolerance, preferredIndustry }
            })
        }

        return { success: true, data: response }
    } catch (e: any) {
        console.log('Sign up failed', e)
        
        // Extract error message from Better Auth response
        let errorMessage = 'Failed to create account. Please try again.';
        
        if (e?.message) {
            // Check for common error messages
            if (e.message.includes('email') || e.message.includes('Email')) {
                errorMessage = 'This email is already registered. Please sign in instead.';
            } else if (e.message.includes('password') || e.message.includes('Password')) {
                errorMessage = 'Password does not meet requirements.';
            } else {
                errorMessage = e.message;
            }
        } else if (e?.status === 400 || e?.statusCode === 400) {
            errorMessage = 'Invalid information provided. Please check your details.';
        } else if (typeof e === 'string') {
            errorMessage = e;
        }
        
        return { success: false, error: errorMessage }
    }
}

export const signInWithEmail = async ({ email, password }: SignInFormData) => {
    try {
        const response = await auth.api.signInEmail({ body: { email, password } })

        if (!response) {
            return { success: false, error: 'Invalid email or password' }
        }

        return { success: true, data: response }
    } catch (e: any) {
        console.log('Sign in failed', e)
        
        // Extract error message from Better Auth response
        let errorMessage = 'Invalid email or password';
        
        if (e?.message) {
            errorMessage = e.message;
        } else if (e?.status === 401 || e?.statusCode === 401) {
            errorMessage = 'Invalid email or password';
        } else if (e?.status === 400 || e?.statusCode === 400) {
            errorMessage = 'Invalid email or password';
        } else if (typeof e === 'string') {
            errorMessage = e;
        }
        
        return { success: false, error: errorMessage }
    }
}

export const signOut = async () => {
    try {
        await auth.api.signOut({ headers: await headers() });
    } catch (e) {
        console.log('Sign out failed', e)
        return { success: false, error: 'Sign out failed' }
    }
}
