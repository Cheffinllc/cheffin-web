"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getBrowserClient } from './supabase';
import type { Database } from './backend-contracts';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  client: SupabaseClient<Database> | null;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [client, setClient] = useState<SupabaseClient<Database> | null>(null);

  useEffect(() => {
    // Initialize client and auth only on client side after hydration
    async function initClient() {
      try {
        const supabaseClient = getBrowserClient();

        const initializeAuth = async () => {
          try {
            // Get current session
            const { data: { session } } = await supabaseClient.auth.getSession();
            if (session?.user) {
              setUser(session.user);
            } else {
              setUser(null);
            }

            // Listen for auth changes
            const { data: { subscription } } = supabaseClient.auth.onAuthStateChange(
              async (_event, session) => {
                const authUser = session?.user ?? null;
                setUser(authUser);
              }
            );

            return () => {
              subscription?.unsubscribe();
            };
          } catch (error) {
            console.error('Auth initialization error:', error);
          } finally {
            setLoading(false);
          }
        };

        await initializeAuth();
        setClient(supabaseClient);
      } catch (error) {
        console.error('Failed to initialize Supabase client:', error);
        setLoading(false);
      }
    }

    initClient();
  }, []);

  const signOut = async () => {
    if (!client) throw new Error('Supabase client not initialized');
    try {
      await client.auth.signOut();
      setUser(null);
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, client, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

export function useSupabaseClient(): SupabaseClient<Database> | null {
  const { client } = useAuth();
  return client;
}
