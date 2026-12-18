import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, Signal, signal, WritableSignal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthResponse, LoginRequest, RegisterRequest, RegisterResponse, UpdateCurrentUserRequest, UserResponse } from '@src/app/core/models/models';
import { environment } from '@src/environments/environment';
import { firstValueFrom, map } from 'rxjs';

@Service()
export class AuthService {
    private readonly http: HttpClient = inject(HttpClient);
    private readonly router: Router = inject(Router);
    private readonly tokenSignal: WritableSignal<string | null> = signal<string | null>(localStorage.getItem('tokenKey'));
    private readonly currentUserSignal: WritableSignal<UserResponse | null> = signal<UserResponse | null>(null);

    readonly token = this.tokenSignal.asReadonly();
    readonly isAuthenticated: Signal<boolean> = computed(() => {
        const token = this.tokenSignal();
        return !!token && !this.isTokenExpired(token);
    });

    private isTokenExpired(token: string): boolean {
        const payload = this.decodeToken(token);
        const exp = payload?.['exp'];

        return typeof exp !== 'number' || !Number.isFinite(exp) || Date.now() >= exp * 1000;
    }

    readonly currentUser = computed(() => {
        const token = this.tokenSignal();
        if (!token || this.isTokenExpired(token)) {
            return null;
        }

        return this.currentUserSignal() ?? this.readUserFromToken(token);
    });

    constructor() {
        /* localStorage.setItem('tokenKey', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJkMjIyN2NmYi0xOGE4LTQwYjAtOThhYi1hOTNhN2M4OTExNWIiLCJlbWFpbCI6ImFqaW5reWFAYWJjLmNvbSIsImV4cCI6MTc5NjIyNzQ5OSwiaXNzIjoiRXhwZW5zZVRyYWNrZXJBUEkiLCJhdWQiOiJFeHBlbnNlVHJhY2tlclVzZXJzIn0.zIsNCsnrkp1HV41J0LSTlgPQVIXGc7BVaEFEFXLLUIY'); */
    }

    private decodeToken(token: string): Record<string, unknown> | null {
        const parts = token.split('.');
        if (parts.length !== 3 || !parts[1]) {
            return null;
        }

        try {
            const base64Payload = parts[1]
                .replace(/-/g, '+')
                .replace(/_/g, '/')
                .padEnd(Math.ceil(parts[1].length / 4) * 4, '=');

            const binaryPayload = atob(base64Payload);
            const bytes = Uint8Array.from(binaryPayload, character => character.charCodeAt(0));
            const parsedPayload: unknown = JSON.parse(new TextDecoder().decode(bytes));

            return parsedPayload && typeof parsedPayload === 'object' && !Array.isArray(parsedPayload)
                ? parsedPayload as Record<string, unknown>
                : null;

        } catch {
            return null;
        }
    }

    async login(request: LoginRequest): Promise<string> {
        const token = await firstValueFrom(this.http.post<AuthResponse>(`${environment.serverUrl}/auth/login`, request).pipe(
            map((res: AuthResponse) => {
                const token = res.token ?? res.Token;
                if (!token) {
                    throw new Error('Token not found in response');
                }
                return token;
            })
        ));

        this.setToken(token);
        return token;

    }

    private setToken(token: string | null): void {
        localStorage.setItem('tokenKey', token ?? '');
        this.tokenSignal.set(token);
        this.currentUserSignal.set(null);
    }

    async register(request: RegisterRequest): Promise<RegisterResponse> {
        return firstValueFrom(this.http.post<RegisterResponse>(`${environment.serverUrl}/auth/register`, request));
    }

    async loadCurrentUser(): Promise<UserResponse | null> {
        const user = await firstValueFrom(this.http.get<UserResponse>(`${environment.serverUrl}/me`));
        this.currentUserSignal.set(user);
        return user;
    }

    async updateCurrentUser(user: UpdateCurrentUserRequest): Promise<UserResponse | null> {
        await firstValueFrom(this.http.put<void>(`${environment.serverUrl}/me`, user));
        return this.loadCurrentUser(); // Refresh the current user data after update

    }

    async deleteCurrentUser(): Promise<void> {
        await firstValueFrom(this.http.delete<void>(`${environment.serverUrl}/me`));
        this.clearToken();
        this.router.navigateByUrl('/login');
        this.setToken(null);
    }

    private clearToken(): void {
        localStorage.removeItem('tokenKey');
        this.tokenSignal.set(null);
        this.currentUserSignal.set(null);
    }

    logout(): void {
        this.clearToken();
        this.router.navigateByUrl('/login');
    }


    private readClaim(payload: Record<string, unknown>, keys: string[]): string | null {
        for (const key of keys) {
            const value = payload[key];
            if (typeof value === 'string' && value.trim()) {
                return value;
            }
        }

        return null;
    }

    private readUserFromToken(token: string): UserResponse | null {
        const payload = this.decodeToken(token);
        if (!payload) {
            return null;
        }

        const id = this.readClaim(payload, [
            'sub',
            'nameid',
            'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier',
        ]);
        const email = this.readClaim(payload, [
            'email',
            'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress',
        ]);
        const fullName = this.readClaim(payload, [
            'name',
            'unique_name',
            'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name',
        ]);

        if (!id) {
            return null;
        }

        return {
            id,
            email: email ?? 'signed-in-user@local',
            fullName: fullName ?? email ?? 'Expense Pro',
        };
    }

    validToken(): string | null {
        const token = this.tokenSignal();
        if (!token) {
            return null;
        }

        if (this.isTokenExpired(token)) {
            this.clearToken();
            return null;
        }

        return token;
    }


}
