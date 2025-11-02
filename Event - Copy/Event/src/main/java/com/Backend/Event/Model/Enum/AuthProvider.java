package com.Backend.Event.Model.Enum;

/**
 * Enum for user registration/login provider.
 * - LOCAL: registered via email/password.
 * - GOOGLE: registered via Google OAuth2.
 */
public enum AuthProvider {
    LOCAL,
    GOOGLE
}
