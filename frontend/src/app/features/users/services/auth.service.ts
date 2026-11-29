import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, Signal, signal, WritableSignal } from '@angular/core';
import { Router } from '@angular/router';
import { UserResponse } from '@src/app/core/models/models';

@Service()
export class AuthService {
    private readonly http: HttpClient = inject(HttpClient);
    private readonly router: Router = inject(Router);
    private readonly tokenSignal: WritableSignal<string | null> = signal<string | null>(localStorage.getItem('token'));
    private readonly currentUserSignal: WritableSignal<UserResponse | null> = signal<UserResponse | null>(null);

    readonly token = this.tokenSignal.asReadonly();
    readonly isAuthenticated: Signal<boolean> = computed(() => !!this.tokenSignal());
}
