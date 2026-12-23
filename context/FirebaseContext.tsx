import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
    auth,
    loginWithGoogle,
    loginWithEmailPassword,
    signUpWithEmailPassword,
    sendPasswordReset,
    logout,
} from '../firebase';

interface FirebaseContextType {
    user: User | null;
    isLoading: boolean;
    login: () => Promise<void>;
    loginWithEmail: (email: string, password: string) => Promise<void>;
    signupWithEmail: (email: string, password: string) => Promise<void>;
    resetPassword: (email: string) => Promise<void>;
    logout: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextType>({
    user: null,
    isLoading: true,
    login: async () => {},
    loginWithEmail: async () => {},
    signupWithEmail: async () => {},
    resetPassword: async () => {},
    logout: async () => {},
});

export const useFirebase = () => useContext(FirebaseContext);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const login = async () => {
        await loginWithGoogle();
    };

    const loginWithEmail = async (email: string, password: string) => {
        await loginWithEmailPassword(email, password);
    };

    const signupWithEmail = async (email: string, password: string) => {
        await signUpWithEmailPassword(email, password);
    };

    const resetPassword = async (email: string) => {
        await sendPasswordReset(email);
    };

    const handleLogout = async () => {
        await logout();
    };

    return (
        <FirebaseContext.Provider
            value={{
                user,
                isLoading,
                login,
                loginWithEmail,
                signupWithEmail,
                resetPassword,
                logout: handleLogout,
            }}
        >
            {children}
        </FirebaseContext.Provider>
    );
};
